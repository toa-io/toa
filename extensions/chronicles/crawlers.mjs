// Writes `source/crawlers.ts`: the networks Google publishes for its crawlers and fetchers,
// collapsed. Google changes them now and then; run `npm run crawlers` in this workspace to take
// the lists as they are.

import { writeFile } from 'node:fs/promises'
import { BlockList, isIPv4 } from 'node:net'

const BASE = 'https://developers.google.com/static/crawling/ipranges/'

const LISTS = [
  'common-crawlers',
  'special-crawlers',
  'user-triggered-fetchers',
  'user-triggered-fetchers-google',
  'user-triggered-agents'
]

const prefixes = []

for (const list of LISTS) {
  const response = await fetch(`${BASE}${list}.json`)

  if (!response.ok) throw new Error(`${list}: ${response.status}`)

  const { prefixes: given } = await response.json()

  for (const prefix of given) prefixes.push(prefix.ipv4Prefix ?? prefix.ipv6Prefix)
}

const v4 = collapse(
  prefixes.filter((prefix) => isIPv4(prefix.split('/')[0])),
  32,
  4
)
const v6 = collapse(
  prefixes.filter((prefix) => !isIPv4(prefix.split('/')[0])),
  128,
  6
)

// keep BlockList honest about what it is given
const check = new BlockList()

for (const prefix of v4) check.addSubnet(...split(prefix), 'ipv4')
for (const prefix of v6) check.addSubnet(...split(prefix), 'ipv6')

const source = `// Written by \`crawlers.mjs\`, from ${BASE}{${LISTS.join(',')}}.json

/** The networks of Google's crawlers and fetchers. */
export const CRAWLERS: { v4: string[]; v6: string[] } = {
  v4: ${JSON.stringify(v4)},
  v6: ${JSON.stringify(v6)}
}
`

await writeFile(new URL('source/crawlers.ts', import.meta.url), source)

console.log(`${v4.length} IPv4 and ${v6.length} IPv6 networks`)

function split(prefix) {
  const [address, length] = prefix.split('/')

  return [address, Number(length)]
}

/** The fewest prefixes that cover what the given ones do. */
function collapse(list, bits, family) {
  const ranges = list
    .map((prefix) => {
      const [address, length] = split(prefix)
      const start = toBig(address, family)
      const size = 1n << BigInt(bits - length)

      return [start - (start % size), start - (start % size) + size]
    })
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))

  const merged = []

  for (const [start, end] of ranges) {
    const last = merged[merged.length - 1]

    if (last !== undefined && start <= last[1]) last[1] = end > last[1] ? end : last[1]
    else merged.push([start, end])
  }

  const result = []

  for (let [start, end] of merged)
    while (start < end) {
      let size = 1n

      while (start % (size * 2n) === 0n && start + size * 2n <= end) size *= 2n

      let length = bits

      for (let s = size; s > 1n; s >>= 1n) length--

      result.push(`${fromBig(start, family)}/${length}`)
      start += size
    }

  return result
}

function toBig(address, family) {
  if (family === 4)
    return address.split('.').reduce((value, octet) => (value << 8n) + BigInt(octet), 0n)

  const [head, tail = ''] = address.split('::')
  const left = head === '' ? [] : head.split(':')
  const right = tail === '' ? [] : tail.split(':')
  const groups = [...left, ...Array(8 - left.length - right.length).fill('0'), ...right]

  return groups.reduce((value, group) => (value << 16n) + BigInt(parseInt(group, 16)), 0n)
}

function fromBig(value, family) {
  if (family === 4)
    return [24n, 16n, 8n, 0n].map((shift) => String((value >> shift) & 255n)).join('.')

  const groups = []

  for (let shift = 112n; shift >= 0n; shift -= 16n)
    groups.push(((value >> shift) & 0xffffn).toString(16))

  return groups.join(':')
}
