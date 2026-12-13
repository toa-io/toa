import type { JWTPayload } from 'jose'
import type { Profile } from '../types/index.ts'

/** What a provider says of a person that the `linked` event tells. */
export function profile(claims: JWTPayload): Profile {
  const profile: Profile = {}

  for (const name of CLAIMS) {
    const value = claims[name]

    if (typeof value === 'string' && value !== '') profile[name] = value
  }

  return profile
}

const CLAIMS = ['name', 'picture'] as const
