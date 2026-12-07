import { quote } from '@toa.io/generic'
import { covers } from './lib/covers.ts'
import type { Query } from '@toa.io/core/types'

/** Whether each of the scopes may be issued to a token of the identity. */
export async function computation(input: Input, context: Context): Promise<boolean> {
  const roles = await context.local.list({
    query: {
      criteria: `identity==${quote(input.identity)}`,
      limit: 1024
    }
  })

  return input.scopes.every((scope) => covers(input.identity, roles, scope))
}

interface Input {
  identity: string
  scopes: string[]
}

interface Context {
  local: {
    list: (request: { query: Query }) => Promise<string[]>
  }
}
