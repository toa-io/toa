Feature: Identity assertion

  Scenario: Assert Identity
    Given the `identity.basic` database contains:
      | _id                              | authority | username  | password                                                     | VERSION |
      | efe3a65ebbee47ed95a73edd911ea328 | nex       | developer | $2b$10$ZRSKkgZoGnrcTNA5w5eCcu3pxDzdTduhteVYXcp56AaNcilNkwJ.O | 1       |
    And the `echo` is running with the following manifest:
      """yaml
      exposition:
        /:
          GET:
            auth:assert: true
            anyone: true
            io:output: true
            endpoint: ping
      """

    # existent identity
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      """
    Then the following reply is sent:
      """
      200 OK
      authorization: Token ${{ developer.token }}
      """

    # new identity
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic dXNlcjpwYSQkdzByZCE=
      """
    Then the following reply is sent:
      """
      201 Created
      authorization: Token ${{ user.token }}
      """

    # wrong password for the credentials just created
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic dXNlcjpwYXNz
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      401 Unauthorized
      """

  Scenario: Assert Identity with a provider's token
    Given the `identity.federation` database is empty
    And local IDP is running
    And the `identity.federation` configuration:
      """yaml
      trust:
        - iss: http://localhost:31005
          aud: test
      """
    And the `echo` is running with the following manifest:
      """yaml
      exposition:
        /:
          GET:
            auth:assert: true
            anyone: true
            io:output: true
            endpoint: ping
      """
    And the IDP token for User is issued

    # new identity
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      host: nex.toa.io
      authorization: Bearer ${{ User.id_token }}
      """
    Then the following reply is sent:
      """
      201 Created
      authorization: Token ${{ User.token }}
      """

    # existent identity
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      host: nex.toa.io
      authorization: Bearer ${{ User.id_token }}
      """
    Then the following reply is sent:
      """
      200 OK
      """
