# A token restricted to scopes acts by its scopes alone

## Design concept

A token issued with `scopes` — a custom token, or the access token of an OAuth grant — acts with
those scopes in place of the identity's roles, and with nothing else. A route it reaches is one a
scope of the token covers. Being the identity a route is about is not enough: `auth:id` admits the
identity itself, not a token it narrowed.

An identity's own id is a scope it may narrow a token to, and every scope under it. Resources of one
identity are then guarded per part with a role template:

```yaml
/notes/:identity/:folder:
  auth:id: identity # the identity itself
  auth:role: '{identity}:folders:{folder}' # a token narrowed to that folder, or to all of them
```

A token issued with `scopes: [<id>:folders:<a>]` reaches folder `a` of `<id>` and nothing else of
it. One with `scopes: [<id>:folders]` reaches every folder of `<id>`, the folders made later
included. The identity's own token reaches every folder through `auth:id`.

### Guarantees

**Issuing**

1. A scope is issued where a role of the identity covers it _(today)_, or where it lies within the
   identity's own id: `<id>` and `<id>:anything`.
2. A scope that lies within another identity's id is refused with `INACCESSIBLE_SCOPE`, as any
   scope no role covers _(today)_.
3. The roles of an identity are listed as they are granted: its own id is not one of them.

**Acting**

4. A token issued with scopes is admitted by `auth:role` where one of its scopes covers the role
   required, with the template filled from the route _(today)_.
5. It is not admitted by `auth:id`, whichever identity the route names.
6. The roles the identity holds are never read for it: what it may reach is fixed when it is issued.
7. A token issued without scopes acts as before.

**Granting**

8. A delegate grants a role within its own id as it grants one within its roles: an identity
   holding `system:identity:roles:delegation` may grant another identity `<own id>:folders:<a>`.

**Not promised**

- A token issued with scopes before this change is not one: its scopes were written as its roles,
  and it keeps acting as it did, `auth:id` included.

### What a component author does differently

Nothing, unless an application narrows tokens to parts of one identity's resources. Such an
application puts the part in the route, guards it with `auth:id` and a role template under
`{identity}`, and issues tokens, or has a consent page ask for grants, with scopes under the
identity's id.

## The changes, by area

1. **`identity.roles`.** A `covers` operation answers whether each of the scopes lies within a role
   of the identity or within its id. `grant` checks a delegate's role by the same rule. `list` does
   not change.
2. **`identity.tokens`.** `issue` asks `identity.roles.covers` whether the scopes may be issued, and
   `encrypt` no longer checks them. A token issued with scopes carries `scopes` and empty `roles`.
3. **`auth:role`.** It matches the scopes of a token together with its roles.
4. **`auth:id`.** It does not admit an identity that carries scopes.
5. **Documentation.** `access.md` (`id`, `role`, roles), `components.md` (custom tokens),
   `oauth.md` (scopes of a grant).

## Decisions

1. **The scopes are kept beside empty roles, not written as the roles.** A token whose roles are
   its scopes cannot be told from one that was never narrowed, so `auth:id` could not refuse it.
   The roles are empty rather than absent, because where `roles` is absent a directive reads the
   identity's roles from storage: a forgotten case then reaches nothing, rather than everything.
2. **The identity's id is covered by a rule of `identity.roles`, not by a stored role.** A role
   granted to every identity would be stored for each and listed by `GET /identity/roles/:id/`,
   which clients already read.
3. **The rule lives in `identity.roles`**, which owns what a role covers, rather than in each
   component that asks.
4. **`auth:id` refuses a narrowed token rather than a new directive admitting only unnarrowed ones.**
   A token narrowed to scopes that `auth:id` admitted would reach every resource of its identity,
   which is what the scopes were meant to prevent.

## What happens today

`issue` reads the identity's roles, and `encrypt` refuses a scope none of them covers, then writes
the scopes as the token's `roles`. The token is then the identity with fewer roles: `auth:id`
admits it on every route of the identity, and a scope under the identity's id is refused, because
no role covers it.

## Stages

1. The discussion and the documentation.
2. Scenarios: issuing under the identity's id, a narrowed token against `auth:id` and a role
   template, the identity's own token on the same route, the list of roles.
3. `identity.roles.covers` and `grant`, `identity.tokens.issue` and `encrypt`, `auth:role`, `auth:id`.

## Verification

- `features/identity.tokens.scopes.feature`.
- `features/oauth.grants.feature`: a grant scoped under the identity's id.

## Compatibility

- **Behaviour.** A custom token issued with scopes after this change is refused by `auth:id`. One
  that relied on reaching an `auth:id` route has to be issued without scopes, or the route guarded by
  a role as well.
- **Wire.** The token carries `scopes`; nothing a client reads changes.

## References

- [RFC 6749 §3.3](https://www.rfc-editor.org/rfc/rfc6749#section-3.3): access token scope.
- [Access authorization](../extensions/exposition/documentation/access.md).
