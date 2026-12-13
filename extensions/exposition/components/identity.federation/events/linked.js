// @ts-check

/**
 * A provider's account is linked to an Identity: for the first time, or again after it was removed
 *
 * @param {Event} event
 * @returns boolean
 */
export const condition = function ({ origin, state }) {
  return !present(origin) && present(state)
}

/**
 * The claims are those the operation was given, which are a part of what the token carries: an
 * event goes through the outbox and the broker, where the rest of it has no business to be
 *
 * @param {Event} event
 */
export const payload = function ({ state, input }) {
  return {
    id: state.id,
    authority: state.authority,
    iss: state.iss,
    identity: state.identity,
    claims: input?.claims ?? {}
  }
}

/** @param {Entity | null} record */
function present(record) {
  return record !== null && (record.DELETED === undefined || record.DELETED === null)
}

/**
 * @typedef {import('../source/types/index.js').Entity} Entity
 * @typedef {import('../source/types/index.js').Profile} Profile
 * @typedef {{ origin: Entity | null, state: Entity, input?: { claims?: Profile } | null }} Event
 */
