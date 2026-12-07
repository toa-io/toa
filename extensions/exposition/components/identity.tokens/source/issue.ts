import { quote } from '@toa.io/generic'
import type { Maybe } from '@toa.io/core/types'
import type { Operation } from '@toa.io/bridges.node'
import type { Context, Identity } from './lib/index.ts'

export class Effect implements Operation {
  private keys!: Context['remote']['identity']['keys']
  private roles!: Context['remote']['identity']['roles']
  private encrypt!: Context['local']['encrypt']
  private lifetime!: number

  public mount(context: Context): void {
    this.keys = context.remote.identity.keys
    this.roles = context.remote.identity.roles
    this.encrypt = context.local.encrypt
    // seconds, as `input.lifetime` and `encrypt` both are
    this.lifetime = context.configuration.lifetime
  }

  public async execute(input: Input): Promise<Maybe<Output>> {
    const lifetime = input.lifetime ?? this.lifetime

    const expires =
      lifetime === 0 ? undefined : new Date(Date.now() + lifetime * 1000).getTime()

    const { authority, scopes, permissions, audience } = input

    // a token narrowed to scopes acts by them alone, so the roles of the identity are not read
    let identity: Identity

    if (scopes === undefined)
      identity = {
        id: input.identity,
        roles: await this.roles.list({
          query: {
            criteria: `identity==${quote(input.identity)}`,
            limit: 1024
          }
        })
      }
    else if (await this.roles.covers({ input: { identity: input.identity, scopes } }))
      identity = { id: input.identity, roles: [] }
    else return ERR_INACCESSIBLE_SCOPE

    const key = await this.keys.create({
      input: {
        identity: input.identity,
        label: input.label,
        expires
      }
    })

    const token = await this.encrypt({
      input: {
        authority,
        identity,
        lifetime,
        scopes,
        permissions,
        audience,
        key
      }
    })

    return {
      kid: key.id,
      // technically, the token expires some time later
      ...(expires !== undefined && { exp: expires }),
      token
    }
  }
}

const ERR_INACCESSIBLE_SCOPE = new Error('INACCESSIBLE_SCOPE')

interface Input {
  authority: string
  identity: string
  label: string
  lifetime?: number
  scopes?: string[]
  permissions?: Record<string, string[]>
  audience?: string[]
}

interface Output {
  kid: string
  exp?: number
  token: string
}
