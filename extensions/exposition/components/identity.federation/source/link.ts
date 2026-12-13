import type { Entity, LinkInput } from './types/index.ts'

/** `claims` are not the record's: they are here for the `linked` event, which reads the input. */
export function transition({ claims, ...record }: LinkInput, entry: Entity): Entity {
  return Object.assign(entry, record)
}
