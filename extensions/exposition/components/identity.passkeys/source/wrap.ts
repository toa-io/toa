import { quote } from '@toa.io/generic'
import type { Context } from './types/index.ts'

export async function effect(
  { authority, identity, id, wrapped }: Input,
  context: Context
): Promise<void | null> {
  return await context.local.store({
    query: {
      criteria: `authority==${quote(authority)};identity==${quote(identity)};id==${quote(id)}`
    },
    input: { wrapped }
  })
}

interface Input {
  authority: string
  identity: string
  id: string
  wrapped: string
}
