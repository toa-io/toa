# Octets a tool answers

## Design concept

A method that answers octets — an entry `octets:get` reads from a storage — may be published as a
tool, and the call answers the entry as the content block MCP defines for its type: a picture is
an `image` a model sees, a recording an `audio` it hears, anything else a resource it is handed.
A model that reads a reference to an entry calls the tool and gets the entry itself, where a URL
would have reached a client whose fetch answers text.

### Guarantees

**What a call answers**

1. A call whose reply is octets answers one content block, by the reply's `content-type`:
   `image/*` is `{ type: image, mimeType, data }`, `audio/*` is `{ type: audio, mimeType, data }`,
   and any other is `{ type: resource, resource: { uri, mimeType, blob } }`. `data` and `blob` are
   the entry, base64.
2. No type is refused for being one: what a client renders is the client's to decide, as what a
   browser renders is the browser's.
3. The result has no `structuredContent`, and the tool states no `outputSchema` _(today: a method
   answering octets declares no output)_.
4. A reply that is a value is answered as it is _(today)_.
5. An entry that is not there is `isError: true`, as every refusal of a call _(today)_.

**What a call reads**

6. A call to a method answering octets reads the entry at the path it names — the one a request
   to the same route reads. A route that ends in a variable is the entry; one that ends in a
   literal is the storage under it, as a request without and with a trailing slash is.

**Size**

7. `mcp:variant` is a suffix of the path a tool call is made at. A method that declares it is
   called at `<path><variant>`, so a storage that serves variants of an entry by its path serves
   the one the application chose for a model. A request to the route is not changed by it.
8. `mcp:variant` is refused where the route does not end in a variable, and where it holds `/`,
   `?` or `#`.

**What is not promised**

9. No size is refused. What a tool answers is the entry the method serves, bounded by the
   variant and by the `limit` it was stored under; the entry is held whole while the result is
   written. A client may refuse what is too large for it.
10. `uri` identifies the entry. It is not promised to be an address a client can read.

### What a component author does differently

```yaml
exposition:
  /:id:
    /photo:
      octets:context: photos
      /:photo:
        anonymous: true
        GET:
          octets:get: ~
          mcp:tool: true
          mcp:variant: .1200x1200.webp
          help:method:
            title: A photo of a pot
            description: The photo a pot's `photos` name, as an image to look at.
```

```yaml
# tools/call pots._id.photo._photo.GET { id: 4c47…, photo: 9a1f… }
content:
  - type: image
    mimeType: image/webp
    data: UklGR…
```

The call reads `/pots/4c47…/photo/9a1f….1200x1200.webp`; `GET /pots/4c47…/photo/9a1f…` reads the
original.

## The changes, by area

1. **The call.** The request a call is made as carries the path it is routed to, which is what
   `octets` reads the entry by. A call's path ends with a slash, as every route requires; `octets`
   reads a call to a method whose action is an entry without it.
2. **`mcp:variant`.** A directive of the `mcp` family, read by a call to the method that declares
   it, or one under it.
3. **The result.** A reply whose body is a stream is answered as the content block of its type.
4. **Documentation.** `documentation/mcp.md` on what a tool answers and on `mcp:variant`;
   `documentation/octets.md` on a method answering octets being a tool.

## Decisions

**By `content-type`, not by a declaration.** The reply already says what it is; a declaration
that a tool answers an image is a second place to say it, which can disagree with the first.

**Every type mapped.** MCP defines a block for images, for audio, and for anything else as an
embedded resource. Refusing a type a client might not render would decide for every client.

**A suffix, not an option of `octets:get`.** What a model is given is a choice about the tool, not
about the route: a browser keeps reading the original. A suffix of a path is what a variant is
for every storage that serves them, so the gateway needs no knowledge of one.

**No size limit.** Nothing states a value: MCP sets none, and a client's limit is the client's.
An application bounds what a model reads by the variant it declares.

## What happens today

A method answering octets may be declared a tool and is listed, but a call does not reach its
entry: `octets` reads the path of the request the call came in (`/.mcp`), and the path of a call
ends with a slash, which `octets` answers `404`. Were it reached, the stream would be answered as
the text of its JSON.

## Stages

1. A call reads the entry it names.
2. The result is the content block of the reply's type.
3. `mcp:variant`.

## Verification

`extensions/exposition/features/mcp.octets.feature`:

1. A JPEG entry answers an `image` block of `image/jpeg` holding the entry.
2. A WAV entry answers an `audio` block; an `application/octet-stream` entry answers a `resource` block.
3. A method with `mcp:variant` reads the entry at the path with the suffix, and `GET` of the
   route the original.
4. An entry that is not there is `isError: true`.
5. The tool states no `outputSchema`.

`mcp:variant` refused for a route not ending in a variable, and for `/`, `?`, `#`: a unit test of
the directive.

## Compatibility

`mcp:variant` is additive. A call to a method answering octets did not answer before, so nothing
depended on what it answered. `image`, `audio` and `resource` are content blocks of both revisions
served.

## References

- [MCP tool result content](https://modelcontextprotocol.io/specification/2025-11-25/server/tools#tool-result)
- [Octets](../extensions/exposition/documentation/octets.md)
- [Model Context Protocol](../extensions/exposition/documentation/mcp.md)
