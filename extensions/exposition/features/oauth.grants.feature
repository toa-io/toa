@security
Feature: Authorization code flow

  A client is refused, finds the authorization server, registers, is consented to by a user,
  and exchanges the code it was given for a token it can come back with. The consent page is
  the application's own — the two calls in the background are what it would make.

  Background:
    Given the `identity.clients` database is empty
    And the `identity.grants` database is empty
    And the `identity.basic` database contains:
      | _id                              | authority | username  | password                                                     |
      | efe3a65ebbee47ed95a73edd911ea328 | nex       | developer | $2b$10$ZRSKkgZoGnrcTNA5w5eCcu3pxDzdTduhteVYXcp56AaNcilNkwJ.O |
    And the annotation:
      """yaml
      authorities:
        nex: nex.toa.io
      oauth:
        authorize: https://app.nex.toa.io/oauth/authorize
        resources: ['/.mcp']
        registration: open
      mcp:
        name: Teapots
      /:
        io:output: true
        /pots:
          anyone: true
          GET:
            mcp:tool: true
            help:method:
              description: Every pot there is.
            dev:stub: Kettles and teapots.
      """
    When the following request is received:
      """
      POST /identity/clients/ HTTP/1.1
      host: nex.toa.io
      content-type: application/yaml
      accept: application/yaml

      client_name: Claude
      redirect_uris:
        - https://claude.ai/api/mcp/auth_callback
      """
    Then the following reply is sent:
      """
      201 Created

      client_id: ${{ client }}
      """
    When the following request is received:
      """
      POST /identity/grants/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      content-type: application/yaml
      accept: application/yaml

      client: ${{ client }}
      redirect: https://claude.ai/api/mcp/auth_callback
      challenge: E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
      method: S256
      resource:
        - https://nex.toa.io/.mcp
      """
    Then the following reply is sent:
      """
      201 Created
      cache-control: no-store

      code: ${{ code }}
      expires_in: 60
      """

  Scenario: A client comes back with the token it was given
    # nothing yet, and the client is told where to get one
    When the following request is received:
      """
      POST /.mcp HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: application/json

      {"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}}
      """
    Then the following reply is sent:
      """
      401 Unauthorized
      www-authenticate: Bearer resource_metadata="https://nex.toa.io/.well-known/oauth-protected-resource/.mcp"
      """
    When the following request is received:
      """
      POST /identity/grants/ HTTP/1.1
      host: nex.toa.io
      content-type: application/x-www-form-urlencoded
      accept: application/yaml

      grant_type=authorization_code&code=${{ code }}&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk&redirect_uri=https%3A%2F%2Fclaude.ai%2Fapi%2Fmcp%2Fauth_callback&client_id=${{ client }}
      """
    Then the following reply is sent:
      """
      200 OK
      cache-control: no-store

      access_token: ${{ access_token }}
      token_type: Bearer
      """
    When the following request is received:
      """
      POST /.mcp HTTP/1.1
      host: nex.toa.io
      authorization: Bearer ${{ access_token }}
      accept: application/yaml
      content-type: application/json

      {"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}}
      """
    Then the following reply is sent:
      """
      200 OK

      jsonrpc: '2.0'
      id: 1
      result:
        tools:
          - name: pots.GET
      """

  Scenario: A token bound to MCP does not open the same operation over HTTP
    MCP publishes a subset. The pots are a tool, and they are also `GET /pots/` — same
    operation, same data. What the audience refuses is everything that is not that entry:
    the REST tree, including this one, so a client given MCP is not given the HTTP API.

    When the following request is received:
      """
      POST /identity/grants/ HTTP/1.1
      host: nex.toa.io
      content-type: application/x-www-form-urlencoded
      accept: application/yaml

      grant_type=authorization_code&code=${{ code }}&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk&redirect_uri=https%3A%2F%2Fclaude.ai%2Fapi%2Fmcp%2Fauth_callback&client_id=${{ client }}
      """
    Then the following reply is sent:
      """
      200 OK

      access_token: ${{ access_token }}
      """
    When the following request is received:
      """
      POST /.mcp HTTP/1.1
      host: nex.toa.io
      authorization: Bearer ${{ access_token }}
      accept: application/yaml
      content-type: application/json

      {"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "pots.GET", "arguments": {}}}
      """
    Then the following reply is sent:
      """
      200 OK

      jsonrpc: '2.0'
      id: 2
      result:
        content:
          - type: text
            text: '"Kettles and teapots."'
        structuredContent:
          result: Kettles and teapots.
      """
    When the following request is received:
      """
      GET /pots/ HTTP/1.1
      host: nex.toa.io
      authorization: Bearer ${{ access_token }}
      """
    Then the following reply is sent:
      """
      401 Unauthorized
      www-authenticate: Bearer resource_metadata="https://nex.toa.io/.well-known/oauth-protected-resource"
      """

  Scenario: A grant narrowed to a part of what the user has
    The consent page asks for scopes under the user's id, which no role of theirs has to cover.

    When the following request is received:
      """
      POST /identity/grants/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      content-type: application/yaml
      accept: application/yaml

      client: ${{ client }}
      redirect: https://claude.ai/api/mcp/auth_callback
      challenge: E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
      method: S256
      scope: [efe3a65ebbee47ed95a73edd911ea328:pots:kettles]
      resource:
        - https://nex.toa.io/.mcp
      """
    Then the following reply is sent:
      """
      201 Created

      code: ${{ narrowed }}
      """
    When the following request is received:
      """
      POST /identity/grants/ HTTP/1.1
      host: nex.toa.io
      content-type: application/x-www-form-urlencoded
      accept: application/yaml

      grant_type=authorization_code&code=${{ narrowed }}&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
      """
    Then the following reply is sent:
      """
      200 OK

      token_type: Bearer
      scope: efe3a65ebbee47ed95a73edd911ea328:pots:kettles
      """

  Scenario: A code is spent once
    When the following request is received:
      """
      POST /identity/grants/ HTTP/1.1
      host: nex.toa.io
      content-type: application/x-www-form-urlencoded
      accept: application/yaml

      grant_type=authorization_code&code=${{ code }}&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
      """
    Then the following reply is sent:
      """
      200 OK
      """
    When the following request is received:
      """
      POST /identity/grants/ HTTP/1.1
      host: nex.toa.io
      content-type: application/x-www-form-urlencoded
      accept: application/yaml

      grant_type=authorization_code&code=${{ code }}&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
      """
    Then the following reply is sent:
      """
      400 Bad Request

      error: invalid_grant
      """

  Scenario: A verifier that did not make that challenge
    When the following request is received:
      """
      POST /identity/grants/ HTTP/1.1
      host: nex.toa.io
      content-type: application/x-www-form-urlencoded
      accept: application/yaml

      grant_type=authorization_code&code=${{ code }}&code_verifier=this-is-not-the-verifier-that-made-that-challenge
      """
    Then the following reply is sent:
      """
      400 Bad Request

      error: invalid_grant
      """
    # the code was spent trying, so guessing at it buys nothing
    When the following request is received:
      """
      POST /identity/grants/ HTTP/1.1
      host: nex.toa.io
      content-type: application/x-www-form-urlencoded
      accept: application/yaml

      grant_type=authorization_code&code=${{ code }}&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
      """
    Then the following reply is sent:
      """
      400 Bad Request

      error: invalid_grant
      """

  Scenario: A redirect swapped between authorizing and exchanging
    When the following request is received:
      """
      POST /identity/grants/ HTTP/1.1
      host: nex.toa.io
      content-type: application/x-www-form-urlencoded
      accept: application/yaml

      grant_type=authorization_code&code=${{ code }}&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk&redirect_uri=https%3A%2F%2Fevil.example%2Fcallback
      """
    Then the following reply is sent:
      """
      400 Bad Request

      error: invalid_grant
      """

  Scenario: A grant nobody may be sent a code for
    When the following request is received:
      """
      POST /identity/grants/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      content-type: application/yaml
      accept: application/yaml

      client: ${{ client }}
      redirect: https://evil.example/callback
      challenge: E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
      method: S256
      """
    Then the following reply is sent:
      """
      400 Bad Request

      error: invalid_request
      """

  Scenario: A challenge method that proves nothing
    When the following request is received:
      """
      POST /identity/grants/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      content-type: application/yaml
      accept: application/yaml

      client: ${{ client }}
      redirect: https://claude.ai/api/mcp/auth_callback
      challenge: E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
      method: plain
      """
    Then the following reply is sent:
      """
      400 Bad Request

      error: invalid_request
      """

  Scenario: A grant only its own identity may see
    When the following request is received:
      """
      GET /identity/grants/00000000000000000000000000000000/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      403 Forbidden
      """

  Scenario: Taking back what was allowed
    When the following request is received:
      """
      POST /identity/grants/ HTTP/1.1
      host: nex.toa.io
      content-type: application/x-www-form-urlencoded
      accept: application/yaml

      grant_type=authorization_code&code=${{ code }}&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
      """
    Then the following reply is sent:
      """
      200 OK

      access_token: ${{ access_token }}
      """
    When the following request is received:
      """
      GET /identity/grants/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      - CREATED: ${{ grant.created }}
        client: ${{ client }}
        id: ${{ grant }}
      """
    When the following request is received:
      """
      DELETE /identity/grants/efe3a65ebbee47ed95a73edd911ea328/${{ grant }}/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      """
    Then the following reply is sent:
      """
      204 No Content
      """
    # a grant taken back is no longer one the user has given
    When the following request is received:
      """
      GET /identity/grants/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK
      """
    And the reply does not contain:
      """
      ${{ client }}
      """

  Scenario: A consent never exchanged for a token is not a grant
    The user agreed, but the client never came for its token: nothing acts for the user.
    When the following request is received:
      """
      GET /identity/grants/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK
      """
    And the reply does not contain:
      """
      ${{ client }}
      """

  Scenario: Taking back stops every token the grant gave
    A client that connects twice — from two machines of the same user — holds two tokens under
    one grant. Taking the grant back stops both.
    Given the `identity.tokens` configuration:
      """yaml
      cache:
        ttl: 1
      """
    When the following request is received:
      """
      POST /identity/grants/ HTTP/1.1
      host: nex.toa.io
      content-type: application/x-www-form-urlencoded
      accept: application/yaml

      grant_type=authorization_code&code=${{ code }}&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
      """
    Then the following reply is sent:
      """
      200 OK

      access_token: ${{ first }}
      """
    When the following request is received:
      """
      POST /identity/grants/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      content-type: application/yaml
      accept: application/yaml

      client: ${{ client }}
      redirect: https://claude.ai/api/mcp/auth_callback
      challenge: E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
      method: S256
      resource:
        - https://nex.toa.io/.mcp
      """
    Then the following reply is sent:
      """
      201 Created

      code: ${{ again }}
      """
    When the following request is received:
      """
      POST /identity/grants/ HTTP/1.1
      host: nex.toa.io
      content-type: application/x-www-form-urlencoded
      accept: application/yaml

      grant_type=authorization_code&code=${{ again }}&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
      """
    Then the following reply is sent:
      """
      200 OK

      access_token: ${{ second }}
      """
    When the following request is received:
      """
      GET /identity/grants/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      - CREATED: ${{ grant.created }}
        client: ${{ client }}
        id: ${{ grant }}
      """
    When the following request is received:
      """
      POST /.mcp HTTP/1.1
      host: nex.toa.io
      authorization: Bearer ${{ first }}
      accept: application/yaml
      content-type: application/json

      {"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}}
      """
    Then the following reply is sent:
      """
      200 OK
      """
    When the following request is received:
      """
      DELETE /identity/grants/efe3a65ebbee47ed95a73edd911ea328/${{ grant }}/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      """
    Then the following reply is sent:
      """
      204 No Content
      """
    # the runtime forgets the key after `cache.ttl`
    Then after 1.5 seconds
    When the following request is received:
      """
      POST /.mcp HTTP/1.1
      host: nex.toa.io
      authorization: Bearer ${{ first }}
      accept: application/yaml
      content-type: application/json

      {"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}}
      """
    Then the following reply is sent:
      """
      401 Unauthorized
      """
    When the following request is received:
      """
      POST /.mcp HTTP/1.1
      host: nex.toa.io
      authorization: Bearer ${{ second }}
      accept: application/yaml
      content-type: application/json

      {"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}}
      """
    Then the following reply is sent:
      """
      401 Unauthorized
      """

  Scenario: Allowed again after it was taken back
    Given the `identity.tokens` configuration:
      """yaml
      cache:
        ttl: 1
      """
    When the following request is received:
      """
      POST /identity/grants/ HTTP/1.1
      host: nex.toa.io
      content-type: application/x-www-form-urlencoded
      accept: application/yaml

      grant_type=authorization_code&code=${{ code }}&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
      """
    Then the following reply is sent:
      """
      200 OK

      access_token: ${{ first }}
      """
    When the following request is received:
      """
      GET /identity/grants/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      - CREATED: ${{ grant.created }}
        client: ${{ client }}
        id: ${{ grant }}
      """
    When the following request is received:
      """
      DELETE /identity/grants/efe3a65ebbee47ed95a73edd911ea328/${{ grant }}/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      """
    Then the following reply is sent:
      """
      204 No Content
      """
    When the following request is received:
      """
      POST /identity/grants/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      content-type: application/yaml
      accept: application/yaml

      client: ${{ client }}
      redirect: https://claude.ai/api/mcp/auth_callback
      challenge: E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
      method: S256
      resource:
        - https://nex.toa.io/.mcp
      """
    Then the following reply is sent:
      """
      201 Created

      code: ${{ again }}
      """
    When the following request is received:
      """
      POST /identity/grants/ HTTP/1.1
      host: nex.toa.io
      content-type: application/x-www-form-urlencoded
      accept: application/yaml

      grant_type=authorization_code&code=${{ again }}&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
      """
    Then the following reply is sent:
      """
      200 OK

      access_token: ${{ second }}
      """
    When the following request is received:
      """
      GET /identity/grants/efe3a65ebbee47ed95a73edd911ea328/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic ZGV2ZWxvcGVyOnNlY3JldA==
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      - CREATED: ${{ grant.created }}
        client: ${{ client }}
        id: ${{ grant }}
      """
    Then after 1.5 seconds
    When the following request is received:
      """
      POST /.mcp HTTP/1.1
      host: nex.toa.io
      authorization: Bearer ${{ first }}
      accept: application/yaml
      content-type: application/json

      {"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}}
      """
    Then the following reply is sent:
      """
      401 Unauthorized
      """
    When the following request is received:
      """
      POST /.mcp HTTP/1.1
      host: nex.toa.io
      authorization: Bearer ${{ second }}
      accept: application/yaml
      content-type: application/json

      {"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}}
      """
    Then the following reply is sent:
      """
      200 OK
      """
