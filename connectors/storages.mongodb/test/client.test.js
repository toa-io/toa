import { it, beforeEach, mock } from 'node:test'
import assert from 'node:assert/strict'

const made = mock.fn()

mock.module('mongodb', {
  namedExports: {
    MongoClient: class {
      constructor(url, options) {
        made(url, options)
      }

      async connect() {}
    }
  }
})

const { Client } = await import('../src/client.js')

beforeEach(() => {
  made.mock.resetCalls()
})

async function options(...urls) {
  await new Client({ lowercase: 'test' }).createInstance(urls)

  return made.mock.calls[0].arguments[1]
}

it('should close a connection unused for a minute', async () => {
  const { maxIdleTimeMS } = await options('mongodb://one:27017', 'mongodb://two:27017')

  assert.strictEqual(maxIdleTimeMS, 60_000)
})

it('should leave the time to the URL that states it', async () => {
  const given = await options('mongodb://one:27017/?w=1&maxidletimems=0')

  assert.ok(!('maxIdleTimeMS' in given))
})
