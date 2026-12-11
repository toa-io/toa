@security
Feature: Keys wrapped for passkeys

  Background:
    # developer:secret
    Given the `identity.basic` database contains:
      | _id                              | authority | username  | password                                                     |
      | efe3a65ebbee47ed95a73edd911ea328 | nex       | developer | $2b$10$ZRSKkgZoGnrcTNA5w5eCcu3pxDzdTduhteVYXcp56AaNcilNkwJ.O |
    And the `identity.passkeys` database contains:
      | _id                              | authority | identity                         | kid     | aid                                  | synced | key                                                                                                         | counter | VERSION | CREATED |
      | ace3a65ebbee47ed95a73edd911ea328 | nex       | efe3a65ebbee47ed95a73edd911ea328 | key-one | adce0002-35bc-c60a-648b-0b25f1f05503 | true   | pQECAyYgASFYIJ4YUd4o7eSZsiwnPDWj8l2SW5sSxlGxrnwlKxENqMmMIlgg2arDikxNqw7jzy-MFRIVlSsceksVOr6bGhCKCaL4Jc8 | 0       | 1       | 2000    |

  Scenario: Signing in answers the key wrapped for the passkey
    When the following request is received:
      """
      PUT /identity/passkeys/efe3a65ebbee47ed95a73edd911ea328/ace3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      content-type: application/yaml

      wrapped: 3q2-7wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
      """
    Then the following reply is sent:
      """
      204 No Content
      """
    When the following request is received:
      """
      POST /identity/passkeys/challenges/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: application/yaml

      type: request
      """
    Then the following reply is sent:
      """
      201 Created

      challenge: ${{ challenge }}
      """
    Given the authenticator answers the challenge challenge from https://nex.toa.io as assertion
    When the following request is received:
      """
      POST /identity/passkeys/ HTTP/1.1
      host: nex.toa.io
      origin: https://nex.toa.io
      accept: application/yaml
      content-type: application/yaml

      id: key-one
      type: public-key
      response:
        authenticatorData: ${{ assertion.authenticatorData }}
        clientDataJSON: ${{ assertion.clientDataJSON }}
        signature: ${{ assertion.signature }}
      clientExtensionResults:
        prf: {}
      """
    Then the following reply is sent:
      """
      201 Created
      authorization: Token ${{ token }}

      identity: efe3a65ebbee47ed95a73edd911ea328
      wrapped: 3q2-7wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
      """

  Scenario: Finding the passkey that signed among those of the identity
    # an assertion names its credential by `kid`: the list tells which passkey to store a key for
    When the following request is received:
      """
      GET /identity/passkeys/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      - kid: key-one
        aid: adce0002-35bc-c60a-648b-0b25f1f05503
        synced: true
        CREATED: 2000
        UPDATED: 2000
        id: ace3a65ebbee47ed95a73edd911ea328
      """
    And the reply does not contain:
      """
      wrapped:
      """

  Scenario: Telling which passkeys have a wrapped key
    When the following request is received:
      """
      PUT /identity/passkeys/efe3a65ebbee47ed95a73edd911ea328/ace3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      content-type: application/yaml

      wrapped: 3q2-7w
      """
    Then the following reply is sent:
      """
      204 No Content
      """
    When the following request is received:
      """
      GET /identity/passkeys/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      - kid: key-one
        wrapped: 3q2-7w
        id: ace3a65ebbee47ed95a73edd911ea328
      """

  Scenario: Replacing a wrapped key
    When the following request is received:
      """
      PUT /identity/passkeys/efe3a65ebbee47ed95a73edd911ea328/ace3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      content-type: application/yaml

      wrapped: first
      """
    Then the following reply is sent:
      """
      204 No Content
      """
    When the following request is received:
      """
      PUT /identity/passkeys/efe3a65ebbee47ed95a73edd911ea328/ace3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      content-type: application/yaml

      wrapped: second
      """
    Then the following reply is sent:
      """
      204 No Content
      """
    When the following request is received:
      """
      POST /identity/passkeys/challenges/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: application/yaml

      type: request
      """
    Then the following reply is sent:
      """
      201 Created

      challenge: ${{ challenge }}
      """
    Given the authenticator answers the challenge challenge from https://nex.toa.io as assertion
    When the following request is received:
      """
      POST /identity/passkeys/ HTTP/1.1
      host: nex.toa.io
      origin: https://nex.toa.io
      accept: application/yaml
      content-type: application/yaml

      id: key-one
      type: public-key
      response:
        authenticatorData: ${{ assertion.authenticatorData }}
        clientDataJSON: ${{ assertion.clientDataJSON }}
        signature: ${{ assertion.signature }}
      clientExtensionResults: {}
      """
    Then the following reply is sent:
      """
      201 Created

      identity: efe3a65ebbee47ed95a73edd911ea328
      wrapped: second
      """

  Scenario: Storing a wrapped key for a passkey of another identity
    Given transient identity
    When the following request is received:
      """
      PUT /identity/passkeys/efe3a65ebbee47ed95a73edd911ea328/ace3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Token ${{ identity.token }}
      content-type: application/yaml

      wrapped: 3q2-7w
      """
    Then the following reply is sent:
      """
      403 Forbidden
      """

  Scenario Outline: Refusing a wrapped key that is <what>
    When the following request is received:
      """
      PUT /identity/passkeys/efe3a65ebbee47ed95a73edd911ea328/ace3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      content-type: application/yaml

      wrapped: <wrapped>
      """
    Then the following reply is sent:
      """
      400 Bad Request
      """

    Examples:
      | what           | wrapped                  |
      | not base64url  | 3q2+7w==                 |
      | empty          | ''                       |
      | too long       | #{{ repeat 1025 }}       |

  Scenario: Refusing the output of PRF on signing in
    When the following request is received:
      """
      POST /identity/passkeys/challenges/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: application/yaml

      type: request
      """
    Then the following reply is sent:
      """
      201 Created

      challenge: ${{ challenge }}
      """
    Given the authenticator answers the challenge challenge from https://nex.toa.io as assertion
    When the following request is received:
      """
      POST /identity/passkeys/ HTTP/1.1
      host: nex.toa.io
      origin: https://nex.toa.io
      accept: application/yaml
      content-type: application/yaml

      id: key-one
      type: public-key
      response:
        authenticatorData: ${{ assertion.authenticatorData }}
        clientDataJSON: ${{ assertion.clientDataJSON }}
        signature: ${{ assertion.signature }}
      clientExtensionResults:
        prf:
          results:
            first: c2VjcmV0
      """
    Then the following reply is sent:
      """
      400 Bad Request
      """

  Scenario: Refusing the output of PRF on registration
    When the following request is received:
      """
      POST /identity/passkeys/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      origin: https://nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      accept: application/yaml
      content-type: application/yaml

      id: key-two
      type: public-key
      label: Laptop
      response:
        attestationObject: o2NmbXRkbm9uZQ
        clientDataJSON: e30
        authenticatorData: AAAA
        transports: [internal]
        publicKeyAlgorithm: -7
        publicKey: AAAA
      clientExtensionResults:
        prf:
          enabled: true
          results:
            first: c2VjcmV0
      """
    Then the following reply is sent:
      """
      400 Bad Request
      """
