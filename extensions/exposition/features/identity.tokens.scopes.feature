@security
Feature: Tokens narrowed to scopes

  A token issued with scopes acts by them alone. An identity's own id is a scope it may narrow a
  token to, so resources of one identity are guarded per part with a role template under it.

  Background:
    Given the `identity.basic` database contains:
      | _id                              | authority | username  | password                                                     |
      | efe3a65ebbee47ed95a73edd911ea328 | nex       | developer | $2b$10$ZRSKkgZoGnrcTNA5w5eCcu3pxDzdTduhteVYXcp56AaNcilNkwJ.O |
    And the `identity.roles` database contains:
      | _id                              | identity                         | role      |
      | 9c4702490ff84f2a9e1b1da2ab64bdd4 | efe3a65ebbee47ed95a73edd911ea328 | app:notes |
    And the `identity.keys` database is empty
    And the annotation:
      """yaml
      /:
        /folders:
          /:identity:
            /:folder:
              auth:id: identity
              auth:role: '{identity}:folders:{folder}'
              GET:
                io:output: true
                dev:stub:
                  access: granted!
        /own:
          /:identity:
            auth:id: identity
            GET:
              io:output: true
              dev:stub:
                access: granted!
        /notes:
          auth:role: app:notes
          GET:
            io:output: true
            dev:stub:
              access: granted!
      """

  Scenario: A token narrowed to one part of the identity's resources reaches that part alone
    When the following request is received:
      """
      POST /identity/tokens/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      accept: application/yaml
      content-type: application/yaml

      label: Inbox
      lifetime: 600
      scopes: [efe3a65ebbee47ed95a73edd911ea328:folders:inbox]
      """
    Then the following reply is sent:
      """
      201 Created

      token: ${{ token }}
      """
    When the following request is received:
      """
      GET /folders/efe3a65ebbee47ed95a73edd911ea328/inbox/ HTTP/1.1
      host: nex.toa.io
      authorization: Token ${{ token }}
      """
    Then the following reply is sent:
      """
      200 OK
      """
    When the following request is received:
      """
      GET /folders/efe3a65ebbee47ed95a73edd911ea328/archive/ HTTP/1.1
      host: nex.toa.io
      authorization: Token ${{ token }}
      """
    Then the following reply is sent:
      """
      403 Forbidden
      """
    # being the identity the route is about is not enough
    When the following request is received:
      """
      GET /own/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Token ${{ token }}
      """
    Then the following reply is sent:
      """
      403 Forbidden
      """
    # nor are the roles the identity holds
    When the following request is received:
      """
      GET /notes/ HTTP/1.1
      host: nex.toa.io
      authorization: Token ${{ token }}
      """
    Then the following reply is sent:
      """
      403 Forbidden
      """

  Scenario Outline: A token narrowed to every part reaches the parts made later
    When the following request is received:
      """
      POST /identity/tokens/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      accept: application/yaml
      content-type: application/yaml

      label: Folders
      lifetime: 600
      scopes: [efe3a65ebbee47ed95a73edd911ea328:folders]
      """
    Then the following reply is sent:
      """
      201 Created

      token: ${{ token }}
      """
    When the following request is received:
      """
      GET /folders/efe3a65ebbee47ed95a73edd911ea328/<folder>/ HTTP/1.1
      host: nex.toa.io
      authorization: Token ${{ token }}
      """
    Then the following reply is sent:
      """
      200 OK
      """
    When the following request is received:
      """
      GET /own/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Token ${{ token }}
      """
    Then the following reply is sent:
      """
      403 Forbidden
      """

    Examples:
      | folder  |
      | inbox   |
      | archive |

  Scenario: The identity itself reaches every part
    When the following request is received:
      """
      GET /folders/efe3a65ebbee47ed95a73edd911ea328/archive/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      """
    Then the following reply is sent:
      """
      200 OK
      """

  Scenario: A token issued without scopes acts as the identity
    When the following request is received:
      """
      POST /identity/tokens/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      accept: application/yaml
      content-type: application/yaml

      label: Everything
      lifetime: 600
      """
    Then the following reply is sent:
      """
      201 Created

      token: ${{ token }}
      """
    When the following request is received:
      """
      GET /own/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Token ${{ token }}
      """
    Then the following reply is sent:
      """
      200 OK
      """

  Scenario: A scope within another identity's id is not issued
    When the following request is received:
      """
      POST /identity/tokens/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      accept: application/yaml
      content-type: application/yaml

      label: Theirs
      lifetime: 600
      scopes: [e8e4f9c2a68d419b861403d71fabc915:folders]
      """
    Then the following reply is sent:
      """
      422 Unprocessable Entity

      code: INACCESSIBLE_SCOPE
      """

  Scenario: The identity's own id is not listed among its roles
    When the following request is received:
      """
      GET /identity/roles/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      - app:notes
      """
    And the reply does not contain:
      """
      efe3a65ebbee47ed95a73edd911ea328
      """

  Scenario: A delegate grants a role within its own id
    Given the `identity.basic` database contains:
      | _id                              | authority | username  | password                                                     |
      | 72cf9b0ab0ac4ab2b8036e4e940ddcae | nex       | moderator | $2b$10$Qq/qnyyU5wjrbDXyWok14OnqAZv/z.pLhz.UddatjI6eHU/rFof4i |
      | 4344518184ad44228baffce7a44fd0b1 | nex       | assistant | $2b$10$JoiAQUS7tzobDAFIDBWhWeEIJv933dQetyjRzSmfQGaJE5ZlJbmYy |
    And the `identity.roles` database contains:
      | _id                              | identity                         | role                             |
      | 9c4702490ff84f2a9e1b1da2ab64bdd4 | 72cf9b0ab0ac4ab2b8036e4e940ddcae | system:identity:roles:delegation |
    When the following request is received:
      """
      POST /identity/roles/4344518184ad44228baffce7a44fd0b1/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: application/yaml
      authorization: Basic bW9kZXJhdG9yOnNlY3JldA==

      role: 72cf9b0ab0ac4ab2b8036e4e940ddcae:folders:inbox
      """
    Then the following reply is sent:
      """
      201 Created
      """
    When the following request is received:
      """
      GET /folders/72cf9b0ab0ac4ab2b8036e4e940ddcae/inbox/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic YXNzaXN0YW50OnBhc3M=
      """
    Then the following reply is sent:
      """
      200 OK
      """
    When the following request is received:
      """
      GET /folders/72cf9b0ab0ac4ab2b8036e4e940ddcae/archive/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic YXNzaXN0YW50OnBhc3M=
      """
    Then the following reply is sent:
      """
      403 Forbidden
      """
