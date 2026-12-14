# Describing a large log

`chronicles.queries.describe` samples the latest payloads of each encounter to tell its fields. It sorts the encounters together with their payloads, so the memory it takes grows with the log, and past the limit of the context's user ClickHouse refuses it: the log can be queried, but no longer described.

The latest encounters of each name should be told by their keys, which are small, and only the payloads of those read. What is answered stays the same, and the payloads held are bounded by the sample rather than by the log.

A feature scenario lowers the memory of a query below what the payloads of its log take, then describes the log. It is refused before the change and answered after it, against ClickHouse.

This restores the documented behavior of `describe`; no public API or published documentation change is required.
