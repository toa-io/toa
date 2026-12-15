# `map:claims` reads the claims of an exchanged code

## Design concept

A web client signs in with Google by an authorization code: the gateway exchanges it as the
request is authenticated. The route the request is for wants the person's name and address in
its reply, as it does for an `id_token`. A code is exchanged once and there is nothing left to
decode, so `map:claims` reads the claims of the token it was exchanged for.

### Guarantees

1. `map:claims` maps the claims of the provider's token the request is authenticated with: an
   `id_token` of `Bearer` _(today)_, or the token a `Code` is exchanged for.
2. A request authenticated otherwise — `Token`, `Basic` — maps nothing _(today)_.

**What is not promised**

3. Claims the provider puts in no token, such as the name Apple gives the page alone.

### What a component author does differently

```yaml
/federation:
  POST:
    auth:assert: true
    auth:delegate: identity
    map:claims:
      name: name
      email: email
```

## Decisions

1. **The claims of the request's identity, not a second exchange.** A code is single-use. The
   provider's answer to `authenticate` already carries them (`identity.claims`, declared in the
   manifest of `identity.federation`), and the gateway keeps it on the request's identity:
   `Identity.claims` is declared, for `map:claims` and `auth:claims` alike, in place of a cast
   each of them made.
2. **The same directive.** What a route maps does not depend on how the client got its token.

## Verification

- A request authenticated by a code maps its token's claims (`map.feature`).
- A claim is mapped as the token has it: a boolean stays one.
- A request with the gateway's `Token` maps no claims.

## Compatibility

Additive: a `Code` request mapped nothing before.
