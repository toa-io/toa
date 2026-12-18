import { it } from 'node:test'
import assert from 'node:assert/strict'

import { Connector } from '../source/connector.ts'
import { Follower } from '../source/follower.ts'

class Storage extends Connector {
  follows = true
  calls = []

  async follow(signal) {
    this.calls.push(signal)

    await new Promise((resolve) =>
      signal.addEventListener('abort', resolve, { once: true })
    )
  }
}

class Atom extends Connector {
  arbitrated = true
  locked = []

  async lock(key, routine) {
    this.locked.push(key)

    const lost = new AbortController()

    return await routine(lost.signal)
  }
}

const settled = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve()
}

it('should follow under the lock of the log', async () => {
  const storage = new Storage()
  const atom = new Atom()
  const follower = new Follower(storage, atom)

  await follower.connect()
  await settled()

  assert.deepEqual(atom.locked, ['changes'])
  assert.equal(storage.calls.length, 1)

  await follower.disconnect()

  assert.ok(storage.calls[0].aborted)
})

it('should follow in every replica where nothing arbitrates', async () => {
  const storage = new Storage()
  const atom = new Atom()

  atom.arbitrated = false

  const follower = new Follower(storage, atom)

  await follower.connect()
  await settled()

  assert.deepEqual(atom.locked, [])
  assert.equal(storage.calls.length, 1)

  await follower.disconnect()
})

it('should not follow a storage that keeps no log', async () => {
  const storage = new Storage()

  storage.follows = false

  const atom = new Atom()
  const follower = new Follower(storage, atom)

  await follower.connect()
  await settled()

  assert.equal(storage.calls.length, 0)

  await follower.disconnect()
})

it('should stop while it waits for the lock another replica holds', async () => {
  const storage = new Storage()
  const atom = new Atom()

  // the atom closes only after the follower, so the follower's own signal ends the wait
  atom.lock = (key, routine, signal) =>
    new Promise((resolve, reject) =>
      signal.addEventListener('abort', () => reject(new Error('given up')), {
        once: true
      })
    )

  const follower = new Follower(storage, atom)

  await follower.connect()
  await settled()

  await follower.disconnect()

  assert.equal(storage.calls.length, 0)
})
