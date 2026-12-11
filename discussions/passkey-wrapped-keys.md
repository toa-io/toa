# A key wrapped for each passkey

## Design concept

A client that encrypts a user's data end to end keeps the key it encrypts with wrapped by each of
the user's passkeys, through the [PRF extension](https://w3c.github.io/webauthn/#prf-extension).
`identity.passkeys` stores one wrapped copy beside each passkey, opaque to the server, and gives
it back to the client the passkey signs in. The output of PRF never reaches the server.

### Guarantees

**Storing**

1. `PUT /identity/passkeys/:identity/:id` with `wrapped` stores it on that passkey, replacing what
   was there. Only the identity the passkey belongs to may store it.
2. `wrapped` is a base64url string of at most 1024 characters. The server does not read it.
3. Deleting a passkey deletes its wrapped copy.

**Signing in**

4. `POST /identity/passkeys/` answers `wrapped` beside `identity`, for the passkey that signed
   the challenge. A passkey that has none answers `identity` alone _(today)_.

**Listing**

5. `GET /identity/passkeys/:identity` gives `wrapped` of each passkey that has one, to the identity
   the passkeys belong to, so a client can tell which passkeys hold the key. The server guards
   nothing: deleting the last one that does is the client's to refuse.

**The output of PRF**

6. A registration or an assertion whose `clientExtensionResults.prf` carries `results` is
   refused with `400`, before it is verified or anything is stored.

**What is not promised**

7. Making, wrapping or rotating the key: the client does all of it.
8. A salt for PRF. The client evaluates PRF before it knows which passkey will answer, so the salt
   is the client's constant; anything else the client needs to unwrap goes inside `wrapped`.
9. A copy of the key that no passkey wraps, for recovery.
10. Removing a wrapped copy without deleting the passkey.

### What a component author does differently

Nothing on the server. The client:

```javascript
const options = await post('/identity/passkeys/challenges/', { type: 'request' })
const salt = new TextEncoder().encode('example.com encryption key, v1')

options.extensions = { prf: { eval: { first: salt } } }

const credential = await navigator.credentials.get({ publicKey: decode(options) })
const prf = credential.getClientExtensionResults().prf?.results?.first
const response = encode(credential)

delete response.clientExtensionResults.prf // or the server refuses it

const { identity, wrapped } = await post('/identity/passkeys/', response)
const key =
  wrapped === undefined ? await enroll(credential.id, prf) : await unwrap(wrapped, prf)
```

where `enroll` wraps the existing key, or a new one, and stores it:

```http
PUT /identity/passkeys/{identity}/{passkey}/
authorization: Token ...
content-type: application/json

{ "wrapped": "..." }
```

## The changes, by area

1. **`identity.passkeys` entity.** An optional `wrapped`.
2. **`identity.passkeys.wrap`.** A transition that stores it, exposed as `PUT` on a passkey.
3. **`identity.passkeys.use`.** Answers `wrapped` with the identity, and `authenticate` passes it
   on.
4. **Input of `create`, `use` and `authenticate`.** `clientExtensionResults.prf.results` is
   refused by the schema.
5. **Documentation.** `documentation/passkeys.md` of the exposition, and the published page on
   passkeys.

## Decisions

1. **Stored on the passkey, not by the application.** A wrapped copy belongs to one credential:
   kept on its record, it is deleted with it, and it comes back in the reply that signs in.
   Stored by the application, it needs an event that a passkey is deleted and a second request
   after signing in.
2. **No salt.** Stored by the server, a salt reaches the client only after the passkey has
   answered, which is too late to evaluate PRF with it. Over a known identity the challenge could
   carry one per credential, but a discoverable login has none to name.
3. **Refused, not dropped.** A client that sends the output of PRF has a defect; dropping it in
   silence hides the defect while the secret has already crossed the network.
4. **Set after creation, not with it.** Some authenticators give the output of PRF on `get`
   only, so a client cannot always wrap a key when it registers the passkey.

## What happens today

`clientExtensionResults` is accepted as any object and ignored, so a client that posts the
response as the browser gave it sends the output of PRF to the server. An application that wraps a
key per passkey stores it in a component of its own and cannot tell that a passkey was deleted.

## Stages

1. Refusing `prf.results`.
2. `wrapped`: the entity, `wrap`, and the reply of `authenticate`.

## Verification

- An assertion whose `clientExtensionResults.prf` carries `results` is refused with `400`, and so
  is a registration.
- An assertion with `prf: { enabled: true }` alone is accepted.
- A passkey with a wrapped copy answers it on signing in; one without answers `identity` alone.
- The list of passkeys gives `wrapped` of one that has it, and omits it for one that has none.
- `PUT` stores a wrapped copy that the next sign-in answers, and refuses another identity.
- `wrapped` longer than 1024 characters, or not base64url, is refused.

## Compatibility

Nothing changes for a client that sends no output of PRF. A client that sends it is refused with
`400` where it was accepted.

## References

- [Web Authentication Level 3, PRF extension](https://w3c.github.io/webauthn/#prf-extension)
- [RFC 5869, HKDF](https://www.rfc-editor.org/rfc/rfc5869)
- [RFC 3394, AES Key Wrap](https://www.rfc-editor.org/rfc/rfc3394)
