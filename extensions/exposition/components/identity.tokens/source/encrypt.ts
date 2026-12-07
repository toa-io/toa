import { jweKey } from './lib/index.ts'
import { load } from './lib/jose.js'
import type { Operation } from '@toa.io/bridges.node'
import type { Maybe } from '@toa.io/core/types'
import type { Identity, Context, EncryptInput, Key } from './lib/index.ts'

export class Effect implements Operation {
  private key!: Pick<Key, 'id' | 'key'>
  private lifetime!: number

  public mount(context: Context): void {
    const key = context.configuration.keys.find(({ format }) => format !== 'paseto')

    if (key === undefined) throw new TypeError('At least one JWE key must be configured')

    this.key = { id: key.id, key: key.key.unwrap() }
    this.lifetime = context.configuration.lifetime * 1000
  }

  public async execute(input: EncryptInput): Promise<Maybe<string>> {
    const { EncryptJWT } = await load()

    const lifetime = input.lifetime === undefined ? this.lifetime : input.lifetime * 1000

    // whether the scopes may be issued is `issue`'s to ask `identity.roles`. A token narrowed to
    // scopes carries them beside empty roles: absent roles are read again from storage, which
    // would give the token every role of the identity, while empty ones give it none
    const scopes = input.scopes ?? input.identity.scopes

    const identity: Identity =
      scopes === undefined
        ? { id: input.identity.id, roles: input.identity.roles }
        : { id: input.identity.id, roles: [], scopes }

    const permissions = input.permissions ?? input.identity.permissions

    if (permissions !== undefined) identity.permissions = permissions

    const key = input.key ?? this.key

    let token = new EncryptJWT({ identity })
      .setProtectedHeader({ alg: 'dir', enc: 'A256GCM', typ: 'JWT', kid: key.id })
      .setIssuer(input.authority)
      .setIssuedAt(Date.now() / 1000)

    if (input.audience !== undefined && input.audience.length > 0)
      token = token.setAudience(
        input.audience.length === 1 ? input.audience[0] : input.audience
      )

    if (lifetime !== 0) token = token.setExpirationTime((Date.now() + lifetime) / 1000)

    return await token.encrypt(jweKey(key.key))
  }
}
