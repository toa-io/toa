import type { JWTPayload } from 'jose'
import type { Profile } from '../types/index.ts'

/** What a provider says of a person that the `linked` event tells. */
export function profile(claims: JWTPayload): Profile {
  const profile: Profile = {}

  for (const name of CLAIMS) {
    const value = claims[name]

    if (filled(value)) profile[name] = value
  }

  // an address the provider has not verified may be anyone's
  if (filled(claims.email) && verified(claims.email_verified))
    profile.email = claims.email

  return profile
}

function filled(value: unknown): value is string {
  return typeof value === 'string' && value !== ''
}

// Apple writes the flag as a string
function verified(value: unknown): boolean {
  return value === true || value === 'true'
}

const CLAIMS = ['name', 'picture'] as const
