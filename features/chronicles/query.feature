Feature: Reading the log

  Background:
    Given the chronicles are empty
    And the chronicles of `chronicled.orders` are deployed
    And I compose `chronicled.orders` component
    And the encounters are documented:
      """yaml
      page_viewed:
        description: A page was shown
        fields:
          path: The URL path, without the query
      """
    And the chronicles relay is running
    And I call `chronicles.encounters.anonymous` with:
      """yaml
      input:
        sent: 1761200001000
        events:
          - id: q1
            name: page_viewed
            time: 1761200000000
            payload:
              path: /pricing
          - id: q2
            name: page_viewed
            time: 1761200001000
            payload:
              path: /about
              utm: 7
      """
    And the chronicles answer "SELECT count() AS n FROM encounters" within 30 seconds:
      """yaml
      - n: 2
      """

  Scenario: A query
    When I call `chronicles.queries.query` with:
      """yaml
      input:
        sql: SELECT name, count() AS n FROM encounters FINAL GROUP BY name;
      """
    Then the reply is received:
      """yaml
      columns:
        - name: name
        - name: n
      rows:
        - [page_viewed, 2]
      truncated: false
      """

  Scenario: What the log holds
    When I call `chronicles.queries.describe`
    Then the reply is received:
      """yaml
      labels:
        - label: chronicled.orders.created
          description: An order was placed
          rows: 0
          fields:
            - path: total
              type: Int64
              description: The amount of the order, in cents
              read: JSONExtract(ifNull(toJSONString(payload.`total`), 'null'), 'Nullable(Int64)')
            - path: shipping
              type: Tuple(country String)
              description: Where the order goes
            - path: shipping.country
              type: String
              description: ISO 3166 alpha-2 code of the country
            - path: items
              type: Array(Tuple(sku String, quantity Int64))
              description: What was ordered
            - path: items.sku
              type: String
              description: The code of the product
            - path: items.quantity
              type: Int64
              description: Units of the product
      states:
        - component: chronicled.orders
          description: An order as it stands
          entities: 0
          fields:
            - path: total
              type: Int64
              description: The amount of the order, in cents
      encounters:
        - name: page_viewed
          description: A page was shown
          rows: 2
          fields:
            - path: path
              types: [String]
              description: The URL path, without the query
            - path: utm
              types: [Int64]
      views: []
      """

  Scenario: How to read the log, and how its store is read
    When I call `chronicles.queries.describe`
    Then the reply's `guide` mentions "A visitor is not a person"
    And the reply's `guide` mentions "FINAL"

  Scenario: When the log was last written
    When I call `chronicles.queries.describe`
    Then the reply's `encounters[0].first` is a time within the last minute
    And the reply's `encounters[0].last` is a time within the last minute
    And the reply's `encounters[0].received` is a time within the last minute

  Scenario: What a log larger than the memory of a query holds
    Given the store runs:
      """sql
      INSERT INTO chronicles.encounters (scope, id, name, time, received, payload)
        SELECT 'toa-dev', 'l' || toString(number), 'page_read', now64(3), now64(3) - number,
          '{"text":"' || repeat('a', 10000) || '"}'
        FROM numbers(50000);
      ALTER SETTINGS PROFILE `toa-dev` SETTINGS max_memory_usage = 200000000 CONST
      """
    When I call `chronicles.queries.describe`
    Then the reply is received:
      """yaml
      encounters:
        - name: page_read
          rows: 50000
          fields:
            - path: text
              types: [String]
        - name: page_viewed
          rows: 2
      """

  Scenario Outline: A query that is refused
    When I call `chronicles.queries.query` with:
      """yaml
      input:
        sql: <sql>
      """
    Then the error is received:
      """yaml
      code: REFUSED
      """

    Examples:
      | sql                                                    |
      | INSERT INTO events (id) VALUES ('x')                   |
      | SELECT 1 SETTINGS max_execution_time = 1000            |
      | SELECT name FROM system.users                          |
      | DROP TABLE events                                      |
      | SELECT 1; SELECT 2                                     |
      | SELECT nonsense FROM                                   |

  Scenario: A view, read by a query
    When I call `chronicles.queries.define` with:
      """yaml
      input:
        name: paths
        title: Paths viewed
        description: Every path a page was viewed at, a row each
        sql: SELECT toString(payload.path) AS path FROM encounters FINAL
      """
    And I call `chronicles.queries.query` with:
      """yaml
      input:
        sql: SELECT path FROM `toa-dev`.paths ORDER BY path
      """
    Then the reply is received:
      """yaml
      rows:
        - [/about]
        - [/pricing]
      """
    When I call `chronicles.queries.describe`
    Then the reply is received:
      """yaml
      views:
        - name: paths
          read: '`toa-dev`.`paths`'
          title: Paths viewed
          description: Every path a page was viewed at, a row each
      """

  Scenario: A materialized view
    When I call `chronicles.queries.define` with:
      """yaml
      input:
        name: daily
        sql: SELECT toDate(time) AS day, count() AS n FROM encounters FINAL GROUP BY day
        refresh: 3600
      """
    Then the chronicles answer "SELECT day = toDate(now64(3)) AS today, n FROM `toa-dev`.daily" within 30 seconds:
      """yaml
      - today: 1
        n: 2
      """
    When I call `chronicles.queries.describe`
    Then the reply is received:
      """yaml
      views:
        - name: daily
          refresh: 3600
      """
    And the reply's `views[0].refreshed` is a time within the last minute

  Scenario: Internal refresh tables are not views
    Given the store runs:
      """sql
      CREATE TABLE `toa-dev`.`.tmp.inner_id.7eb4ee0a-19dd-4c71-9608-639005bab98d` (n UInt64) ENGINE = Memory
      """
    When I call `chronicles.queries.define` with:
      """yaml
      input:
        name: visible
        sql: SELECT 1 AS one
      """
    And I call `chronicles.queries.describe`
    Then the reply is received:
      """yaml
      views:
        - name: visible
          read: '`toa-dev`.`visible`'
      """

  Scenario: A view is replaced and dropped
    When I call `chronicles.queries.define` with:
      """yaml
      input:
        name: paths
        sql: SELECT 1 AS one
      """
    And I call `chronicles.queries.define` with:
      """yaml
      input:
        name: paths
        sql: SELECT 2 AS two
      """
    And I call `chronicles.queries.query` with:
      """yaml
      input:
        sql: SELECT * FROM `toa-dev`.paths
      """
    Then the reply is received:
      """yaml
      rows:
        - [2]
      """
    When I call `chronicles.queries.drop` with:
      """yaml
      input:
        name: paths
      """
    And I call `chronicles.queries.drop` with:
      """yaml
      input:
        name: paths
      """
    Then the error is received:
      """yaml
      code: NOT_FOUND
      """

  Scenario Outline: A view that is refused
    When I call `chronicles.queries.define` with:
      """yaml
      input:
        name: <name>
        sql: <sql>
      """
    Then the error is received:
      """yaml
      code: <code>
      """

    Examples:
      | name   | sql                             | code     |
      | users  | SELECT name FROM system.users   | REFUSED  |
      | writes | INSERT INTO events (id) VALUES ('x') | REFUSED  |
      | events | SELECT 1                        | RESERVED |
      | encounters | SELECT 1                    | RESERVED |

  Scenario: A query past the rows answers what it has
    When I call `chronicles.queries.query` with:
      """yaml
      input:
        sql: SELECT number FROM numbers(20000)
      """
    Then the reply is received:
      """yaml
      truncated: true
      """
    When I call `chronicles.queries.query` with:
      """yaml
      input:
        sql: SELECT number FROM numbers(10000)
      """
    Then the reply is received:
      """yaml
      truncated: false
      """

  Scenario: A context's user of the store reads the rows of its scope and nothing else
    Given the store has a user of the scope "toa-dev"
    And the store has a user of the scope "elsewhere"
    And the store runs:
      """
      INSERT INTO chronicles.encounters (scope, id, name, time, received, payload) VALUES ('elsewhere', 'x1', 'page_viewed', now64(3), now64(3), '{}')
      """
    Then the store answers "SELECT scope, id FROM encounters FINAL ORDER BY id" as the user of "toa-dev":
      """yaml
      - scope: toa-dev
        id: q1
      - scope: toa-dev
        id: q2
      """
    And the store answers "SELECT scope, id FROM encounters FINAL" as the user of "elsewhere":
      """yaml
      - scope: elsewhere
        id: x1
      """

