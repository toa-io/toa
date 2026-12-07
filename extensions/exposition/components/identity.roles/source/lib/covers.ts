/**
 * Whether the scope lies within one of the roles, or within the identity's own id: an identity
 * may narrow a token to a part of what is its own without that being granted to it as a role.
 * The id is a rule, never a stored role, so the list of roles a client reads does not change.
 */
export function covers(identity: string, roles: string[], scope: string): boolean {
  return [identity, ...roles].some(
    (role) => scope === role || scope.startsWith(role + ':')
  )
}
