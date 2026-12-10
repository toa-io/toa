# `**` at the end of a route is the rest of the path as it was sent

## Design concept

`**` at the end of a route takes the rest of the path literally, the trailing slash included. What
the slash means is the operation's to decide.

### Guarantees

1. `GET /files/docs/readme.md` gives `** = docs/readme.md`; `GET /files/docs/` gives
   `** = docs/`.
2. A request under the route needs no trailing slash. _(today, since toa-io/toa#1413)_
3. A call by name, `files.__.GET` with `{"**": "docs/"}`, reaches the operation with `docs/`: the
   path ends where the tail does, and no slash is added after it.
4. `/files/` and `/files` give an empty `**`.

### What a component author does differently

An operation under `**` that was called with a trailing slash — the only form that worked before
toa-io/toa#1413 — now receives that slash, and strips it where it means nothing.

## The changes, by area

1. **RTD.** A match of a route ending in `**` puts back the trailing slash the path had, where `**`
   is not empty. Matching itself is unchanged: to every other route the slash is no segment.
2. **JSON-RPC and MCP.** A name ending in `__` resolves to a path that ends with the tail, with no
   slash appended.
3. **Documentation.** `map.md` and `rpc.md`, and the published Routes and Mapping pages.

## Decisions

1. **Put the slash back after matching** rather than keep it in the fragments: every route is matched
   as it is today, and the one place that knows the path still had a slash is the tree.

## What happens today

The slash is dropped when the path is split into segments, and `**` is joined from the segments
that are left, so `/files/docs/` gives `docs`.

## Verification

1. `GET` with a trailing slash under `/foo/**` gives `**` with the slash.
2. `GET` without it gives `**` without it.
3. A call by name with a tail ending in `/` gives that tail back.

## Compatibility

- **Behaviour.** Breaking: `**` of a request that ends in `/` ends in `/`.
