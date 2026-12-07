import type { Maybe } from '@toa.io/core/types'
import type { Operation } from '@toa.io/bridges.node'
import { keys } from './lib/index.ts'
import type { Context, Entity } from './lib/index.ts'

/**
 * Taking back what was allowed. The token itself is not deleted — it is out in the world —
 * so what is revoked is the key it was issued under, which is what `identity.tokens` reads
 * it with. It stops being a token within `identity.tokens.cache.ttl`.
 */
export class Transition implements Operation {
  private keys!: Context['remote']['identity']['keys']

  public mount(context: Context): void {
    this.keys = context.remote.identity.keys
  }

  public async execute(input: Input, entry: Entity): Promise<Maybe<void>> {
    // the id is a route parameter, so a grant of another identity is asked for by anyone
    // who guesses one; the authority and the identity are what say it is theirs
    if (
      entry.VERSION === 0 ||
      entry.authority !== input.authority ||
      entry.identity !== input.identity
    )
      return ERR_NOT_FOUND

    // every token the grant gave: a client that connected twice holds two
    for (const kid of keys(entry)) await this.keys.disable({ query: { id: kid } })

    entry.revokedAt = Date.now()
  }
}

const ERR_NOT_FOUND = new Error('NOT_FOUND')

interface Input {
  authority: string
  identity: string
}
