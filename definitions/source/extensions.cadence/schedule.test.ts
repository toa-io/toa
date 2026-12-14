import { it } from 'node:test'
import assert from 'node:assert/strict'

import { occurrences } from './schedule.ts'

const at = (iso: string): number => new Date(iso).getTime()

it('should answer what comes first after a moment', () => {
  const next = occurrences('0 12 * * 1-5', 'UTC')

  // a Saturday night, so the next weekday noon is Monday's
  assert.equal(next(at('2026-10-03T22:00:00Z')), at('2026-10-05T12:00:00Z'))
})

it('should answer what comes after an occurrence, and not the occurrence', () => {
  const next = occurrences('0 12 * * 1-5', 'UTC')

  assert.equal(next(at('2026-10-05T12:00:00Z')), at('2026-10-06T12:00:00Z'))
})

it('should read the expression in its zone, across a change of offset', () => {
  const next = occurrences('0 9 * * *', 'Europe/Berlin')

  // summer time ends on the 25th: nine in the morning is seven UTC before it and eight after
  assert.equal(next(at('2026-10-24T00:00:00Z')), at('2026-10-24T07:00:00Z'))
  assert.equal(next(at('2026-10-25T07:00:00Z')), at('2026-10-25T08:00:00Z'))
})

/** what comes after a moment, and after that, for as many as are asked for */
const series = (expression: string, from: string, count: number): string[] => {
  const next = occurrences(expression, 'Europe/Berlin')
  const moments: string[] = []

  let moment = at(from)

  for (let i = 0; i < count; i++) {
    const following = next(moment)

    assert.ok(following !== null && following > moment, 'comes after what was asked')

    moment = following
    moments.push(new Date(moment).toISOString().slice(0, 16))
  }

  return moments
}

// On the 29th of March 2026 Berlin goes from 02:00 to 03:00 at 01:00 UTC, so 02:30 is not there
it('should move a time that is skipped to the end of the gap', () => {
  assert.deepEqual(series('30 2 * * *', '2026-03-28T12:00:00Z', 2), [
    '2026-03-29T01:00',
    '2026-03-30T00:30'
  ])

  assert.deepEqual(series('30 2,14 * * *', '2026-03-28T14:00:00Z', 3), [
    '2026-03-29T01:00',
    '2026-03-29T12:30',
    '2026-03-30T00:30'
  ])
})

it('should keep an interval across a gap', () => {
  assert.deepEqual(series('*/30 * * * *', '2026-03-29T00:00:00Z', 3), [
    '2026-03-29T00:30',
    '2026-03-29T01:00',
    '2026-03-29T01:30'
  ])
})

// On the 25th of October 2026 it goes from 03:00 to 02:00 at 01:00 UTC, so 02:30 is there twice
it('should answer a time that is repeated once', () => {
  assert.deepEqual(series('30 2 * * *', '2026-10-24T12:00:00Z', 2), [
    '2026-10-25T00:30',
    '2026-10-26T01:30'
  ])

  assert.deepEqual(series('30 2,14 * * *', '2026-10-24T13:00:00Z', 3), [
    '2026-10-25T00:30',
    '2026-10-25T13:30',
    '2026-10-26T01:30'
  ])
})

it('should keep an interval through the hour that is repeated', () => {
  assert.deepEqual(series('*/30 * * * *', '2026-10-25T00:00:00Z', 4), [
    '2026-10-25T00:30',
    '2026-10-25T01:00',
    '2026-10-25T01:30',
    '2026-10-25T02:00'
  ])
})

it('should not answer a moment that has passed where the hour is repeated', () => {
  assert.deepEqual(series('30 2 * * *', '2026-10-25T01:10:00Z', 1), ['2026-10-26T01:30'])
  assert.deepEqual(series('*/30 * * * *', '2026-10-25T01:10:00Z', 1), [
    '2026-10-25T01:30'
  ])
})

it('should read a first field of seconds where there are six', () => {
  const next = occurrences('*/2 * * * * *', 'UTC')

  assert.equal(next(1000), 2000)
  assert.equal(next(2000), 4000)
})

it('should refuse what is not five or six fields', () => {
  assert.throws(() => occurrences('* * * *', 'UTC'), /five or six fields/)
  assert.throws(() => occurrences('@daily', 'UTC'), /five or six fields/)
  assert.throws(() => occurrences('0 0 12 * * * 2040', 'UTC'), /five or six fields/)
})
