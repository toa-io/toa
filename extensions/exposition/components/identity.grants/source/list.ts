import { quote } from '@toa.io/generic'
import type { Operation } from '@toa.io/bridges.node'
import type { Context, Entity } from './lib/index.ts'

/**
 * What a user has allowed and not taken back, for a screen that lets them take it back. A
 * consent the client never exchanged for a token is not listed: nothing acts for the user under
 * it, and the next exchange is what makes it a grant.
 */
export class Computation implements Operation {
  private enumerate!: Context['local']['enumerate']

  public mount(context: Context): void {
    this.enumerate = context.local.enumerate
  }

  public async execute(input: Input): Promise<Entity[]> {
    return await this.enumerate({
      query: {
        criteria: `authority==${quote(input.authority)};identity==${quote(input.identity)};kid!=null;revokedAt==null`,
        limit: LIMIT
      }
    })
  }
}

const LIMIT = 256

interface Input {
  authority: string
  identity: string
}
