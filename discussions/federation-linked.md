# A provider linked to an identity is announced

## Design concept

A person signs in with Google for the first time, or adds Google to the account they have. The
application wants their name and picture for the account. The gateway reads the provider's token, and
an authorization code is exchanged once, so nothing after the gateway can read it again.
`identity.federation` announces the link with what the provider says of the person, and whichever
component keeps the profile receives it.

### Guarantees

1. `identity.federation.linked` is published once a provider's account is linked to an identity: at
   the first sign-in, at [inception](../extensions/exposition/documentation/identity.md), or when
   it is added to an existing identity.
2. Linking again what was removed publishes it again.
3. Signing in with what is linked publishes nothing.
4. The payload is `id`, `authority`, `iss`, `identity` and `claims`. `claims` hold `name` and
   `picture`, each where the token has it as a string that is not empty. No other claim is told.
5. Nothing of the claims is kept with the credential.

**What is not promised**

6. Order or a single delivery: it is an event as any other.
7. That the name or the picture is there: Apple gives neither in its token.
8. That a later change at the provider is told.

### What a component author does differently

```yaml
# components/accounts/manifest.toa.yaml
receivers:
  identity.federation.linked: greet
```

## Decisions

1. **An event, not a reply.** `create` could answer the claims, and the application would serve a
   route of its own to link a provider. The first sign-in has no such route.
2. **`linked`, not `created`.** `created` is inherited, and is published for a new record alone.
   Linking a removed provider again revives its record.
3. **Two claims, not all.** An event is kept in the outbox and crosses the broker. The email and
   the subject are personal data that a profile does not need.

## Compatibility

Additive. The replies of `/identity/federation/` are unchanged.
