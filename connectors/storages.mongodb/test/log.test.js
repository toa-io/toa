import { it } from 'node:test'
import assert from 'node:assert/strict'
import { Long } from 'mongodb'

import { Log } from '../src/log.js'

/**
 * A log over stubs of MongoDB: `changes` are what the history yields, one at a time, and the
 * signal is aborted once they are read.
 */
function log(partitions, changes = [], id = 0, matched = 1) {
  const killed = []
  const begun = []
  const written = []
  const controller = new AbortController()
  const queue = [...changes]

  const stream = {
    resumeToken: { _data: '82FF' },
    tryNext: async () => {
      if (queue.length > 0) return queue.shift()

      controller.abort()

      return null
    },
    bufferedCount: () => queue.length,
    close: async () => undefined
  }

  const collections = new Map()

  const db = {
    command: async (command) => {
      if ('killCursors' in command) {
        killed.push(...command.cursors)

        return {}
      }

      begun.push(command)

      return { cursor: { id, postBatchResumeToken: { _data: '8200' } } }
    },
    watch: () => stream,
    collection: (name) => {
      if (!collections.has(name))
        collections.set(name, {
          collectionName: name,
          createIndex: async () => undefined,
          findOne: async () => null,
          deleteMany: async () => undefined,
          replaceOne: async () => undefined,
          updateOne: async () => ({ matchedCount: matched }),
          bulkWrite: async (operations) => void written.push(...operations)
        })

      return collections.get(name)
    }
  }

  const collection = { collectionName: 'pots' }

  return {
    log: new Log(db, collection, partitions),
    killed,
    begun,
    written,
    signal: controller.signal
  }
}

function change(n, operationType, before, after) {
  return {
    _id: { _data: `82${String(n).padStart(4, '0')}` },
    operationType,
    ns: { coll: 'pots' },
    documentKey: { _id: 'r1' },
    fullDocument: operationType === 'delete' ? undefined : after,
    fullDocumentBeforeChange: operationType === 'insert' ? undefined : before
  }
}

function entries(written) {
  return written.map(({ updateOne }) => [
    updateOne.update.$set.p,
    updateOne.update.$set.removed
  ])
}

for (const [name, id] of [
  ['a number', 7],
  ['a Long', Long.fromString('9007199254740993')]
])
  it(`should kill the cursor of the position it starts from, whose id is ${name}`, async () => {
    const { log: followed, killed, signal } = log([], [], id)

    await followed.follow(signal)

    assert.deepEqual(
      killed.map((one) => Long.fromValue(one).toString()),
      [Long.fromValue(id).toString()]
    )
    assert.ok(killed.every((one) => one instanceof Long))
  })

it('should kill no cursor that is closed already', async () => {
  const { log: followed, killed, signal } = log([], [], 0)

  await followed.follow(signal)

  assert.deepEqual(killed, [])
})

it('should read the partition the criteria name by equality', () => {
  const { log: read } = log(['owner', 'readers'])

  assert.equal(read.partition({ owner: { $eq: 'alice' } }), 'owner:alice')
  assert.equal(
    read.partition({ $and: [{ title: { $eq: 'x' } }, { readers: { $eq: 'bob' } }] }),
    'readers:bob'
  )
})

it('should refuse a read that names no partition', () => {
  const { log: read } = log(['owner'])

  assert.throws(() => read.partition({ title: { $eq: 'x' } }), { code: 221 })
  assert.throws(
    () => read.partition({ $or: [{ owner: { $eq: 'a' } }, { owner: { $eq: 'b' } }] }),
    {
      code: 221
    }
  )
})

it('should read the whole collection where no partition is declared', () => {
  const { log: read } = log([])

  assert.equal(read.partition({ title: { $eq: 'x' } }), '*')
})

it('should write a record into each partition it is in, and out of each it left', async () => {
  const {
    log: followed,
    written,
    signal
  } = log(
    ['readers'],
    [
      change(1, 'insert', null, { readers: ['a', 'b'] }),
      change(2, 'update', { readers: ['a', 'b'] }, { readers: ['b', 'c'] }),
      change(3, 'delete', { readers: ['b', 'c'] }, null)
    ]
  )

  await followed.follow(signal)

  assert.deepEqual(entries(written), [
    ['readers:a', false],
    ['readers:b', false],
    ['readers:b', false],
    ['readers:c', false],
    ['readers:a', true],
    ['readers:b', true],
    ['readers:c', true]
  ])
})

it('should replace an entry only by a later position', async () => {
  const { log: followed, written, signal } = log([], [change(5, 'insert', null, {})])

  await followed.follow(signal)

  assert.deepEqual(written[0].updateOne.filter, {
    _id: { p: '*', r: 'r1' },
    s: { $lt: '820005' }
  })
})

it('should refuse a change that comes without its images', async () => {
  const { log: followed, signal } = log([], [change(1, 'update', undefined, {})])

  await assert.rejects(followed.follow(signal), /without its images/)
})

it('should start over where its checkpoint is gone', async () => {
  const { log: followed, begun, signal } = log([], [change(1, 'insert', null, {})], 0, 0)

  await followed.follow(signal)

  assert.equal(begun.length, 2)
})
