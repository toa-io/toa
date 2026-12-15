import { it } from 'node:test'
import assert from 'node:assert/strict'

import { profile } from './profile.ts'

it('tells the name and the picture', () => {
  assert.deepEqual(profile({ name: 'Bill', picture: 'https://p', sub: '1' }), {
    name: 'Bill',
    picture: 'https://p'
  })
})

it('tells a verified email', () => {
  assert.deepEqual(profile({ email: 'bill@example.com', email_verified: true }), {
    email: 'bill@example.com'
  })
})

it('tells an email Apple says is verified', () => {
  assert.deepEqual(profile({ email: 'bill@example.com', email_verified: 'true' }), {
    email: 'bill@example.com'
  })
})

it('tells no email that is not verified', () => {
  assert.deepEqual(profile({ email: 'bill@example.com' }), {})
  assert.deepEqual(profile({ email: 'bill@example.com', email_verified: false }), {})
  assert.deepEqual(profile({ email: 'bill@example.com', email_verified: 'false' }), {})
})

it('tells no empty email', () => {
  assert.deepEqual(profile({ email: '', email_verified: true }), {})
})
