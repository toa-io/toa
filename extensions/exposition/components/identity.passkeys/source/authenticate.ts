import { quote } from '@toa.io/generic'
import type { Context } from './types/index.ts'
import type { Signed } from './use.ts'
import type { AuthenticationResponseJSON } from '@simplewebauthn/server'
import type { Operation } from '@toa.io/bridges.node'

export class Effect implements Operation {
  private use!: Context['local']['use']
  private logs!: Context['logs']

  public mount(context: Context): void {
    this.use = context.local.use
    this.logs = context.logs
  }

  public async execute(input: Input): Promise<Output> {
    const { authority, ...response } = input

    const signed = await this.use({
      query: {
        criteria: `authority==${quote(authority)};kid==${quote(response.id)}`
      },
      input: response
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
}

const ERR_MISS = new Error('MISS')

export interface Input extends Omit<AuthenticationResponseJSON, 'rawId'> {
  authority: string
  origin: string
}

export type Output = Signed | Error
