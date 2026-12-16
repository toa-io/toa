Feature: Octets a tool answers

  A method that answers octets may be published as a tool, and a call answers the entry as the
  content block MCP defines for its type: an image a model sees, an audio it hears, anything
  else a resource it is handed. `mcp:variant` is a suffix of the path a call reads, so a model
  is given the variant an application chose, and a request to the route reads what it did.

  Background:
    Given the `octets.tester` is running
    And the annotation:
      """yaml
      mcp:
        name: Pots
        anonymous: true
      /:
        auth:anonymous: true
        octets:context: octets
        /originals:
          POST:
            io:output: true
            octets:put: ~
          /:id:
            GET:
              octets:get: ~
              mcp:tool: true
              help:method:
                description: An original, as it was stored.
        /images:
          POST:
            io:output: true
            octets:put:
              workflow:
                - small: octets.tester.small
          /:id:
            GET:
              octets:get: ~
              mcp:tool: true
              mcp:variant: .small
              help:method:
                description: A picture, small enough for a model to look at.
      """

  Scenario: An image is answered as an image
    When the stream of `lenna.48x48.jpeg` is received with the following headers:
      """
      POST /originals/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: image/jpeg
      """
    Then the following reply is sent:
      """
      201 Created

      id: ${{ id }}
      """
    When the following request is received:
      """
      POST /.mcp HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: application/json
      mcp-protocol-version: 2026-07-28
      mcp-method: tools/call
      mcp-name: originals._id.GET

      {"jsonrpc": "2.0", "id": 1, "method": "tools/call",
       "params": {"name": "originals._id.GET", "arguments": {"id": "${{ id }}"},
                  "_meta": {"io.modelcontextprotocol/protocolVersion": "2026-07-28",
                            "io.modelcontextprotocol/clientCapabilities": {}}}}
      """
    Then the following reply is sent:
      """
      200 OK

      jsonrpc: '2.0'
      id: 1
      result:
        content:
          - type: image
            mimeType: image/jpeg
            data: #{{ base64 lenna.48x48.jpeg }}
        resultType: complete
      """
    And the reply does not contain:
      """
      structuredContent
      isError
      """

  Scenario: An audio is answered as an audio
    When the stream of `short.wav` is received with the following headers:
      """
      POST /originals/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: audio/wav
      """
    Then the following reply is sent:
      """
      201 Created

      id: ${{ id }}
      type: ${{ type }}
      """
    When the following request is received:
      """
      POST /.mcp HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: application/json
      mcp-protocol-version: 2026-07-28
      mcp-method: tools/call
      mcp-name: originals._id.GET

      {"jsonrpc": "2.0", "id": 2, "method": "tools/call",
       "params": {"name": "originals._id.GET", "arguments": {"id": "${{ id }}"},
                  "_meta": {"io.modelcontextprotocol/protocolVersion": "2026-07-28",
                            "io.modelcontextprotocol/clientCapabilities": {}}}}
      """
    Then the following reply is sent:
      """
      200 OK

      result:
        content:
          - type: audio
            mimeType: ${{ type }}
            data: #{{ base64 short.wav }}
      """

  Scenario: Anything else is answered as a resource
    No type is refused: what a client renders is the client's to decide.

    When the stream of `lenna.ascii` is received with the following headers:
      """
      POST /originals/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: application/octet-stream
      """
    Then the following reply is sent:
      """
      201 Created

      id: ${{ id }}
      """
    When the following request is received:
      """
      POST /.mcp HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: application/json
      mcp-protocol-version: 2026-07-28
      mcp-method: tools/call
      mcp-name: originals._id.GET

      {"jsonrpc": "2.0", "id": 3, "method": "tools/call",
       "params": {"name": "originals._id.GET", "arguments": {"id": "${{ id }}"},
                  "_meta": {"io.modelcontextprotocol/protocolVersion": "2026-07-28",
                            "io.modelcontextprotocol/clientCapabilities": {}}}}
      """
    Then the following reply is sent:
      """
      200 OK

      result:
        content:
          - type: resource
            resource:
              uri: https://nex.toa.io/originals/${{ id }}
              mimeType: application/octet-stream
              blob: #{{ base64 lenna.ascii }}
      """

  Scenario: A call reads the variant a method declares
    The entry is stored with a smaller picture beside it, as a storage that makes variants
    serves one by the suffix of its path. A request to the route reads the original.

    When the stream of `lenna.png` is received with the following headers:
      """
      POST /images/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml, multipart/yaml
      content-type: image/png
      """
    Then the following reply is sent:
      """
      201 Created

      id: ${{ id }}
      step: small
      status: completed
      """
    When the following request is received:
      """
      POST /.mcp HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: application/json
      mcp-protocol-version: 2026-07-28
      mcp-method: tools/call
      mcp-name: images._id.GET

      {"jsonrpc": "2.0", "id": 4, "method": "tools/call",
       "params": {"name": "images._id.GET", "arguments": {"id": "${{ id }}"},
                  "_meta": {"io.modelcontextprotocol/protocolVersion": "2026-07-28",
                            "io.modelcontextprotocol/clientCapabilities": {}}}}
      """
    Then the following reply is sent:
      """
      200 OK

      result:
        content:
          - type: image
            mimeType: image/jpeg
            data: #{{ base64 lenna.48x48.jpeg }}
      """
    When the following request is received:
      """
      GET /images/${{ id }} HTTP/1.1
      host: nex.toa.io
      """
    Then the following reply is sent:
      """
      200 OK
      content-type: image/png
      """

  Scenario: An entry that is not there is refused to the model
    When the following request is received:
      """
      POST /.mcp HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: application/json
      mcp-protocol-version: 2026-07-28
      mcp-method: tools/call
      mcp-name: originals._id.GET

      {"jsonrpc": "2.0", "id": 5, "method": "tools/call",
       "params": {"name": "originals._id.GET",
                  "arguments": {"id": "4c4759e6f9c74da989d64511df42d6f4"},
                  "_meta": {"io.modelcontextprotocol/protocolVersion": "2026-07-28",
                            "io.modelcontextprotocol/clientCapabilities": {}}}}
      """
    Then the following reply is sent:
      """
      200 OK

      result:
        isError: true
      """

  Scenario: A tool answering octets states no output
    When the following request is received:
      """
      POST /.mcp HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      content-type: application/json
      mcp-protocol-version: 2026-07-28
      mcp-method: tools/list

      {"jsonrpc": "2.0", "id": 6, "method": "tools/list",
       "params": {"_meta": {"io.modelcontextprotocol/protocolVersion": "2026-07-28",
                            "io.modelcontextprotocol/clientCapabilities": {}}}}
      """
    Then the following reply is sent:
      """
      200 OK

      - name: images._id.GET
      - name: originals._id.GET
      """
    And the reply does not contain:
      """
      outputSchema
      """
