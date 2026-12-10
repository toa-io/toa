# JSON-RPC

An application annotates it, and every resource it exposes answers as a procedure as well.

```yaml
exposition:
  rpc:
    batch: 32
```

Without it `/.rpc` is a path like any other, and nothing answers there. The path is fixed:
one an application could choose is one it could collide with a route of its own.

## The name

A procedure is an RTD method — a node and a verb — and its name is the route template with a
variable marked by a leading `_` and the verb as the last segment, joined by `.`.

The separator is `.` and not `/` because a name is a tool's name too, and
[MCP](mcp.md) names the characters one may hold: letters, digits, `_`, `-` and `.`. A client that
receives one outside that set may refuse the tool, and one that accepts it rewrites what it shows
a model — so what is published has to be spellable as it stands.

| route                        | verb   | method                           |
| ---------------------------- | ------ | -------------------------------- |
| `/pots`                      | `GET`  | `pots.GET`                       |
| `/pots`                      | `POST` | `pots.POST`                      |
| `/pots/:id`                  | `GET`  | `pots._id.GET`                   |
| `/identity/tokens/:identity` | `POST` | `identity.tokens._identity.POST` |
| `/files/**`                  | `GET`  | `files.__.GET`                   |
| `/`                          | `GET`  | `GET`                            |

The verb is always the last segment, so `/pots/GET` answering `POST` is `pots.GET.POST` and
`/pots` answering `GET` is `pots.GET`. Nothing is declared to make a name: a re-mounted route is
a renamed procedure, because the name is the address.

## What has a name

A segment is addressed where it holds only `A-Z`, `a-z`, `0-9` and `-`. `_` is the name's own,
marking a variable, and `__` the rest of a path; `.` is what divides one segment from the next.

A route with a segment holding anything else — a `.`, a `_`, a `*`, a variable that is not one
word — has no name. It is served over HTTP as it always was; what it loses is the address, so
`/.rpc` cannot call it. Each is said once at startup, naming the route and the segment.

```
Route cannot be addressed as a procedure  route=/pots/v1.0 segment=v1.0
```

## The parameters

`params` is by name, and carries what a request carries.

A key the template names is a route variable, and is taken by the path. `query` is the
querystring. Whatever is left is the body.

```json
{ "jsonrpc": "2.0", "id": 1, "method": "pots._id.GET", "params": { "id": "a1b2" } }
```

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "pots.POST",
  "params": { "title": "Kettle", "volume": 1.7 }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "pots.GET",
  "params": { "query": { "criteria": "volume=gt=1", "limit": 10 } }
}
```

The querystring has a name of its own because an operation's input is free to have an `id` or
a `limit`, and the two would otherwise be one object. An operation whose input has a property
named `query` cannot be called with one.

A variable stands for a single segment, so its value may not contain `/`, `?` or `#`. `__`
stands for the rest of the path and may contain `/`; its value is read under the name `**`,
which is what the RTD calls it wherever else it is read. It is the end of the path as it is: no
slash is added after it, so `{"**": "docs/"}` reaches the operation as `docs/`.

## What answers

The reply is the operation's, restricted by the same [`io:output`](io.md) as the resource's,
and encoded as the request's `accept` asks. A call that returned nothing answers `result: null`
— JSON-RPC has no 404, and nothing went wrong.

A call with no `id` is a notification: it runs and answers nothing, and a request carrying only
notifications answers `204`.

## Several at once

A request may carry an array of calls instead of one, and answers an array of what they
answered — shorter than what it was given, where some were notifications.

```json
[
  { "jsonrpc": "2.0", "id": 1, "method": "pots._id.GET", "params": { "id": "a1b2" } },
  { "jsonrpc": "2.0", "method": "pots._id.DELETE", "params": { "id": "c3d4" } }
]
```

They run one after another, in the order given. `batch` is how many one request may carry, 32
where the annotation does not say: a request is one authentication and one reply however many
calls it makes, so what a caller may ask for at once is bounded.

## What refuses

The whole request is refused, with a status, when it is not a request this endpoint serves: a
verb other than `POST` is `405`, an unreadable body is `400`, and an array that is empty or
longer than `batch` is `400`.

A call that is not one — a version it does not state, a method it does not name — is answered
to nobody: `id` is `null`, because nothing about it is trustworthy enough to answer to.

A credential is the request's, so a call cannot be refused for one: a request that presents
none where the procedure requires one is `401`, and carries the challenge that says where to
authenticate.

Everything else a call runs into is a value, at `200`, because the request itself succeeded.

|          |                                                    |
| -------- | -------------------------------------------------- |
| `-32601` | no route of that name, or no such verb on it       |
| `-32602` | a variable is missing, or a query is not one       |
| `-32000` | the identity is not authorized to make this call   |
| `-32001` | the operation refused, its own code in `data.code` |
| `-32603` | anything the gateway did not mean to answer        |
| `-32002` | the request carries more calls than `batch`        |

The first five codes JSON-RPC states mean the same to every client. `-32000` and `-32001` are
this gateway's, from the block the specification reserves and leaves empty, so
`-32001` says only that an operation refused — `data.code` is the code that operation declares
in its manifest, and is what a caller reads.

## Authorization

A procedure is authorized as the resource is, against the path and the verb its name states.
A token restricted to `/pots/:id/` for `GET` authorizes `pots._id.GET` and nothing else,
whichever way the call arrives.

[`anonymous`](access.md#anonymous) is the one directive that reads a call differently from a
request: it admits one whatever the request presented, because what refuses a credentialed request
is that the reply would not be cacheable, and what a call answers is not a reply.

## What has no procedure

`map:buffer` reads the request, and a call is not the request. A resource that declares it
answers over HTTP alone.
