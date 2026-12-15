import { quote } from '@toa.io/generic'
import { profile, resolve } from './lib/index.ts'
import type { Context, Entity, Profile, Scheme } from './types/index.ts'

/**
 * Links the provider's account the credentials resolve to to the Identity, and answers the link
 * with what the provider says of the person — the profile the `linked` event tells — for a caller
 * that links on behalf of an account to read in the same request.
 */
export async function effect(input: Input, context: Context): Promise<Output | Error> {
  const claims = await resolve(input.scheme, input.credentials, context)

  if (claims instanceof Error) return claims

  const { iss, sub } = claims

  const existent = await context.local.observe({
    query: {
      criteria: `authority==${quote(input.authority)};iss==${quote(iss)};sub==${quote(sub)}`,
      deleted: true
    }
  })

  const told = profile(claims)

  const link = {
    authority: input.authority,
    iss,
    sub,
    identity: input.id,
    claims: told
  }

  if (existent === null) return answer(await context.local.link({ input: link }), told)

  if (existent.DELETED === undefined || existent.DELETED === null)
    return existent.identity === input.id ? answer(existent, told) : ERR_EXISTS

  // a deleted record still occupies the unique index, so the transition revives it
  return answer(
    await context.local.link({
      input: link,
      query: { id: existent.id, deleted: true }
    }),
    told
  )
}

function answer(record: unknown, claims: Profile): Output | Error {
  if (record instanceof Error) return record

  return { ...(record as Entity), claims }
}

export interface Input {
  authority: string
  scheme: Scheme
  credentials: string
  id: string
}

export interface Output extends Entity {
  claims: Profile
}

const ERR_EXISTS = new Error('EXISTS')
