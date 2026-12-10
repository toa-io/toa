Feature: Web Authentication

  Scenario: Create a challenge to add a new passkey to existing identity
    Given the `identity.passkeys` configuration:
      """yaml
      name: Nex
      """
    And transient identity
    When the following request is received:
      """
      POST /identity/passkeys/challenges/${{ identity.id }}/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: application/yaml

      type: creation
      """
    Then the following reply is sent:
      """
      201 Created

      challenge: ${{ challenge }}
      timeout: 60000
      identity: ${{ identity.id }}
      pubKeyCredParams:
        - type: public-key
          alg: -7
        - type: public-key
          alg: -257
      authenticatorSelection:
        residentKey: required
        requireResidentKey: true
      """

  Scenario: Create a challenge to create a passkey to new identity
    Given the `identity.passkeys` configuration:
      """yaml
      name: Nex
      """
    And transient identity
    When the following request is received:
      """
      POST /identity/passkeys/challenges/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: application/yaml

      type: creation
      """
    Then the following reply is sent:
      """
      201 Created
      authorization: Token ${{ token }}

      challenge: ${{ challenge }}
      timeout: 60000
      identity: ${{ identity }}
      pubKeyCredParams:
        - type: public-key
          alg: -7
        - type: public-key
          alg: -257
      authenticatorSelection:
        residentKey: required
        requireResidentKey: true
      """

  Scenario: Authenticating with a passkey
    Given the `identity.passkeys` database contains:
      | _id                              | authority | identity                         | kid     | aid                                  | synced | key                                                                                                         | counter | VERSION | CREATED |
      | ace3a65ebbee47ed95a73edd911ea328 | nex       | efe3a65ebbee47ed95a73edd911ea328 | key-one | adce0002-35bc-c60a-648b-0b25f1f05503 | true   | pQECAyYgASFYIJ4YUd4o7eSZsiwnPDWj8l2SW5sSxlGxrnwlKxENqMmMIlgg2arDikxNqw7jzy-MFRIVlSsceksVOr6bGhCKCaL4Jc8 | 0       | 1       | 2000    |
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
      authorization: Token ${{ token }}

      identity: efe3a65ebbee47ed95a73edd911ea328
      """

  Scenario: Refusing an assertion presented again
    Given the `identity.passkeys` database contains:
      | _id                              | authority | identity                         | kid     | aid                                  | synced | key                                                                                                         | counter | VERSION | CREATED |
      | ace3a65ebbee47ed95a73edd911ea328 | nex       | efe3a65ebbee47ed95a73edd911ea328 | key-one | adce0002-35bc-c60a-648b-0b25f1f05503 | true   | pQECAyYgASFYIJ4YUd4o7eSZsiwnPDWj8l2SW5sSxlGxrnwlKxENqMmMIlgg2arDikxNqw7jzy-MFRIVlSsceksVOr6bGhCKCaL4Jc8 | 0       | 1       | 2000    |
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
      """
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
      422 Unprocessable Entity

      code: FAILED
      """
