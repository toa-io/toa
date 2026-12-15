Feature: HTTP context mapping

  Scenario Outline: Mapping `<result>` language code
    Given the `echo` is running with the following manifest:
      """yaml
      exposition:
        /:
          io:output: true
          map:languages: [en, fr]
          GET:
            map:language: name # map resolved language code to the `name` property of the operation input
            endpoint: compute
      """
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      accept-language: <accept>
      """
    Then the following reply is sent:
      """
      200 OK
      content-language: <result>
      vary: accept-language, accept
      content-type: application/yaml

      Hello <result>
      """
    Examples:
      | accept | result |
      | en     | en     |
      | en_US  | en     |
      | fr     | fr     |
      | sw     | en     |

  Scenario: Listing languages on the root
    Given the annotation:
    """
    /:
      languages: [en, fr]
    """
    And the `echo` is running with the following manifest:
      """yaml
      exposition:
        /:
          io:output: true
          GET:
            anonymous: true
            map:language: name
            endpoint: compute
      """
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      host: nex.toa.io
      accept-language: fr
      """
    Then the following reply is sent:
      """
      200 OK
      content-language: fr
      """

  Scenario: Mapping the value of an arbitrary header
    Given the `echo` is running with the following manifest:
      """yaml
      exposition:
        /:
          io:output: true
          GET:
            map:headers:
              name: foo
            endpoint: compute
      """
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      foo: bar
      """
    Then the following reply is sent:
      """
      200 OK
      vary: foo, accept
      content-type: application/yaml

      Hello bar
      """

  Scenario: A header a request does not have is not the body's to say
    A property the gateway fills from a header is the header's: a request without the header
    has none, whatever its body says.

    Given the `echo` is running with the following manifest:
      """yaml
      exposition:
        /:
          io:output: true
          POST:
            map:headers:
              name: foo
            endpoint: compute
      """
    When the following request is received:
      """
      POST /echo/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: application/yaml

      name: forged
      """
    Then the following reply is sent:
      """
      400 Bad Request
      """

  Scenario: Mapping the `host` header value
    Given the `echo` is running with the following manifest:
      """yaml
      exposition:
        /:
          io:output: true
          GET:
            map:headers:
              name: host
            endpoint: compute
      """
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      foo: bar
      """
    Then the following reply is sent:
      """
      200 OK
      vary: accept
      content-type: application/yaml

      Hello nex.toa.io
      """

  Scenario: Mapping the `origin` header value
    A reply is the same for every origin unless the application reads it, and then a cache
    has to keep a copy for each.

    Given the `echo` is running with the following manifest:
      """yaml
      exposition:
        /:
          io:output: true
          GET:
            map:headers:
              name: origin
            endpoint: compute
      """
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      host: nex.toa.io
      origin: https://hello.world
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK
      vary: origin, accept
      content-type: application/yaml

      Hello https://hello.world
      """

  Scenario: Mapping a route parameter
    Given the `echo` is running with the following manifest:
      """yaml
      exposition:
        /:friend:
          io:output: true
          GET:
            map:segments:
              name: ~friend
            endpoint: compute
      """
    When the following request is received:
      """
      GET /echo/Ken/ HTTP/1.1
      host: nex.toa.io
      accept: text/plain
      """
    Then the following reply is sent:
      """
      200 OK

      Hello Ken
      """

  Scenario: Mapping wildcard route parameter
    Given the `echo` is running with the following manifest:
      """yaml
      exposition:
        /foo/**:
          io:output: true
          GET:
            map:segments:
              name: '**'
            endpoint: compute
      """
    When the following request is received:
      """
      GET /echo/foo/bar/baz/ HTTP/1.1
      host: nex.toa.io
      accept: text/plain
      """
    Then the following reply is sent:
      """
      200 OK

      Hello bar/baz
      """

  Scenario: Calling a wildcard route without a trailing slash
    Given the `echo` is running with the following manifest:
      """yaml
      exposition:
        /foo/**:
          io:output: true
          GET:
            map:segments:
              name: '**'
            endpoint: compute
      """
    When the following request is received:
      """
      GET /echo/foo/bar/baz.txt HTTP/1.1
      host: nex.toa.io
      accept: text/plain
      """
    Then the following reply is sent:
      """
      200 OK

      Hello bar/baz.txt
      """

  Scenario: Mapping the authority
    Given the annotation:
      """yaml
      authorities:
        one: the.one.com
      """
    Given the `echo` is running with the following manifest:
      """yaml
      exposition:
        /:
          GET:
            io:output: true
            map:authority: name
            endpoint: compute
      """
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      host: the.one.com
      accept: text/plain
      """
    Then the following reply is sent:
      """
      200 OK

      Hello one
      """
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      host: the.two.com
      accept: text/plain
      """
    Then the following reply is sent:
      """
      200 OK

      Hello the.two.com
      """

  Scenario: Mapping OIDC token claims
    Given local IDP is running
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
            anyone: true
            io:output: true
            map:claims:
              name: email
            endpoint: compute
      """
    And the IDP token for Alice is issued

    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      authorization: Bearer ${{ Alice.id_token }}
      host: the.two.com
      accept: text/plain
      """
    Then the following reply is sent:
      """
      200 OK

      Hello Alice@test.local
      """

  Scenario: Mapping Bearer token claims during inception
    Given local IDP is running
    And the `identity.federation` configuration:
      """yaml
      trust:
        - iss: http://localhost:31005
          aud: test
      assert: false
      """
    And the `pots` is running with the following manifest:
      """yaml
      exposition:
        /:
          POST:
            auth:incept: id
            io:input: [title, volume]
            io:output: [id, title, volume]
            map:claims:
              title: email
            endpoint: create
      """
    And the IDP random token is issued

    When the following request is received:
      """
      POST /pots/ HTTP/1.1
      host: the.two.com
      authorization: Bearer ${{ random.id_token }}
      accept: application/yaml
      content-type: application/yaml

      volume: 1.5
      """
    Then the following reply is sent:
      """
      201 Created

      id: ${{ id }}
      volume: 1.5
      title: ${{ random.email }}
      """

  Scenario: Mapping the claims of an exchanged code
    Given local IDP is running
    And the `identity.federation` configuration:
      """yaml
      trust:
        - iss: http://localhost:31005
          aud: nex
          secret: $IDP_SECRET
      """
    And the configuration secrets:
      """yaml
      IDP_SECRET: secret
      """
    And the `echo` is running with the following manifest:
      """yaml
      exposition:
        /:
          GET:
            anyone: true
            io:output: true
            map:claims:
              name: email
            endpoint: compute
      """
    And auth code for Alice is issued for https://web.toa.io/callback/
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      authorization: Code ${{ Alice.code_credentials }}
      host: nex.toa.io
      accept: text/plain
      """
    Then the following reply is sent:
      """
      200 OK

      Hello Alice@test.local
      """

  Scenario: A claim is mapped as the token has it
    Given local IDP is running
    And the `identity.federation` configuration:
      """yaml
      trust:
        - iss: http://localhost:31005
          aud: nex
          secret: $IDP_SECRET
      """
    And the configuration secrets:
      """yaml
      IDP_SECRET: secret
      """
    And the `echo` is running with the following manifest:
      """yaml
      exposition:
        /:
          GET:
            anyone: true
            io:output: true
            map:claims:
              email: email
              verified: email_verified
            endpoint: echo
      """
    And auth code for Alice is issued for https://web.toa.io/callback/ with the claims:
      """yaml
      email_verified: true
      """
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      authorization: Code ${{ Alice.code_credentials }}
      host: nex.toa.io
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      email: Alice@test.local
      verified: true
      """

  Scenario: A session token maps no claims
    Given local IDP is running
    And the `identity.federation` configuration:
      """yaml
      trust:
        - iss: http://localhost:31005
          aud: nex
          secret: $IDP_SECRET
      """
    And the configuration secrets:
      """yaml
      IDP_SECRET: secret
      """
    And the `echo` is running with the following manifest:
      """yaml
      exposition:
        /:
          GET:
            anyone: true
            io:output: true
            map:claims:
              email: email
            endpoint: echo
      """
    And auth code for Bob is issued for https://web.toa.io/callback/
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      authorization: Code ${{ Bob.code_credentials }}
      host: nex.toa.io
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK
      authorization: Token ${{ Bob.token }}

      email: Bob@test.local
      """
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      authorization: Token ${{ Bob.token }}
      host: nex.toa.io
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK
      """
    And the reply does not contain:
      """
      email:
      """

  Scenario: Mapping non-exposed properties
    Given the `echo` is running with the following manifest:
      """yaml
      exposition:
        /:
          GET:
            io:output: true
            io:input: [] # disallow input
            map:authority: name
            endpoint: compute
      """
    When the following request is received:
      """
      GET /echo/ HTTP/1.1
      host: the.one.com
      accept: text/plain
      """
    Then the following reply is sent:
      """
      200 OK

      Hello the.one.com
      """

  Scenario: Mapping the raw request body
    Given the `echo` is running with the following manifest:
      """yaml
      exposition:
        /:
          POST:
            io:output: true
            map:buffer: buf
            endpoint: unwrap
      """
    When the following request is received:
      """
      POST /echo/ HTTP/1.1
      host: nex.toa.io
      accept: application/json
      content-type: application/json; charset=utf-8

      {"foo":"bar"}
      """
    Then the following reply is sent:
      """
      201 Created
      content-type: application/json
      vary: accept

      {"foo":"bar"}
      """

  Scenario: Mapping the client's address and country
    Given the annotation:
      """yaml
      ip: x-forwarded-for
      country: cf-ipcountry
      """
    And the `echo` is running with the following manifest:
      """yaml
      exposition:
        /:
          io:output: true
          /address:
            GET:
              map:ip: name
              endpoint: compute
          /country:
            GET:
              map:country: name
              endpoint: compute
      """
    When the following request is received:
      """
      GET /echo/address/ HTTP/1.1
      host: nex.toa.io
      accept: text/plain
      x-forwarded-for: 10.0.0.1, 203.0.113.7
      """
    Then the following reply is sent:
      """
      200 OK

      Hello 203.0.113.7
      """
    When the following request is received:
      """
      GET /echo/country/ HTTP/1.1
      host: nex.toa.io
      accept: text/plain
      cf-ipcountry: DE
      """
    Then the following reply is sent:
      """
      200 OK

      Hello DE
      """
