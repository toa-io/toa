Feature: A stream reads its changes from a log

  A read of changes costs the changes of its partition: what the entity declares its streams are
  read by.

  Background:
    Given the `streams.shared` database contains:
      | _id                              | title | VERSION | DELETED |
      | c0000000000000000000000000000001 | milk  | 1       | null    |
    And the `streams.shared` record `c0000000000000000000000000000001` arrives as another region wrote it:
      """yaml
      readers: [alice, bob]
      title: milk
      VERSION: 1
      CREATED: 1000
      UPDATED: 1000
      DELETED: null
      """

  Scenario: An entry in two partitions is read in both
    Given I compose `streams.shared` component
    When I read `streams.shared.stream` with:
      """yaml
      query:
        criteria: readers==bob
      """
    And I call `streams.shared.transit` with:
      """yaml
      input:
        title: bread
      query:
        id: c0000000000000000000000000000001
      """
    And I read `streams.shared.stream` from the token with:
      """yaml
      query:
        criteria: readers==bob
      """
    Then the parts read are:
      """yaml
      - entry:
          id: c0000000000000000000000000000001
          title: bread
      """

  Scenario: An entry taken out of a partition is removed from it
    Given I compose `streams.shared` component
    When I read `streams.shared.stream` with:
      """yaml
      query:
        criteria: readers==bob
      """
    And I call `streams.shared.transit` with:
      """yaml
      input:
        readers: [alice]
      query:
        id: c0000000000000000000000000000001
      """
    And I read `streams.shared.stream` from the token with:
      """yaml
      query:
        criteria: readers==bob
      """
    Then the parts read are:
      """yaml
      - removed: c0000000000000000000000000000001
      """

  Scenario: An entry changed many times arrives once
    Given I compose `streams.shared` component
    When I read `streams.shared.stream` with:
      """yaml
      query:
        criteria: readers==alice
      """
    And I call `streams.shared.transit` with:
      """yaml
      input:
        title: bread
      query:
        id: c0000000000000000000000000000001
      """
    And I call `streams.shared.transit` with:
      """yaml
      input:
        title: butter
      query:
        id: c0000000000000000000000000000001
      """
    And I read `streams.shared.stream` from the token with:
      """yaml
      query:
        criteria: readers==alice
      """
    Then the parts read are:
      """yaml
      - entry:
          id: c0000000000000000000000000000001
          title: butter
          VERSION: 3
      """

  Scenario: A read that names no partition
    Given I compose `streams.shared` component
    When I call `streams.shared.stream` with:
      """yaml
      query:
        criteria: title==milk
      """
    Then the following exception is thrown:
      """yaml
      code: 221
      """

  Scenario: A token of the format before the log
    Given I compose `streams.shared` component
    When I call `streams.shared.stream` with:
      """yaml
      query:
        criteria: readers==alice
        token: eyJ2IjoxLCJwIjoiODI2QiIsImgiOiJ4In0
      """
    Then the following exception is thrown:
      """yaml
      code: 308
      """

  Scenario: A read waits for the log, and is refused where none is kept
    Given an environment variable `TOA_STREAM_WAIT` is set to "500"
    And the log of `streams.shared` is kept by another replica
    And I compose `streams.shared` component
    When I read `streams.shared.stream` with:
      """yaml
      query:
        criteria: readers==alice
      """
    And I call `streams.shared.transit` with:
      """yaml
      input:
        title: bread
      query:
        id: c0000000000000000000000000000001
      """
    And I read `streams.shared.stream` from the token with:
      """yaml
      query:
        criteria: readers==alice
      """
    Then the following exception is thrown:
      """yaml
      code: 309
      """
    When the other replica stops keeping the log of `streams.shared`
    And I read `streams.shared.stream` from the token with:
      """yaml
      query:
        criteria: readers==alice
      """
    Then the parts read are:
      """yaml
      - entry:
          id: c0000000000000000000000000000001
          title: bread
      """

  Scenario: A log started over refuses the tokens it issued
    Given I compose `streams.shared` component
    When I read `streams.shared.stream` with:
      """yaml
      query:
        criteria: readers==alice
      """
    And the `streams.shared` collection is dropped
    And I read `streams.shared.stream` from the token with:
      """yaml
      query:
        criteria: readers==alice
      """
    Then the following exception is thrown:
      """yaml
      code: 308
      """
