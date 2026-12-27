import { it } from 'node:test'
import assert from 'node:assert/strict'

import { Headers } from './Headers.ts'
import { BadRequest } from '../../HTTP/index.ts'
import type { Input } from '../../io.ts'

const input = (headers: Record<string, string>): Input =>
  ({ request: { headers } }) as unknown as Input

it('should pass when the required headers are present', () => {
  const headers = new Headers(['x-api-key', 'if-match'])

  assert.doesNotThrow(() =>
    headers.precall(input({ 'x-api-key': 'secret', 'if-match': '"1"' }))
  )
})

it('should find a required header whatever case it is configured in', () => {
  const headers = new Headers(['X-Api-Key', 'If-Match'])

  assert.doesNotThrow(() =>
    headers.precall(input({ 'x-api-key': 'secret', 'if-match': '"1"' }))
  )
})

it('should reject a request missing a required header', () => {
  const headers = new Headers(['X-Api-Key'])

  assert.throws(
    () => headers.precall(input({})),
    (error: unknown) =>
      error instanceof BadRequest && error.body === 'Header required: X-Api-Key'
  )
})
