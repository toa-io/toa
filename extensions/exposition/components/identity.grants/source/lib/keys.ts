import type { Entity } from '../../types/index.d.ts'

/**
 * The keys of every token a grant gave. A grant recorded before `kids` has its one key in `kid`.
 */
export function keys(grant: Pick<Entity, 'kid' | 'kids'>): string[] {
  const kids = grant.kids ?? []

  return grant.kid === undefined || kids.includes(grant.kid) ? kids : [grant.kid, ...kids]
}

/** How many tokens of one grant are kept revocable; a connection past that ends the oldest. */
export const KEYS = 32
