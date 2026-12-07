import { KEYS, keys } from './lib/index.ts'
import type { Operation } from '@toa.io/bridges.node'
import type { Context, RecordInput, State } from './lib/index.ts'

/**
 * A token given under a grant: the grant is in force again, allows what the latest consent
 * allowed, and keeps the key of every token it gave so that taking it back stops them all. Past
 * `KEYS` tokens the oldest is ended, as a grant could not take it back.
 */
export class Transition implements Operation {
  private keys!: Context['remote']['identity']['keys']

  public mount(context: Context): void {
    this.keys = context.remote.identity.keys
  }

  public async execute(input: RecordInput, entry: State): Promise<void> {
    const kids = [...keys(entry).filter((kid) => kid !== input.kid), input.kid]
    const ended = kids.splice(0, Math.max(0, kids.length - KEYS))

    for (const kid of ended) await this.keys.disable({ query: { id: kid } })

    entry.authority = input.authority
    entry.identity = input.identity
    entry.client = input.client
    entry.scope = input.scope
    entry.resource = input.resource
    entry.kid = input.kid
    entry.kids = kids
    entry.revokedAt = null
  }
}
