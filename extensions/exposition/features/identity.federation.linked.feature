@security
Feature: A provider linked to an Identity is announced

  `identity.federation.linked` is published once a provider's account is linked to an Identity,
  with what the provider says of the person: their name, picture and verified email, and nothing
  else.

  Background:
    Given the `identity.federation` database is empty
    And the `profiles` database is empty
    And local IDP is running
    And the `identity.federation` configuration:
      """yaml
      trust:
        - iss: http://localhost:31005
          aud: test
      """
    And the `profiles` is running with the following manifest:
      """yaml
      exposition:
        /:id:
          io:output: [name, picture, email, links, received]
          GET:
            anonymous: true
            endpoint: observe
      """

  Scenario: The first sign-in links the provider, and the next ones do not
    Given the IDP token for User is issued with the claims:
      """yaml
      name: User Smith
      picture: https://pictures.test.local/user.png
      """
    When the following request is received:
      """
      GET /identity/ HTTP/1.1
      host: nex.toa.io
      authorization: Bearer ${{ User.id_token }}
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      id: ${{ User.id }}
      """
    When the following request is received:
      """
      GET /identity/ HTTP/1.1
      host: nex.toa.io
      authorization: Bearer ${{ User.id_token }}
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      id: ${{ User.id }}
      """
    Then after 1 second
    When the following request is received:
      """
      GET /profiles/${{ User.id }}/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      name: User Smith
      picture: https://pictures.test.local/user.png
      links: 1
      received:
        - name
        - picture
      """

  Scenario: A provider is linked to an existing Identity, removed and linked again
    Given the `identity.basic` database is empty
    When the following request is received:
      """
      POST /identity/basic/ HTTP/1.1
      host: nex.toa.io
      content-type: application/yaml
      accept: application/yaml

      username: #{{ id | set Bob.username }}
      password: #{{ password 8 | set Bob.password }}
      """
    Then the following reply is sent:
      """
      201 Created

      id: ${{ Bob.id }}
      """
    Given the IDP token for Bob is issued with the claims:
      """yaml
      name: Bob Smith
      """
    When the following request is received:
      """
      POST /identity/federation/${{ Bob.id }}/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic #{{ basic Bob }}
      content-type: application/yaml
      accept: application/yaml

      scheme: bearer
      credentials: ${{ Bob.id_token }}
      """
    Then the following reply is sent:
      """
      201 Created

      id: ${{ Bob.credential }}
      """
    Then after 1 second
    When the following request is received:
      """
      GET /profiles/${{ Bob.id }}/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      name: Bob Smith
      links: 1
      received:
        - name
      """
    When the following request is received:
      """
      DELETE /identity/federation/${{ Bob.id }}/${{ Bob.credential }}/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic #{{ basic Bob }}
      """
    Then the following reply is sent:
      """
      204 No Content
      """
    When the following request is received:
      """
      POST /identity/federation/${{ Bob.id }}/ HTTP/1.1
      host: nex.toa.io
      authorization: Basic #{{ basic Bob }}
      content-type: application/yaml
      accept: application/yaml

      scheme: bearer
      credentials: ${{ Bob.id_token }}
      """
    Then the following reply is sent:
      """
      201 Created
      """
    Then after 1 second
    When the following request is received:
      """
      GET /profiles/${{ Bob.id }}/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      links: 2
      """

  Scenario: A verified email is told, and one that is not verified is not
    Given the IDP token for Alice is issued with the claims:
      """yaml
      email: alice@example.com
      email_verified: true
      """
    And the IDP token for Carol is issued with the claims:
      """yaml
      email: carol@example.com
      email_verified: false
      """
    When the following request is received:
      """
      GET /identity/ HTTP/1.1
      host: nex.toa.io
      authorization: Bearer ${{ Alice.id_token }}
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      id: ${{ Alice.id }}
      """
    When the following request is received:
      """
      GET /identity/ HTTP/1.1
      host: nex.toa.io
      authorization: Bearer ${{ Carol.id_token }}
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      id: ${{ Carol.id }}
      """
    Then after 1 second
    When the following request is received:
      """
      GET /profiles/${{ Alice.id }}/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      email: alice@example.com
      links: 1
      received:
        - email
      """
    When the following request is received:
      """
      GET /profiles/${{ Carol.id }}/ HTTP/1.1
      host: nex.toa.io
      accept: application/yaml
      """
    Then the following reply is sent:
      """
      200 OK

      links: 1
      received: []
      """
