# A linked provider tells the person's verified email

## Design concept

A person signs up with Google or Apple and never types an address. The application wants one to
write to, and to sign them in by a code if the provider is ever gone. The provider has checked the
address already; `identity.federation.linked` tells it beside the name and the picture.

### Guarantees

1. `claims` of `identity.federation.linked` hold `email` where the token has it as a string that is
   not empty, and says it is verified: `email_verified` is `true`, or the string `"true"`, as Apple
   writes it.
2. An address the provider does not say is verified is not told.
3. `name` and `picture` are told as before _(today)_.
4. Nothing of the claims is kept with the credential _(today)_.

**What is not promised**

5. That the address is there. Request the `email` scope. Apple returns the `user` object only on
   first authorization, but later identity tokens can still carry `email`. An ordinary sign-in with
   an already-linked provider does not publish another linked event.
6. That the address reaches the person through the provider alone: Apple's relay addresses take
   mail from the senders the application registered with Apple.
7. That a later change of the address at the provider is told.

### What a component author does differently

```javascript
// components/accounts/receivers/identity.federation.linked.js
export function request({ identity, claims }) {
  return { query: { id: identity }, input: { email: claims.email } }
}
```

## The changes, by area

1. `identity.federation`: `email` among the claims `profile` picks, where it is verified; in the
   `claims` schema of `link` and `ensure`.
2. Documentation: [components](../extensions/exposition/documentation/components.md#linked-providers).
3. `identity.federation.create` answers the same `claims` with the link: a component that links a
   provider on behalf of an account needs the address in that request, not in an event after it.
   The route of the gateway keeps them out of its reply.

## Decisions

1. **The email, against [the first design](federation-linked.md#decisions).** That design kept the
   email out as personal data a profile does not need. An account signed up by a provider alone has
   no other address, and the application has nothing to write to. The event is consumed inside the
   application that asked the provider for it.
2. **Verified only.** An unverified address may be anyone's, and a receiver that took it as the
   person's would let them claim it. Leaving it out is safer than telling the flag beside it.
3. **`email`, not `email_verified`.** What is told is verified; the flag would say nothing.

## Verification

- A token with a verified email tells it.
- A token whose email is not verified tells no email.
- `create` answers the claims with a new, a revived and the identity's existing link
  (`create.test.ts`).

## Compatibility

Additive. A receiver that reads `name` and `picture` is unchanged; one that lists the claims sees
`email` among them.
