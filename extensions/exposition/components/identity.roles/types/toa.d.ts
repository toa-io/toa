// Written by `toa types`. Every run rewrites it.
// What a manifest does not state belongs in a file of your own.

import type { CodedError, Query } from '@toa.io/core/types'
import type { Readable } from 'node:stream'

export interface Entity {
  grantor?: string
  identity: string
  role: string
  id: string
  VERSION: number
  CREATED: number
  UPDATED: number
  DELETED: number | null
  REGION: number
}

export type State = Entity & { DISCARD: boolean, TRAILERS: Record<string, unknown> }

export type GrantInput = {
  grantor?: {
    id?: string
    roles?: string[]
  }
  identity: string
  role: string
}

export type CoversInput = {
  identity: string
  scopes: string[]
}

export type CoversOutput = boolean

export type ListOutput = string[]

export type PrincipalInput = {
  id?: string
}

export interface Component {
  grant: (request: { input: GrantInput, task?: boolean }) => Promise<{} | null | undefined | CodedError<"INACCESSIBLE_SCOPE">>
  covers: (request: { input: CoversInput, task?: boolean }) => Promise<CoversOutput>
  list: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<ListOutput>
  principal: (request: { input: PrincipalInput, entity?: Partial<Entity>, task?: boolean }) => Promise<unknown>
  assign: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<Entity>
  ensure: (request: { input?: null, query?: Query<Entity>, entity?: Partial<Entity>, task?: boolean }) => Promise<Entity>
  enumerate: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<Entity[]>
  observe: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<Entity | null>
  stream: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<Readable>
  terminate: (request: { input?: null, query?: Query<Entity>, task?: boolean }) => Promise<Entity>
}
