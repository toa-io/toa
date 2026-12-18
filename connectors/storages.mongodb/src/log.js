import { setTimeout as sleep } from 'node:timers/promises'
import { randomUUID } from 'node:crypto'
import { Long } from 'mongodb'
import { console } from 'openspan'
import { environment } from '@toa.io/generic'
import { exceptions } from '@toa.io/core'

/**
 * The log of a collection's changes, by partition: one entry per partition and record, at the
 * position of the record's last change in that partition. A read of changes reads its partition
 * past a position, through an index, whatever else the replica set wrote.
 *
 * A position is the `_data` of a change's resume token: MongoDB encodes it so that tokens sort as
 * the changes committed, a transaction's own changes included, and its first bytes are the
 * cluster time of the commit.
 *
 * One replica follows the collection's history and writes the log. Its checkpoint is the position
 * up to which the log is whole: an entry past it may be written already, one before it never is
 * again. A reader asks for entries up to the checkpoint and no further, so the position it ends at
 * is one no entry is written behind later.
 *
 * A reader that has to answer what committed before it was made writes a fence: the follower sees
 * it in the history after every write committed before it, so once the checkpoint passes it the
 * log holds them all.
 */
export class Log {
  /** @type {import('mongodb').Db} */
  #db

  /** @type {import('mongodb').Collection} the collection followed */
  #collection

  /** @type {import('mongodb').Collection} */
  #changes

  /** @type {import('mongodb').Collection} the checkpoint, and the fence */
  #checkpoint

  /** @type {string[]} the properties a partition is a value of; none: the whole collection */
  #partitions

  /**
   * @param {import('mongodb').Db} db
   * @param {import('mongodb').Collection} collection
   * @param {string[]} partitions
   */
  constructor(db, collection, partitions = []) {
    this.#db = db
    this.#collection = collection
    this.#changes = db.collection(collection.collectionName + CHANGES)
    this.#checkpoint = db.collection(collection.collectionName + CHECKPOINT)
    this.#partitions = partitions
  }

  async open() {
    await this.#changes.createIndex({ p: 1, s: 1 }, { name: 'changes_partition' })
  }

  // #region reading

  /**
   * The partition a read is of: the value its criteria require of a property the entity is read
   * by, or the whole collection where it declares none.
   *
   * @param {object} criteria as `translate` wrote them
   * @returns {string}
   */
  partition(criteria) {
    if (this.#partitions.length === 0) return WHOLE

    const required = equalities(criteria)

    for (const property of this.#partitions)
      if (required.has(property)) return key(property, required.get(property))

    throw new exceptions.QuerySyntaxException(
      `A stream of '${this.#collection.collectionName}' is read by one of ` +
        `${this.#partitions.map((name) => `'${name}'`).join(', ')}, which its criteria name by equality`
    )
  }

  /**
   * Writes the fence: a point in the history after every write committed before it, which a
   * session that wrote it reads at or after.
   *
   * @param {import('mongodb').ClientSession} session
   * @returns {Promise<{ position: string, time: string }>}
   */
  async fence(session) {
    await this.#checkpoint.updateOne(
      { _id: FENCE },
      { $inc: { n: 1 } },
      { upsert: true, session, writeConcern: { w: 'majority' } }
    )

    const time = session.operationTime

    return { position: prefix(time) + PAST, time: time.toString() }
  }

  /**
   * Waits until the log is whole up to `position`, and answers its checkpoint. Refused past the
   * bound: no replica keeps the log.
   *
   * @param {string} position
   * @returns {Promise<{ s: string, g: string }>}
   */
  async reach(position) {
    const deadline = Date.now() + wait()
    const at = position.slice(0, AT)
    let pause = PAUSE

    for (;;) {
      const checkpoint = await this.#checkpoint.findOne(
        { _id: CHECKPOINT_ID },
        { readConcern: { level: 'majority' } }
      )

      if (checkpoint !== null && checkpoint.s >= at) return checkpoint

      if (Date.now() >= deadline)
        throw new exceptions.StateBehindException(
          `The changes of '${this.#collection.collectionName}' are not kept up with`
        )

      await sleep(pause)

      pause = Math.min(pause * 2, PAUSES)
    }
  }

  /**
   * The entries of a partition past `after` and up to `bound`, by position, each joined to its
   * record as it is now: one cursor.
   *
   * @param {string} partition
   * @param {string} after
   * @param {string} bound
   * @param {number | undefined} limit
   * @param {object | undefined} projection
   * @param {import('mongodb').ClientSession} session
   */
  entries(partition, after, bound, limit, projection, session) {
    const lookup = {
      from: this.#collection.collectionName,
      localField: 'r',
      foreignField: '_id',
      as: 'd'
    }

    if (projection !== undefined) lookup.pipeline = [{ $project: projection }]

    const pipeline = [
      { $match: { p: partition, s: { $gt: after, $lte: bound } } },
      { $sort: { p: 1, s: 1 } }
    ]

    if (limit !== undefined) pipeline.push({ $limit: limit })

    pipeline.push({ $lookup: lookup })

    return this.#changes.aggregate(pipeline, {
      session,
      readConcern: { level: 'majority' }
    })
  }

  // #endregion

  // #region following

  /**
   * Keeps the log until `signal` is aborted. Rejects where it cannot, and is called again.
   *
   * @param {AbortSignal} signal
   */
  async follow(signal) {
    let checkpoint = await this.#checkpoint.findOne({ _id: CHECKPOINT_ID })

    while (!signal.aborted) {
      if (checkpoint === null) checkpoint = await this.#begin()

      const stream = this.#watch(checkpoint.token)

      try {
        await this.#tail(stream, checkpoint, signal)

        return
      } catch (exception) {
        if (!lost(exception)) throw exception

        console.warn('The log of changes starts over', {
          collection: this.#collection.collectionName,
          reason: exception.message
        })

        checkpoint = null
      } finally {
        await stream.close().catch(() => undefined)
      }
    }
  }

  /**
   * The history of the database, of the collection and of the fence, from `token`.
   *
   * @param {object} token
   */
  #watch(token) {
    const pipeline = [
      {
        $match: {
          $or: [
            { 'ns.coll': this.#collection.collectionName },
            { 'ns.coll': this.#checkpoint.collectionName, 'documentKey._id': FENCE },
            { operationType: { $in: ['dropDatabase', 'invalidate'] } }
          ]
        }
      }
    ]

    return this.#db.watch(pipeline, {
      startAfter: token,
      fullDocument: 'whenAvailable',
      fullDocumentBeforeChange: 'whenAvailable',
      maxAwaitTimeMS: AWAIT
    })
  }

  /**
   * A log started over: emptied, under a new generation, from where the history is now — the
   * position of a change stream opened with a batch of none.
   */
  async #begin() {
    const reply = await this.#db.command({
      aggregate: 1,
      pipeline: [{ $changeStream: {} }],
      cursor: { batchSize: 0 }
    })

    const id = Long.fromValue(reply.cursor.id)

    if (!id.isZero())
      await this.#db.command({ killCursors: '$cmd.aggregate', cursors: [id] })

    const token = reply.cursor.postBatchResumeToken
    const checkpoint = { _id: CHECKPOINT_ID, s: token._data, token, g: randomUUID() }

    await this.#changes.deleteMany({})
    await this.#checkpoint.replaceOne({ _id: CHECKPOINT_ID }, checkpoint, {
      upsert: true,
      writeConcern: { w: 'majority' }
    })

    return checkpoint
  }

  async #tail(stream, checkpoint, signal) {
    const abort = () => void stream.close().catch(() => undefined)

    signal.addEventListener('abort', abort, { once: true })

    let operations = []
    let position = checkpoint.s
    let kept = Date.now()

    try {
      while (!signal.aborted) {
        const change = await stream.tryNext()

        if (change !== null) {
          if (ENDINGS.includes(change.operationType)) {
            if (
              change.operationType === 'dropDatabase' ||
              change.operationType === 'invalidate'
            )
              throw new Gone(change.operationType)

            if (change.ns?.coll === this.#collection.collectionName) {
              checkpoint = await this.#restart(
                checkpoint,
                change._id._data,
                stream.resumeToken
              )
              operations = []
              position = checkpoint.s
            }

            continue
          }

          operations.push(...this.#entries(change))
          position = change._id._data

          // what the stream already holds is written with the rest
          if (stream.bufferedCount() > 0 && operations.length < BATCH) continue
        }

        if (position > checkpoint.s) {
          checkpoint = await this.#advance(
            checkpoint,
            operations,
            position,
            stream.resumeToken
          )
          operations = []
          kept = Date.now()
        } else if (change === null && Date.now() - kept > KEEP) {
          // where nothing of the collection changes, the history the stream is at moves on all the
          // same, and a stream that resumes from far behind it may find it gone
          checkpoint = await this.#keep(checkpoint, stream.resumeToken)
          kept = Date.now()
        }
      }
    } catch (exception) {
      if (signal.aborted) return

      throw exception
    } finally {
      signal.removeEventListener('abort', abort)
    }
  }

  /**
   * The collection is dropped or renamed: what the log held of it is of a collection that no
   * longer is, and a token of it names nothing. The log starts over at the change.
   */
  async #restart(checkpoint, position, token) {
    const next = { _id: CHECKPOINT_ID, s: position, token, g: randomUUID() }

    await this.#changes.deleteMany({})
    await this.#checkpoint.replaceOne({ _id: CHECKPOINT_ID }, next, {
      upsert: true,
      writeConcern: { w: 'majority' }
    })

    return next
  }

  /**
   * The entries a change writes: the record in each partition of its image after the change, and
   * out of each of its image before the change that the one after no longer has.
   */
  #entries(change) {
    if (change.ns.coll !== this.#collection.collectionName) return []
    if (!CHANGES_OF_RECORDS.includes(change.operationType)) return []

    const s = change._id._data
    const r = change.documentKey._id
    const after = change.operationType === 'delete' ? null : change.fullDocument
    const before =
      change.operationType === 'insert' ? null : change.fullDocumentBeforeChange

    if (after === undefined || before === undefined)
      throw new Error(
        `The change of '${r}' in '${this.#collection.collectionName}' comes without its images`
      )

    const into = after === null ? new Set() : this.#of(after)
    const out = before === null ? new Set() : this.#of(before)
    const operations = []

    for (const p of into) operations.push(entry(p, r, s, false))

    for (const p of out) if (!into.has(p)) operations.push(entry(p, r, s, true))

    return operations
  }

  /** the partitions a record is in */
  #of(record) {
    if (this.#partitions.length === 0) return new Set([WHOLE])

    const partitions = new Set()

    for (const property of this.#partitions) {
      const value = record[property]

      if (value === undefined || value === null) continue

      for (const item of Array.isArray(value) ? value : [value])
        if (item !== undefined && item !== null) partitions.add(key(property, item))
    }

    return partitions
  }

  /**
   * Writes the entries, then moves the checkpoint to `position`: never back, so two followers
   * at once leave it where the further one got.
   */
  async #advance(checkpoint, operations, position, token) {
    if (operations.length > 0)
      try {
        await this.#changes.bulkWrite(operations, { ordered: false })
      } catch (exception) {
        // an entry already written at a later position is left as it is
        if (!onlyDuplicates(exception)) throw exception
      }

    const { matchedCount } = await this.#checkpoint.updateOne(
      { _id: CHECKPOINT_ID, g: checkpoint.g, s: { $lt: position } },
      { $set: { s: position, token } },
      { writeConcern: { w: 'majority' } }
    )

    if (matchedCount === 0) await this.#held(checkpoint)

    return { ...checkpoint, s: position, token }
  }

  /** Where the stream is now, kept where nothing of the collection changed since. */
  async #keep(checkpoint, token) {
    const { matchedCount } = await this.#checkpoint.updateOne(
      { _id: CHECKPOINT_ID, g: checkpoint.g },
      { $set: { token } }
    )

    if (matchedCount === 0) await this.#held(checkpoint)

    return { ...checkpoint, token }
  }

  /**
   * A checkpoint that matched no update is either further on, where another follower got, or
   * gone or of another generation: then what this follower writes reaches no reader, and the log
   * starts over.
   */
  async #held(checkpoint) {
    const current = await this.#checkpoint.findOne({ _id: CHECKPOINT_ID })

    if (current === null || current.g !== checkpoint.g) throw new Gone('checkpoint')
  }

  // #endregion
}

/** the property names and values that the criteria require by equality, wherever they all hold */
function equalities(criteria, found = new Map()) {
  for (const [name, condition] of Object.entries(criteria))
    if (name === '$and') for (const part of condition) equalities(part, found)
    else if (name.startsWith('$')) continue
    else if (scalar(condition)) found.set(name, condition)
    else if (condition !== null && typeof condition === 'object' && scalar(condition.$eq))
      found.set(name, condition.$eq)

  return found
}

function scalar(value) {
  return (
    typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
  )
}

function key(property, value) {
  return `${property}:${String(value)}`
}

function entry(p, r, s, removed) {
  return {
    updateOne: {
      filter: { _id: { p, r }, s: { $lt: s } },
      update: { $set: { p, r, s, removed } },
      upsert: true
    }
  }
}

/** The first bytes of a position: the cluster time, in the encoding of a resume token. */
export function prefix(time) {
  return '82' + hex(time.high >>> 0) + hex(time.low >>> 0)
}

function hex(number) {
  return number.toString(16).toUpperCase().padStart(8, '0')
}

function onlyDuplicates(exception) {
  const errors = exception?.writeErrors

  if (errors === undefined) return exception?.code === DUPLICATE

  const list = errors instanceof Map ? [...errors.values()] : [].concat(errors)

  return list.length > 0 && list.every((error) => error.code === DUPLICATE)
}

/** The history the log is read from ends: the database is gone. */
class Gone extends Error {}

function lost(exception) {
  return (
    exception instanceof Gone ||
    LOST.includes(exception?.code) ||
    exception?.hasErrorLabel?.('NonResumableChangeStreamError') === true
  )
}

/** how long a read of changes waits for the log, in milliseconds */
function wait() {
  const value = Number(environment.get('TOA_STREAM_WAIT'))

  return Number.isNaN(value) || value <= 0 ? WAIT : value
}

export const CHANGES = '_changes'
export const CHECKPOINT = '_changes_checkpoint'

/** the partition of an entity that declares none */
const WHOLE = '*'

const CHECKPOINT_ID = 'checkpoint'
const FENCE = 'fence'

/** what comes after every position of the fence's own cluster time */
const PAST = 'FF'

/** the length of the cluster time a position starts with: `82`, the seconds and the increment */
const AT = 18

const WAIT = 10_000
const PAUSE = 2
const PAUSES = 50

/** how long the follower waits for a change before it looks again, in milliseconds */
const AWAIT = 500

/** entries written at once, at most */
const BATCH = 1000

/** how often a stream that saw no change of the collection keeps where it is, in milliseconds */
const KEEP = 60_000

const CHANGES_OF_RECORDS = ['insert', 'update', 'replace', 'delete']
const ENDINGS = ['drop', 'rename', 'dropDatabase', 'invalidate']

const DUPLICATE = 11000

/** ChangeStreamHistoryLost, ChangeStreamFatalError, NoMatchingDocument */
const LOST = [286, 280, 47]
