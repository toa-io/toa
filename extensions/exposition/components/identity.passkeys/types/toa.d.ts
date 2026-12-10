// Written by `toa types`. Every run rewrites it.
// What a manifest does not state belongs in a file of your own.

import type { CodedError, Query } from '@toa.io/core/types'
import type { FetchInit } from '@toa.io/extensions.fetch'
import type { Stash } from '@toa.io/extensions.stash'
import type { Logs, Metrics, Span } from '@toa.io/extensions.telemetry'
import type { Readable } from 'node:stream'

export interface Entity {
  authority: string
  identity: string
  kid: string
  /** AAGUID */
  aid: string
  /** credentialBackedUp */
  synced: boolean
  /** Base64-encoded Uint8Array */
  key: string
  counter: number
  transports?: string[]
  label?: string
  /** A key the client wrapped for this passkey, base64url */
  wrapped?: string
  id: string
  VERSION: number
  CREATED: number
  UPDATED: number
  DELETED: number | null
  REGION: number
}

export type State = Entity & { DISCARD: boolean, TRAILERS: Record<string, unknown> }

export type ChallengeInput = {
  type: "creation" | "request"
  authority: string
  identity?: string
}

export type CreateInput = {
  authority: string
  origin: string
  identity: string
  label: string
  id: string
  type: string
  response: {
    id?: string
    response?: {
      attestationObject: string
      clientDataJSON: string
      transports: string[]
      publicKeyAlgorithm: number
      publicKey: string
      authenticatorData: string
    }
  }
  authenticatorAttachment?: string | null
  clientExtensionResults?: {
    prf?: Record<string, unknown>
  }
}

export type UseInput = {
  origin: string
  challenge: string
  id: string
  type?: string
  response: {
    authenticatorData?: string
    clientDataJSON?: string
    signature?: string
    userHandle?: string
  }
  authenticatorAttachment?: string
  clientExtensionResults?: {
    prf?: Record<string, unknown>
  }
}

export type AuthenticateInput = {
  authority: string
  origin: string
  id: string
  type?: string
  response: {
    authenticatorData?: string
    clientDataJSON?: string
    signature?: string
    userHandle?: string
  }
  authenticatorAttachment?: string
  clientExtensionResults?: {
    prf?: Record<string, unknown>
  }
}

export type StoreInput = {
  /** A key the client wrapped for this passkey, base64url */
  wrapped: string
}

export type WrapInput = {
  authority: string
  identity: string
  id: string
  /** A key the client wrapped for this passkey, base64url */
  wrapped: string
}

export type ListInput = {
  authority: string
  identity: string
}

export type DeleteInput = {
  authority: string
  identity: string
  id: string
}

export interface Component {
  challenge: (request: { input: ChallengeInput, entity?: Partial<Entity>, task?: boolean }) => Promise<unknown>
  create: (request: { input: CreateInput, task?: boolean }) => Promise<{} | null | undefined | CodedError<"FAILED" | "INVALID">>
  use: (request: { input: UseInput, query: Query<Entity>, task?: boolean }) => Promise<{} | null | undefined | CodedError<"FAILED" | "INVALID">>
  authenticate: (request: { input: AuthenticateInput, entity?: Partial<Entity>, task?: boolean }) => Promise<{} | null | undefined | CodedError<"MISS" | "FAILED" | "INVALID">>
  store: (request: { input: StoreInput, query: Query<Entity>, task?: boolean }) => Promise<unknown>
  wrap: (request: { input: WrapInput, entity?: Partial<Entity>, task?: boolean }) => Promise<unknown>
  list: (request: { input: ListInput, task?: boolean }) => Promise<unknown>
  delete: (request: { input: DeleteInput, entity?: Partial<Entity>, task?: boolean }) => Promise<unknown>
  assign: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<Entity>
  ensure: (request: { input?: null, query?: Query<Entity>, entity?: Partial<Entity>, task?: boolean }) => Promise<Entity>
  enumerate: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<Entity[]>
  observe: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<Entity | null>
  stream: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<Readable>
  terminate: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<Entity>
}

export interface Configuration {
  algorithms?: number[]
  timeout?: number
  /** AuthenticatorSelectionCriteria.userVerification */
  verification?: "required" | "preferred" | "discouraged"
  /** AuthenticatorSelectionCriteria.residentKey */
  residence?: "required" | "preferred" | "discouraged"
}
