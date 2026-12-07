// Written by `toa types`. Every run rewrites it.
// What a manifest does not state belongs in a file of your own.

import type { CodedError, Query } from '@toa.io/core/types'
import type { Secret } from '@toa.io/extensions.configuration'
import type { FetchInit } from '@toa.io/extensions.fetch'
import type { Logs, Metrics, Span } from '@toa.io/extensions.telemetry'
import type { Readable } from 'node:stream'

export interface Entity {
  revokedAt?: number
  id: string
  VERSION: number
  CREATED: number
  UPDATED: number
  DELETED: number | null
  REGION: number
}

export type State = Entity & { DISCARD: boolean, TRAILERS: Record<string, unknown> }

export type EncryptInput = {
  lifetime?: number
  scopes?: string[]
  permissions?: Record<string, string[]>
  /** Resource URIs this token may be presented at (RFC 8707) */
  audience?: string[]
  key?: {
    id: string
    key: string
  }
  authority: string
  identity: {
    id: string
    roles: string[]
    /** What a token narrowed to scopes acts by, in place of the roles */
    scopes?: string[]
    [key: string]: unknown
  }
}

export type EncryptOutput = string

export type DecryptInput = string

export type DecryptOutput = {
  /** The authority the token names as its issuer */
  iss: string
  identity: {
    id: string
    roles: string[]
    /** What a token narrowed to scopes acts by, in place of the roles */
    scopes?: string[]
    [key: string]: unknown
  }
  iat: string
  exp?: string
  /** Resource URIs this token may be presented at */
  aud?: string | unknown[]
  custom: boolean
  refresh: boolean
}

export type AuthenticateInput = {
  authority: string
  credentials: string
  /** Refresh a token whatever its age, and refuse one that cannot be */
  force?: boolean
}

export type AuthenticateOutput = {
  identity: {
    id: string
    roles: string[]
    /** What a token narrowed to scopes acts by, in place of the roles */
    scopes?: string[]
    [key: string]: unknown
  }
  refresh: boolean
}

export type IssueInput = {
  authority: string
  identity: string
  lifetime?: number
  scopes?: string[]
  permissions?: Record<string, string[]>
  /** Resource URIs this token may be presented at (RFC 8707) */
  audience?: string[]
  label: string
}

export type IssueOutput = {
  kid: string
  exp?: number
  token: string
}

export type RevokeOutput = null

export interface Component {
  encrypt: (request: { input: EncryptInput, entity?: Partial<Entity>, task?: boolean }) => Promise<EncryptOutput>
  decrypt: (request: { input: DecryptInput, task?: boolean }) => Promise<DecryptOutput | CodedError<"INVALID_TOKEN" | "INVALID_KEY" | "FORGED_KEY" | "REVOKED_KEY">>
  authenticate: (request: { input: AuthenticateInput, task?: boolean }) => Promise<AuthenticateOutput | CodedError<"UNRECOGNIZED" | "AUTHORITY_MISMATCH" | "TOKEN_REVOKED" | "UNREFRESHABLE" | "INVALID_TOKEN" | "INVALID_KEY" | "FORGED_KEY" | "REVOKED_KEY">>
  issue: (request: { input: IssueInput, entity?: Partial<Entity>, task?: boolean }) => Promise<IssueOutput | CodedError<"INACCESSIBLE_SCOPE">>
  revoke: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<RevokeOutput>
  assign: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<Entity>
  ensure: (request: { input?: null, query?: Query<Entity>, entity?: Partial<Entity>, task?: boolean }) => Promise<Entity>
  enumerate: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<Entity[]>
  observe: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<Entity | null>
  stream: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<Readable>
  terminate: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<Entity>
}

export interface Configuration {
  keys: Array<{
    id: string
    key: Secret
    format?: "jwe" | "paseto"
  }>
  /** Token expiration time in seconds (default 30 days) */
  lifetime: number
  /** Token refresh time in seconds (default 10 minutes) */
  refresh: number
  /** Custom token keys LRU cache configuration */
  cache: {
    max: number
    ttl: number
  }
}
