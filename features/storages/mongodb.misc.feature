Feature: MongoDB storage

  @containers
  Scenario: Create a record in MongoDB with reconnection
    Given environment variables:
      """
      TOA_DEV=0
      TOA_MONGODB_MONGO_ONE=mongodb://localhost:31021
      TOA_MONGODB_MONGO_ONE_USERNAME=testcontainersuser
      TOA_MONGODB_MONGO_ONE_PASSWORD=secret
      TOA_ENV=local
      TOA_CONTEXT=toa-dev
      TOA_AMQP_CONTEXT={".":["amqp://localhost:31010"]}
      TOA_AMQP_CONTEXT__USERNAME=developer
      TOA_AMQP_CONTEXT__PASSWORD=secret
      """
    When I start docker container `mongodb`
    And I compose `mongo.one` component
    And I call `mongo.one.transit` with:
      """yaml
      input:
        foo: 1
        bar: 'test'
      """
    Then the reply is received
    When I stop docker container `mongodb`
    And I call `mongo.one.transit` without waiting with:
      """yaml
      input:
        foo: 1
        bar: 'test'
      """
    And I wait 3 seconds
    Then the pending reply is not received yet
    When I start docker container `mongodb`
    Then the pending reply is received
    And I disconnect

  Scenario: Connect to MongoDB with incorrect url parameter
    Given environment variables:
      """
      TOA_DEV=0
      TOA_MONGODB_MONGO_ONE=mongodb://localhost:31021?foo=bar
      TOA_MONGODB_MONGO_ONE_USERNAME=testcontainersuser
      TOA_MONGODB_MONGO_ONE_PASSWORD=secret
      TOA_ENV=local
      TOA_CONTEXT=toa-dev
      TOA_AMQP_CONTEXT={".":["amqp://localhost:31010"]}
      TOA_AMQP_CONTEXT__USERNAME=developer
      TOA_AMQP_CONTEXT__PASSWORD=secret
      """
    Then I compose `mongo.one` component and it fails with:
      """
      connection string contains unsupported options, at position: 1
      """

  @timing
  Scenario: Connections a start opened are closed once they are idle
    Given an environment variable `TOA_OUTBOX_INTERVAL` is set to "5000"
    And an environment variable `TOA_ATOMICITY_INTERVAL` is set to "5000"
    And I compose components:
      | mongo.outbox         |
      | chronicled.orders    |
      | chronicled.stamped   |
      | chronicled.stateless |
      | events.trailers      |
    When I wait 90 seconds
    Then this process holds at most 5 connections to MongoDB
