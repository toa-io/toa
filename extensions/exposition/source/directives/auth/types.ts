import { type Component } from '@toa.io/core'
import type { Maybe } from '@toa.io/core/types'
import { type Parameter } from '../../RTD/index.ts'
import type { Introspection } from '../../Introspection.ts'
import type * as http from '../../HTTP/index.ts'
import type * as io from '../../io.ts'

export interface Directive {
  priority?: number

  authorize: (
    identity: Identity | null,
    context: Context,
    parameters: Parameter[]
  ) => boolean | Promise<boolean>

  /**
   * Whether this admits the identity where that can be told without a request — which is
   * what describing a method is. `undefined` says it cannot be told: a directive reading a
   * route variable's value or the body has neither here, and one that is not implemented
   * says the same by its absence. Nothing here may have an effect on the request.
   */
  admits?: (
    identity: Identity | null,
    context: Context
  ) => boolean | undefined | Promise<boolean | undefined>

  /**
   * What this directive makes of what the method says about itself, which is the reverse of
   * what it does to a request: a property it fills from the identity is taken out of the
   * input, because it is not the caller's to send — and a description that offers one invites
   * a caller to name an identity that is not theirs. Nothing here may have an effect on the
   * request.
   */
  describe?: (introspection: Introspection) => Introspection

  reply?: (context: Context) => http.OutgoingMessage | null

  settle?: (context: Context, response: http.OutgoingMessage) => Promise<void>
}

export interface Identity {
  readonly id: string
  roles?: string[]
  /**
   * What a token narrowed to scopes acts by, in place of the roles, which it carries empty.
   * `id` does not admit it.
   */
  scopes?: string[]
  permissions?: Record<string, string[]>
  /**
   * Resource URIs this credential may be presented at. Absent on a session token.
   * Checked against the outer request, not a procedure a request forks.
   */
  aud?: string[]
  scheme: string | null // null for transient identities

  /** The component that verified the credentials; none for a transient identity. */
  provider?: Remote
  refresh: boolean

  /**
   * The claims of the provider's token the identity was resolved from, for the request that
   * presents it: an `id_token`, or the token a code was exchanged for. A code is exchanged once,
   * so these are the only claims of it there are. The gateway's own token carries none.
   */
  claims?: Record<string, unknown>
}

export interface Extension {
  identity: Identity | null

  /** the error code the presented credentials were rejected with, when they were */
  rejection?: string

  /** whether the identity was checked against the bans while being resolved */
  vetted?: boolean

  /** whether the identity was created by resolving the presented credentials */
  created?: boolean
}

export interface Ban {
  banned: boolean
}

export type Context = io.Input & Extension
export type AuthenticationResult = Maybe<{
  identity: Identity
  refresh: boolean
  /** the identity is new: the provider creates one for credentials nobody has */
  created?: boolean
}>

export type Scheme = 'basic' | 'token' | 'bearer' | 'code' | 'otp'
export type Remote = 'basic' | 'federation' | 'tokens' | 'roles' | 'bans' | 'otp'
export type Discovery = Record<Remote, Promise<Component>>
export type Components = Partial<Record<Remote, Component>>

export type Create = (name: string, value: any, ...args: any[]) => Directive
