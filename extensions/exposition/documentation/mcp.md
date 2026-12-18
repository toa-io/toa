# Model Context Protocol

An application annotates it, and the methods it names as tools are what a model may call.

```yaml
exposition:
  mcp:
    name: Teapots
    instructions: A pot is read by its id. A pot that is brewing cannot be emptied.
    origins: [https://claude.ai]
```

<dl>
<dt><code>name</code></dt>
<dd>Required. What the server calls itself, which a client shows a user.</dd>
<dt><code>instructions</code></dt>
<dd>What a model is told before it calls anything here.</dd>
<dt><code>origins</code></dt>
<dd>Browser origins the endpoint answers. A request carrying an <code>Origin</code> that is not
listed is <code>403</code>, and an empty list admits none; a request carrying none is unaffected.</dd>
<dt><code>anonymous</code></dt>
<dd>Whether the endpoint answers without a credential. It does not unless it says so. A credential
that is presented and refused is <code>401</code> either way, so a client whose token expired is
told to get a new one rather than answered as anonymous.</dd>
<dt><code>hosts</code></dt>
<dd>A host of its own per authority, where the endpoint is served at the root. See
<a href="#a-host-of-its-own">A host of its own</a>.</dd>
<dt><code>manifest</code></dt>
<dd>The URL of the application's web manifest, whose icons the server shows itself by. See
<a href="#icons">Icons</a>.</dd>
</dl>

Without the annotation `/.mcp` is a path like any other, and nothing answers there. The path is
fixed: one an application could choose is one it could collide with a route of its own.

## A host of its own

`hosts` names a host per [authority](authorities.md):

```yaml
exposition:
  authorities:
    nex: nex.toa.io
  mcp:
    name: Teapots
    hosts:
      nex: mcp.toa.io
```

`POST /` of that host is the endpoint, and answers what `POST /.mcp` answers to the same caller;
`/.mcp` keeps answering on the authority's own host. Nothing else is served there: an
application's routes, `/.rpc`, `/.mcp` and `/.discovery` are `404`, and `GET /` is `405`.

[Discovery](discovery.md) names the host of the authority it is asked on, which is the address its
page offers.

The host is a host of the authority its key names, so a credential issued there is the one issued
on the authority's own host, and `map:authority` writes the identifier that key is. A key naming no
declared authority fails the deploy. The host is an ingress host of the gateway, as an authority's
own is.

## Icons

A client that renders a server's icon is given the icons of the application's
[web manifest](https://www.w3.org/TR/appmanifest/#icons-member):

```yaml
exposition:
  mcp:
    name: Teapots
    manifest: https://teapots.example/manifest.json
```

```yaml
# initialize
serverInfo:
  name: Teapots
  version: 1.0.0-alpha.324
  icons:
    - src: https://teapots.example/icon-512.png
      mimeType: image/png
      sizes: [512x512]
```

They are in `serverInfo` of `initialize`, and in `_meta['io.modelcontextprotocol/serverInfo']` of
`server/discover` and of every result of the modern revision. Nothing else is taken from the
manifest: the server is named by `name`, and `instructions` say what it is.

| manifest | icon       |                                                                   |
| -------- | ---------- | ----------------------------------------------------------------- |
| `src`    | `src`      | resolved against the manifest's URL                               |
| `type`   | `mimeType` |                                                                   |
| `sizes`  | `sizes`    | split on whitespace; a size other than `WxH` or `any` is left out |
| —        | `theme`    | never stated: a manifest says nothing of one                      |

An icon is shown only where a client can render it with no further trust: it is served from the
manifest's own origin, its `purpose` is absent or includes `any` — a `maskable` or `monochrome`
icon is not one to show as it is — and its `type`, where it states one, is an image.

The manifest's URL is `https`, or `http` on a loopback host. It is read when the gateway starts and
every half hour after — the time a client may hold `server/discover` — so a changed icon reaches a
client within an hour. A redirect is not followed, and a manifest over 16 KiB is not read.

Until the manifest is read, the server has no icons; a read that fails leaves those of the last
one that did not, and is retried. No request waits for a read, and the endpoint answers whatever
becomes of one.

## What a tool is

A tool is an RTD method that says it is one, named as the [procedure](rpc.md#the-name) it is:

```yaml
/pots:
  GET:
    mcp:tool: true
    help:method: Every pot there is, newest first.
    endpoint: enumerate
  /hot:
    GET:
      query: { criteria: temperature=gt=80 }
      mcp:tool: true
      help:method:
        title: Hot pots
        description: The pots that are too hot to pour.
      endpoint: enumerate
```

A default denies, and a tree holds everything an application serves — its identity endpoints, its
uploads, the machinery of the authorization flow the model already came through. Publishing all of
it would spend a model's context on what it has no business calling.

`mcp:tool` says only whether the method is published. What the tool is called and what it is for is
[`help:method`](help.md), which is what describes the method everywhere else as well — a tool a
model cannot read the purpose of is one it cannot choose, so declare one beside the other.

A declaration is inherited by everything below it, as every directive is, and the nearer one wins —
so a node publishes a subtree, and `mcp:tool: false` withdraws one method of it.

A route whose name a client [cannot spell](rpc.md#what-has-a-name) is refused where the directive
is built, rather than served as a tool that is quietly never listed.

`tools/list` answers every published method this caller may reach — a method whose directives refuse
them is not listed, and a route with [no name](rpc.md#what-has-a-name) is not either. `tools/call`
answers `404` to a name that is not published, whether or not a route would have taken it: what an
application did not publish is not reachable by guessing what it would have been called.

`annotations` are read from the verb: `GET` and `HEAD` are `readOnlyHint`, `DELETE` is
`destructiveHint`, `PUT` and `DELETE` are `idempotentHint`.

## What a tool takes

`inputSchema` is the procedure's `params`, which is what the method
[says of itself](introspection.md): a route variable by the name the template gives it, the
querystring under `query`, and what is left is the body. `io:input` restricts it, and a property
`map` fills is not there — a call carries no headers of its own.

`query` carries what selects records — `criteria`, `sort`, `limit`, `omit`, `search` — beside the
parameters the resource declares. `OPTIONS` states the former as `selection` on the method, and
only the latter as `query`.

```yaml
type: object
properties:
  id: { type: string, pattern: '^[a-fA-F0-9]{32}$' }
  query:
    type: object
    properties:
      criteria: { type: string }
      sort: { type: string }
      limit: { type: integer, minimum: 1, maximum: 100, default: 10 }
      omit: { type: integer, minimum: 0, maximum: 1000, default: 0 }
required: [id]
additionalProperties: false
```

## What a tool answers

`content` carries one `text` block holding the reply's JSON, and `structuredContent` the reply
itself where it is an object. MCP allows structured content to be an object only, so a list or a
single value is the `result` of one: `{ "result": [...] }`. A reply of nothing is an empty
`content`.

`outputSchema` is what the operation declares, restricted by `io:output`; an `output` that is not
an object is stated as the `result` of one. An operation's `output` is optional and normalizes to
`{}`, which describes nothing, and none is stated for it — an application that wants the schema
declares the operation's `output`.

An operation that refuses answers a result with `isError: true` carrying its code, not an error
of the protocol: it is something a model reads and may correct itself by.

### Octets

A method that answers octets — an entry [`octets:get`](octets.md#octetsget) reads — answers one
content block, by the entry's type:

| `content-type` | content                                                 |
| -------------- | ------------------------------------------------------- |
| `image/*`      | `{ type: image, mimeType, data }`                       |
| `audio/*`      | `{ type: audio, mimeType, data }`                       |
| any other      | `{ type: resource, resource: { uri, mimeType, blob } }` |

`data` and `blob` are the entry, base64, and `uri` names it; it is not promised to be an address a
client can read. No type is refused: which a client renders is the client's to decide. The result
has no `structuredContent`, and the tool states no `outputSchema`.

The call reads the entry the route names — the one `GET` of the same path reads — and an entry
that is not there is `isError: true`.

No size is refused, and the entry is held whole while the result is written. A model reads what
the method serves, so a method that serves originals larger than a model needs to see declares
the variant a call reads.

### `mcp:variant`

A suffix of the path a tool call is made at:

```yaml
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

A call to `pots._id.photo._photo.GET` with `{ id, photo }` reads `/pots/<id>/photo/<photo>.1200x1200.webp`,
which a storage that serves variants by path — see
[Cloudinary](../../storages/readme.md#cloudinary) — answers with the variant. `GET` of the route
reads the original as it did.

```yaml
content:
  - type: image
    mimeType: image/webp
    data: UklGR…
```

The route ends in a variable, and the suffix holds no `/`, `?` or `#`; otherwise the deploy fails.
It is inherited as every directive is, and the nearer one wins.

## Two revisions

Both are answered from one endpoint that remembers nothing between requests.
[`2026-07-28`](https://modelcontextprotocol.io/specification/2026-07-28) carries the version and
the client's capabilities in every request; `2025-11-25` opens with `initialize`. Which one a
request is, is read from `MCP-Protocol-Version`, or from
`_meta['io.modelcontextprotocol/protocolVersion']` where the header is absent; `initialize` is one
by itself, and a request naming no version is of a revision that sent none.

| method                      |                                                                            |
| --------------------------- | -------------------------------------------------------------------------- |
| `server/discover`           | what is served, and who serves it                                          |
| `tools/list`                | every tool this caller may reach, in a stable order                        |
| `tools/call`                | the call the tool is                                                       |
| `initialize`                | the same as `server/discover`, in the shape a client of `2025-11-25` reads |
| `notifications/initialized` | `202`, and nothing done                                                    |
| `ping`                      | `{}`                                                                       |

`POST` only, one message per request; `GET` and `DELETE` are `405`. An `Mcp-Session-Id` is ignored
and none is minted, a `Last-Event-ID` is ignored, and `accept` is negotiated as everywhere else.

Of the modern revision, `MCP-Protocol-Version` and `Mcp-Method` are required, and `Mcp-Name` for a
`tools/call`; each must say what the body says. `_meta` states the protocol version and the client's
capabilities. Every result carries `resultType` and names the server in its own `_meta`, and a
`server/discover` or a `tools/list` carries how long it may be held: half an hour, `public` for the
first and `private` for the second, which is filtered by the identity that asked.

Neither `listChanged` nor a subscription is declared: both are a stream held open, and this endpoint
holds none.

## Authorization

The endpoint is a protected resource, and an application advertises it as one:

```yaml
exposition:
  oauth:
    authorize: https://app.example.com/oauth/authorize
    resources: ['/.mcp']
```

Its RFC 9728 document is then read at `/.well-known/oauth-protected-resource/.mcp`, and the
canonical URI of the resource is `https://api.example.com/.mcp`. See [OAuth](oauth.md).

A [host of its own](#a-host-of-its-own) is a resource without being named in `resources`: its
document is read at `/.well-known/oauth-protected-resource` of that host, the canonical URI is the
host's origin, and the authorization server it names is the authority's issuer. The host serves no
authorization server metadata — that is read from the issuer it names. A token the client asked for
with `resource` of that origin is admitted there and refused at every other host, see
[Audience](oauth.md#audience).

A request without a credential is `401`, carrying the challenge that names that document — which is
where the flow starts. A token the client asked for with that `resource` is admitted here and
refused at another entry, see [Audience](oauth.md#audience). A call the identity is not authorized
to make is `403` with `error="insufficient_scope"`. Each tool is authorized as the resource it is,
against the path and the verb its name states.

A route that is [`anonymous`](access.md#anonymous) is reached here whatever the client presented:
the rule that refuses a credentialed request is about a cacheable reply, and what a tool answers is
not one. So a resource that is public over HTTP is a public tool, and nothing in a manifest has to
say it twice.

## What refuses

|          |                                                        |
| -------- | ------------------------------------------------------ |
| `-32700` | the body is not readable                               |
| `-32600` | the body is not one JSON-RPC message                   |
| `-32601` | no method of that name, at `404`                       |
| `-32602` | the arguments do not fit, or `_meta` states too little |
| `-32603` | anything the gateway did not mean to answer            |
| `-32020` | a header says one thing and the body another           |
| `-32022` | a revision neither served, naming both                 |

The codes MCP reserves for itself are `-32020` to `-32099`, and it has an implementation use none of
`-32000` to `-32019` — which is where [JSON-RPC](rpc.md#what-refuses) has this gateway's own, so none
of those is answered here.

## References

- [The specification](https://modelcontextprotocol.io/specification/2026-07-28)
- [JSON-RPC](rpc.md), where a procedure gets its name
- [Introspection](introspection.md), which is what a tool's schemas are
- [Features](../features/mcp.feature)
