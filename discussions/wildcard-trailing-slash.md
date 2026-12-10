# A route ending in `**` takes no trailing slash

## Design concept

A request to a route needs a trailing slash, and is `404 Trailing slash is required` without one.
Under a route that ends in `**` it does not: `**` is the rest of the path, which is a path of its
own — a file name, a key — and is read the same with or without the slash.

### Guarantees

1. `GET /files/docs/readme.md` and `GET /files/docs/readme.md/` reach `/files/**` alike, with
   `**` read as `docs/readme.md`.
2. Every other route still answers `404 Trailing slash is required` to a request without the slash.
   _(today)_
3. A route forwarded to a `**` route takes the slash rule of the route that serves the request.

Not promised: `octets` decides its own slash — a targeted action is one without it — and is
unchanged.

### What a component author does differently

Nothing to declare. A client may drop the slash under a `**` route:

```yaml
/files/**:
  GET:
    map:segments:
      path: '**'
    endpoint: observe
```

`GET /files/docs/readme.md` calls `observe` with `path: docs/readme.md`.

## The changes, by area

1. **Gateway.** The trailing-slash check is skipped where the matched route ends in `/**`.
2. **Documentation.** The exposition readme, `map.md` where `**` is introduced, and
   `discovery.md` where a request is told to append the slash.

## Decisions

1. **Read off the matched template.** The route a request matched is already known as a template,
   and a wildcard route is matched to the end, so `**` is always its last segment. One `endsWith`
   on a string built per request anyway; nothing new is kept on the tree.

## What happens today

The tree matches `/files/docs/readme.md` and `/files/docs/readme.md/` to the same route with the
same `**`, and the gateway then refuses the first for its missing slash.

## Verification

1. A request without a trailing slash to a `**` route is served, with `**` as the rest of the path.
2. A request without a trailing slash to any other route is `404 Trailing slash is required`.

## Compatibility

- **Behaviour.** A request that was `404` under a `**` route is now served. Nothing that was served
  changes.
