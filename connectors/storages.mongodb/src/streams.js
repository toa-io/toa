import { createHash } from 'node:crypto'
import { Readable } from 'node:stream'
import { Timestamp } from 'mongodb'
import { exceptions, parts } from '@toa.io/core'
import { match } from './match.js'

/**
 * A collection read as a stream, and what changed in it since a token.
 *
 * What changed is read from the collection's log of changes (`log.js`), in the partition the
 * read's criteria name. A position is one in the order writes committed in, as MongoDB states it.
 * A first read writes a fence, a point in that order after every write committed before the read,
 * and reads the collection at or after it: what committed before is in what the read finds, and
 * what committed after is in the log past the fence. A window is read after the last `_id` of the
 * one before it, ordered by `_id`, which never changes, so an entry stays on one side of a window
 * boundary for the whole read.
 *
 * Where there is no log — a standalone server, a collection that keeps no images, or a component
 * that reads no stream — windows are still read, and a complete read ends with a `null` token:
 * there is nothing to continue from.
 */
export class Streams {
  /** @type {import('mongodb').Collection} */
  #collection

  /** @type {() => import('mongodb').MongoClient} the client sessions are started on */
  #client

  /** @type {(record: object) => object} */
  #from

  /** @type {import('./log.js').Log | undefined} */
  #log

  constructor(collection, client, from, log) {
    this.#collection = collection
    this.#client = client
    this.#from = from
    this.#log = log
  }

  /**
   * @param {{ criteria: object, options: object }} translated
   * @param {string} [given] the token the read continues from
   * @returns {Promise<Readable>}
   */
  async stream(translated, given) {
    const { criteria, options } = translated
    const hash = digest(criteria, options.sort)

    // a read the log cannot answer is refused before it reads anything
    const partition = this.#log?.partition(criteria)

    if (given === undefined) return await this.#first(criteria, options, hash)

    const token = decode(given)

    if (token.h !== hash)
      throw new exceptions.QuerySyntaxException(
        'The token was issued for other criteria or order'
      )

    if (token.id !== undefined) return await this.#window(criteria, options, hash, token)
    if (token.s === null || this.#log === undefined) throw lost()

    return await this.#changes(criteria, options, hash, token, partition)
  }

  async #first(criteria, options, hash) {
    const session = this.#client().startSession({ causalConsistency: true })

    try {
      const position = this.#log === undefined ? null : await this.#fence(session)

      return await this.#read(criteria, options, hash, session, position, undefined)
    } catch (exception) {
      await session.endSession()

      throw exception
    }
  }

  async #window(criteria, options, hash, token) {
    if (token.p !== null && this.#log === undefined) throw lost()

    const session = this.#client().startSession({ causalConsistency: true })

    if (token.t !== null) session.advanceOperationTime(new Timestamp(BigInt(token.t)))

    const position = token.p === null ? null : { p: token.p, t: token.t, g: token.g }

    try {
      return await this.#read(criteria, options, hash, session, position, {
        id: token.id,
        c: token.c
      })
    } catch (exception) {
      await session.endSession()

      throw exception
    }
  }

  /**
   * The position a first read is at: the fence's, once the log has reached it, which is also
   * what names the log's generation.
   */
  async #fence(session) {
    const fence = await this.#log.fence(session)
    const checkpoint = await this.#log.reach(fence.position)

    return { p: fence.position, t: fence.time, g: checkpoint.g }
  }

  /**
   * The collection, or a window of it. A read in windows is ordered by what an entry never changes —
   * `_id`, or `CREATED` and then `_id` — and continues after the last entry it read; one that does
   * not is read in the order the query states. A read told to stop ends its window with the position
   * changes continue from.
   */
  async #read(criteria, options, hash, session, position, after) {
    const limit = options.limit
    const order =
      limit === undefined && after === undefined ? null : ordered(options.sort)
    const filter =
      after === undefined ? criteria : { $and: [criteria, beyond(order, after)] }

    const read = { ...options, session, readConcern: { level: 'majority' } }

    delete read.stop

    if (order !== null) read.sort = order

    const cursor = this.#collection.find(filter, read)

    // what refuses the read refuses it before a part is sent, where it is still an answer
    await cursor.hasNext()

    const from = this.#from

    async function* yielding() {
      let count = 0
      let last

      try {
        for await (const record of cursor) {
          count++
          last = {
            id: record._id,
            c: record.CREATED instanceof Date ? record.CREATED.getTime() : undefined
          }

          yield parts.entry(from(record))
        }

        if (limit !== undefined && count === limit && options.stop !== true) {
          const window = {
            v: VERSION,
            g: position?.g ?? null,
            p: position?.p ?? null,
            t: position?.t ?? null,
            id: last.id,
            h: hash
          }

          if (order?.[0]?.[0] === 'CREATED') window.c = last.c

          yield parts.token(encode(window))
        } else
          yield parts.token(
            position === null
              ? null
              : encode({ v: VERSION, g: position.g, s: position.p, h: hash })
          )
      } finally {
        await cursor.close()
        await session.endSession()
      }
    }

    return Readable.from(yielding())
  }

  /**
   * What changed in the partition since the token, up to the moment the read was made: the
   * entries of the log, each joined to its record as it is now. A record that is gone, or that
   * the rest of the criteria no longer select, is a removal.
   */
  async #changes(criteria, options, hash, token, partition) {
    const session = this.#client().startSession({ causalConsistency: true })
    let cursor
    let checkpoint

    try {
      const fence = await this.#log.fence(session)

      checkpoint = await this.#log.reach(fence.position)

      if (checkpoint.g !== token.g) throw lost()

      cursor = this.#log.entries(
        partition,
        token.s,
        checkpoint.s,
        options.limit,
        options.projection,
        session
      )

      // what refuses the read refuses it before a part is sent
      await cursor.hasNext()
    } catch (exception) {
      await cursor?.close()
      await session.endSession()

      throw exception
    }

    const from = this.#from
    const limit = options.limit
    const { s: bound, g } = checkpoint

    async function* yielding() {
      let count = 0
      let last = token.s

      try {
        for await (const entry of cursor) {
          count++
          last = entry.s

          const record = entry.d[0]

          if (entry.removed === true || record === undefined || !match(record, criteria))
            yield parts.removed(String(entry.r))
          else yield parts.entry(from(record))
        }

        // a full window continues from its last entry; a short one has reached the checkpoint
        const s = limit !== undefined && count === limit ? last : bound

        yield parts.token(encode({ v: VERSION, g, s, h: hash }))
      } finally {
        await cursor.close()
        await session.endSession()
      }
    }

    return Readable.from(yielding())
  }
}

function lost() {
  return new exceptions.StateHistoryException(
    'The token names a point the storage no longer holds'
  )
}

/**
 * The criteria and the order a token was issued for: a read that continues from it under other
 * criteria would answer the changes to one collection as if they were those of another, and one in
 * another order would window from a place that order does not have.
 */
function digest(criteria, sort) {
  return createHash('sha1')
    .update(JSON.stringify([criteria, sort ?? null]))
    .digest('base64url')
    .slice(0, 16)
}

/**
 * The order of a read in windows: `_id` ascending unless the query orders by `_id` or `CREATED`,
 * which an entry never changes, and `_id` after `CREATED`, which entries may share. An order by
 * anything else could move an entry across a window boundary mid-read, and is refused.
 */
function ordered(sort) {
  if (sort === undefined || sort.length === 0) return [['_id', 1]]

  for (const [property] of sort)
    if (!UNMOVING.includes(property))
      throw new exceptions.QuerySyntaxException(
        `A stream read in windows is not ordered by '${property}', which changes`
      )

  const [[first, direction]] = sort

  return first === '_id'
    ? [['_id', direction]]
    : [
        ['CREATED', direction],
        ['_id', direction]
      ]
}

/** What comes after the last entry a window read, in its order. */
function beyond(order, after) {
  const [[first, direction]] = order
  const past = direction === 1 ? '$gt' : '$lt'

  if (first === '_id') return { _id: { [past]: after.id } }

  const c = new Date(after.c)

  return { $or: [{ CREATED: { [past]: c } }, { CREATED: c, _id: { [past]: after.id } }] }
}

function encode(token) {
  return Buffer.from(JSON.stringify(token)).toString('base64url')
}

/** A token this storage did not write, or wrote in another format, names nothing it holds. */
function decode(given) {
  let token

  try {
    token = JSON.parse(Buffer.from(given, 'base64url').toString())
  } catch {
    throw lost()
  }

  const valid =
    token !== null &&
    typeof token === 'object' &&
    token.v === VERSION &&
    typeof token.h === 'string' &&
    (typeof token.g === 'string' || token.g === null) &&
    (token.id === undefined
      ? typeof token.s === 'string' || token.s === null
      : (typeof token.p === 'string' || token.p === null) &&
        typeof token.id === 'string' &&
        (token.c === undefined || typeof token.c === 'number') &&
        (token.t === null || typeof token.t === 'string'))

  if (!valid) throw lost()

  return token
}

/** the format of a token, which a storage that reads another refuses */
const VERSION = 2

/** what an entry never changes, and so what a read in windows may be ordered by */
const UNMOVING = ['_id', 'CREATED']
