import { quote } from '@toa.io/generic'
import type { Context } from './types/index.ts'
import type { Signed } from './use.ts'
import type { AuthenticationResponseJSON } from '@simplewebauthn/server'
import type { Operation } from '@toa.io/bridges.node'

export class Effect implements Operation {
  private use!: Context['local']['use']
  private stash!: Context['stash']
  private logs!: Context['logs']

  public mount(context: Context): void {
    this.use = context.local.use
    this.stash = context.stash
    this.logs = context.logs
  }

  public async execute(input: Input): Promise<Output> {
    const { authority, ...response } = input

    /*
     * The challenge is spent here, once, rather than by `use`: `use` is retried when its write
     * loses to another one on the same passkey, and a challenge it spent on the first attempt
     * would fail the second.
     */
    const challenge = readChallenge(response.response.clientDataJSON)

    if (challenge === null || !(await this.spend(authority, challenge))) return ERR_FAILED

    const signed = await this.use({
      query: {
        criteria: `authority==${quote(authority)};kid==${quote(response.id)}`
      },
      input: { ...response, challenge }
    })

    if (signed === null) {
      this.logs.debug('Passkey not found', {
        authority,
        id: response.id
      })

      return ERR_MISS
    }

    return signed
  }

  private async spend(authority: string, challenge: string): Promise<boolean> {
    const key = `challenge:${authority}:${challenge}`
    const n = await this.stash.del(key)

    this.logs.debug(n === 1 ? 'Challenge spent' : 'Challenge not found', { key, n })

    return n === 1
  }
}

function readChallenge(clientDataJSON: string): string | null {
  try {
    const { challenge } = JSON.parse(Buffer.from(clientDataJSON, 'base64url').toString())

    return typeof challenge === 'string' ? challenge : null
  } catch {
    return null
  }
}

const ERR_MISS = new Error('MISS')

const ERR_FAILED = new Error('FAILED')

export interface Input extends Omit<AuthenticationResponseJSON, 'rawId'> {
  authority: string
  origin: string
}

export type Output = Signed | Error
