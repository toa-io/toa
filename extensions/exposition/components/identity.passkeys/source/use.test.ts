import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { createHash, generateKeyPairSync, sign } from 'node:crypto'
import { Transition } from './use.ts'
import type { Context, Passkey } from './types/index.ts'

/**
 * `use` is a transition declared with `concurrency: retry`: a write that loses to another one
 * on the same passkey runs it again from the start. Whatever it decides has to come out the
 * same the second time, or a sign-in that only raced another one fails.
 */
describe('identity.passkeys.use', () => {
  it('should verify the same assertion again when the transition is retried', async () => {
    const { input, entry } = assertion()
    const use = new Transition()

    use.mount(context())

    const first = await use.execute(input, { ...entry })
    const retried = await use.execute(input, { ...entry })

    assert.deepEqual(first, { identity: entry.identity })
    assert.deepEqual(retried, { identity: entry.identity })
  })
})

const ORIGIN = 'https://nex.toa.io'

function assertion() {
  const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' })
  const jwk = publicKey.export({ format: 'jwk' })

  // COSE_Key: { 1: 2 (EC2), 3: -7 (ES256), -1: 1 (P-256), -2: x, -3: y }
  const key = Buffer.concat([
    Buffer.from([0xa5, 0x01, 0x02, 0x03, 0x26, 0x20, 0x01, 0x21, 0x58, 0x20]),
    Buffer.from(jwk.x!, 'base64url'),
    Buffer.from([0x22, 0x58, 0x20]),
    Buffer.from(jwk.y!, 'base64url')
  ])

  const challenge = 'Y2hhbGxlbmdl'
  const clientData = Buffer.from(
    JSON.stringify({ type: 'webauthn.get', challenge, origin: ORIGIN })
  )

  // user present and verified, the counter of a synced passkey
  const authenticatorData = Buffer.concat([
    createHash('sha256').update('nex.toa.io').digest(),
    Buffer.from([0x05, 0, 0, 0, 0])
  ])

  const signature = sign(
    'sha256',
    Buffer.concat([authenticatorData, createHash('sha256').update(clientData).digest()]),
    privateKey
  )

  const entry: Passkey = {
    id: 'ace3a65ebbee47ed95a73edd911ea328',
    authority: 'nex',
    identity: 'efe3a65ebbee47ed95a73edd911ea328',
    kid: 'key-one',
    aid: 'adce0002-35bc-c60a-648b-0b25f1f05503',
    synced: true,
    key: key.toString('base64url'),
    counter: 0
  }

  const input = {
    origin: ORIGIN,
    challenge,
    id: 'key-one',
    type: 'public-key',
    response: {
      authenticatorData: authenticatorData.toString('base64url'),
      clientDataJSON: clientData.toString('base64url'),
      signature: signature.toString('base64url')
    },
    clientExtensionResults: {}
  } as Parameters<Transition['execute']>[0]

  return { input, entry }
}

function context(): Context {
  return {
    configuration: { algorithms: [-7], timeout: 60000 },
    logs: { debug() {}, info() {} },
    local: {}
  } as unknown as Context
}
