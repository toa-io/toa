import { createHash, createPrivateKey, sign } from 'node:crypto'
import { binding, given } from 'specumber'
import { Captures } from './Captures.ts'

/**
 * An authenticator holding one passkey, whose public key the scenarios store as
 * `pQECAyYgASFYIJ4YUd4o7eSZsiwnPDWj8l2SW5sSxlGxrnwlKxENqMmMIlgg2arDikxNqw7jzy-MFRIVlSsceksVOr6bGhCKCaL4Jc8`
 * — the COSE encoding of the P-256 key below. It answers a challenge as a browser would hand
 * the answer over: the parts of `AuthenticatorAssertionResponse`, base64url.
 */
@binding([Captures])
export class Passkeys {
  private readonly captures: Captures

  public constructor(captures: Captures) {
    this.captures = captures
  }

  @given('the authenticator answers the challenge {word} from {word} as {word}')
  public answer(challenge: string, origin: string, as: string): void {
    const clientData = Buffer.from(
      JSON.stringify({
        type: 'webauthn.get',
        challenge: this.captures.get(challenge),
        origin,
        crossOrigin: false
      })
    )

    const rpIdHash = createHash('sha256').update(new URL(origin).hostname).digest()
    // user present, user verified; the counter is 1
    const authenticatorData = Buffer.concat([rpIdHash, Buffer.from([0x05, 0, 0, 0, 1])])
    const clientDataHash = createHash('sha256').update(clientData).digest()
    const signature = sign(
      'sha256',
      Buffer.concat([authenticatorData, clientDataHash]),
      KEY
    )

    this.captures.set(`${as}.authenticatorData`, authenticatorData.toString('base64url'))
    this.captures.set(`${as}.clientDataJSON`, clientData.toString('base64url'))
    this.captures.set(`${as}.signature`, signature.toString('base64url'))
  }
}

const KEY = createPrivateKey({
  key: Buffer.from(
    'MIGHAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBG0wawIBAQQgHsYLwoxg+7pe4z+O4WZoSB/me64mjNVhAgSucyIi5pyhRANCAASeGFHeKO3kmbIsJzw1o/JdklubEsZRsa58JSsRDajJjNmqw4pMTasO488vjBUSFZUrHHpLFTq+mxoQigmi+CXP',
    'base64'
  ),
  format: 'der',
  type: 'pkcs8'
})
