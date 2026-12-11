# Web Authentication

- [Standard](https://www.w3.org/TR/webauthn-2/)
- [Features](../features/passkeys.feature)
- [Credential management](credentials.md#passkeys)

## Origin

The relying party is the client. The origin a passkey is registered under, and the RP ID derived
from it, come from the request, so a passkey belongs to the origin of the client that registered
it, and a client on another origin does not see it.

## Wrapped keys

A client that encrypts data with a key of its own can store that key wrapped for each passkey,
for example with the output of the [PRF extension](https://w3c.github.io/webauthn/#prf-extension).
The server stores the wrapped key as it is given and does not read it.

```http
PUT /identity/passkeys/:identity/:credential/ HTTP/1.1
authorization: Token ...
content-type: application/yaml

wrapped: 3q2-7wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
```

`wrapped` is base64url, at most 1024 characters, and replaces the one stored for that passkey.
The reply is `204 No Content`. Deleting the passkey deletes its wrapped key.

Signing in with a passkey answers its wrapped key beside the identity:

```yaml
identity: fc8e66ddd51d45eea89602c9dd38a542
wrapped: 3q2-7wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
```

A passkey that has none answers `identity` alone.

The list of passkeys gives `wrapped` of each one that has it, so a client can tell which passkeys
hold the key, for example before it deletes one:

```http
GET /identity/passkeys/:identity/ HTTP/1.1
authorization: Token ...
accept: application/yaml
```

```yaml
- id: 54ed430804324e81b39756ea4708b546
  kid: KEbWNCc7NgaYnUyrNeFn
  aid: adce0002-35bc-c60a-648b-0b25f1f05503
  synced: true
  label: Personal iPhone
  wrapped: 3q2-7wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
  CREATED: 1754899200000
  UPDATED: 1754899200000
- id: 0f3c5e0a7d4b4c0e8a3f0d5b6c7e8f90
  kid: q83vEjRWeJCrze8SNFZ4
  aid: adce0002-35bc-c60a-648b-0b25f1f05503
  synced: true
  label: Work laptop
  CREATED: 1754899300000
  UPDATED: 1754899300000
```

A passkey without a wrapped key is listed without `wrapped`.

An assertion names its passkey by the credential id, which the list of passkeys gives as `kid`
beside the `id` the key is stored by. So a key is stored for a passkey that already exists by
signing in with it, with PRF evaluated, and storing the key wrapped with the output for the passkey
whose `kid` is the `id` of the assertion.

The server stores no salt: PRF is evaluated with a salt of the client's, the same for every
passkey. Anything else the client needs to unwrap the key, such as a version or an IV, goes inside
`wrapped`.

### The output of PRF

The output of PRF is the secret the key is wrapped with. A registration or an assertion whose
`clientExtensionResults.prf` carries `results` is refused with `400 Bad Request`. Remove it before
the response is sent:

```javascript
const response = credential.toJSON()

delete response.clientExtensionResults.prf
```

`prf: { enabled: true }` is accepted.
