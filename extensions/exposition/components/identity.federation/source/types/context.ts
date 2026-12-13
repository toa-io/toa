import type { JWTPayload } from 'jose'
import type { Call, Observation, Query, Transition } from '@toa.io/core/types'
import type { Logs } from '@toa.io/extensions.telemetry'
import type { Entity } from './entity.ts'
import type { Configuration } from './configuration.ts'
import type { Profile } from './profile.ts'

export interface Context {
  fetch: Fetch
  local: {
    observe: Observation<Entity>
    enumerate: Observation<Entity[], never, Entity>
    terminate: Transition<void, void, Entity>
    link: Call<Entity, LinkInput>
    ensure: Call<Entity, EnsureInput>
    decode: Call<JWTPayload, string>
  }
  remote: {
    identity: {
      tokens: {
        revoke: Call<void, IdentityTokensRevokeInput>
      }
      roles: {
        principal: Call<void, { id: string }>
      }
    }
  }
  logs: Logs
  configuration: Configuration
}

export type Fetch = (
  input: string | URL | Request,
  init?: RequestInit
) => Promise<Response>

export interface LinkInput extends EnsureInput {
  readonly authority: string
  readonly iss: string
  readonly sub: string
  readonly identity: string
}

export interface EnsureInput {
  readonly claims?: Profile
}

interface IdentityTokensRevokeInput {
  query: Query
}
