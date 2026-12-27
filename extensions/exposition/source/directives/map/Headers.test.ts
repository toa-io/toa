import { it } from 'node:test'
import assert from 'node:assert/strict'

import { Headers } from './Headers.ts'
import type { Input } from '../../io.ts'

const input = (headers: Record<string, string | string[]>): Input =>
  ({
    request: { headers },
    pipelines: { body: [], response: [] }
  }) as unknown as Input

it('should map the values of the named headers', () => {
  const headers = new Headers({ token: 'x-access-token', signature: 'x-signature' })

  assert.deepEqual(
    headers.properties(input({ 'x-access-token': 'abc', 'x-signature': 'def' })),
    { token: 'abc', signature: 'def' }
  )
})

it('should find a header whatever case it is configured in', () => {
  const headers = new Headers({ token: 'X-Access-Token', key: 'X-Api-Key' })

  assert.deepEqual(
    headers.properties(input({ 'x-access-token': 'abc', 'x-api-key': 'def' })),
    {
      token: 'abc',
      key: 'def'
    }
  )
})

it('should combine multiple header fields, and leave out a header the request does not have', () => {
  const headers = new Headers({ forwarded: 'x-forwarded-for', missing: 'X-Missing' })

  assert.deepEqual(
    headers.properties(input({ 'x-forwarded-for': ['1.1.1.1', '2.2.2.2'] })),
    {
      forwarded: '1.1.1.1, 2.2.2.2',
      missing: undefined
    }
  )
})
