import { beforeEach, describe, it, mock } from 'node:test'
import assert from 'node:assert/strict'

import { profile } from './lib/profile.ts'

const claims = {
  iss: 'https://accounts.google.com',
  sub: '1',
  name: 'Alice Doe',
  picture: 'https://pictures.test/alice.png',
  email: 'alice@test.local',
  email_verified: true
}

const resolve = mock.fn(async (): Promise<object> => claims)

mock.module('./lib/index.ts', { namedExports: { resolve, profile } })

const { effect } = await import('./create.ts')

const input = {
  authority: 'nex',
  scheme: 'code' as const,
  credentials: 'c',
  id: 'identity'
}

const told = {
  name: 'Alice Doe',
  picture: 'https://pictures.test/alice.png',
  email: 'alice@test.local'
}

function contextOf(existent: object | null) {
  return {
    local: {
      observe: mock.fn(async () => existent),
      link: mock.fn(async ({ input }: any) => {
        const { claims, ...record } = input

        return { id: 'link', ...record }
      })
    }
  }
}

describe('create', () => {
  beforeEach(() => {
    resolve.mock.mockImplementation(async () => claims)
  })

  it('answers a new link with what the provider says of the person', async () => {
    const context = contextOf(null)
    const output = await effect(input, context as never)

    assert.deepEqual(output, {
      id: 'link',
      authority: 'nex',
      iss: claims.iss,
      sub: '1',
      identity: 'identity',
      claims: told
    })
  })

  it('answers the identity’s existing link with them', async () => {
    const existent = {
      id: 'link',
      authority: 'nex',
      iss: claims.iss,
      sub: '1',
      identity: 'identity'
    }
    const context = contextOf(existent)
    const output = await effect(input, context as never)

    assert.deepEqual(output, { ...existent, claims: told })
    assert.equal(context.local.link.mock.callCount(), 0)
  })

  it('answers a revived link with them', async () => {
    const deleted = { id: 'link', identity: 'other', DELETED: 1 }
    const context = contextOf(deleted)
    const output = (await effect(input, context as never)) as any

    assert.equal(output.identity, 'identity')
    assert.deepEqual(output.claims, told)
  })

  it('leaves an address the provider has not verified out', async () => {
    resolve.mock.mockImplementation(async () => ({ ...claims, email_verified: false }))

    const output = (await effect(input, contextOf(null) as never)) as any

    assert.deepEqual(output.claims, {
      name: 'Alice Doe',
      picture: 'https://pictures.test/alice.png'
    })
  })

  it('refuses another identity’s link', async () => {
    const existent = { id: 'link', identity: 'other' }
    const output = await effect(input, contextOf(existent) as never)

    assert.ok(output instanceof Error)
    assert.equal(output.message, 'EXISTS')
  })
})
