import { Readable } from 'node:stream'
import * as http from '../HTTP/index.ts'
import { fork } from '../RPC/Context.ts'
import { address, name, split } from '../RPC/names.ts'
import { METHOD_NOT_FOUND, failure, refusal, response } from './errors.ts'
import { annotations, input, output, structured } from './schema.ts'
import { FAMILY, MCP, type Directive as Declaration } from '../directives/mcp/index.ts'
import { describing } from '../Introspection.ts'
import { variables } from '../RTD/segment.ts'
import type * as RTD from '../RTD/index.ts'
import type { Tree } from '../RTD/index.ts'
import type { Content, Params, Result, Tool } from './types.ts'

/**
 * Every method this caller may reach that is published as a tool, named as the procedure
 * it is.
 *
 * A method is a tool where it says so with `mcp:tool`, and a default denies: a tree holds
 * what an application serves, and most of it is machinery a model has no business reading.
 * What a caller may then do with one is what `auth` says. The tree is walked once and each
 * method describes itself, which is where that is decided and where `io` and `map` say what
 * may be sent.
 *
 * Sorted, because the revision asks for an order a client can cache on.
 */
export async function list(tree: Tree, request: http.Context): Promise<Tool[]> {
  /*
   * A description, not the request asking. What refuses a credentialed request at an
   * `anonymous` route does not refuse the call a tool makes, and a list that says otherwise
   * disagrees with what `tools/call` then does.
   */
  const context = describing(request)
  const tools: Tool[] = []

  for (const { node, method, tool } of await published(tree)) {
    // a branch that has expired is not walked, and what it published is not served either
    if (Date.now() >= node.expiration) continue

    if (await method.directives.admits(context)) tools.push(tool)
  }

  return tools
}

/**
 * What the tree publishes, in the order a client reads it, whoever is asking: what a tool is
 * said to be is the route's and not the caller's, and the only thing a caller decides is
 * whether it is told of one at all.
 *
 * Built once per tree — a merged branch drops it — so a `tools/list` describes the tree once
 * and then answers from what it described.
 */
async function published(tree: Tree): Promise<Published[]> {
  return await tree.derived(TOOLS, async () => {
    const tools: Published[] = []

    for (const { segments, verb, method, node } of tree.walk()) {
      if (!MCP.published(method.directives.declared<Declaration>(FAMILY))) continue

      const named = name(segments, verb)

      // a route a name cannot spell is a route nothing addresses, here or at `/.rpc`
      if (named === null) continue

      const params = variables(segments)
      const introspection = await method.describe(params)

      // a method hidden is hidden from every answer, this one included
      if (introspection === null) continue

      const described = introspection.description
      const schema = output(introspection)
      const hints = annotations(verb, introspection)

      // in the order the revision documents one, which is the order it is read in
      const tool: Tool = {
        name: named,
        ...(introspection.title === undefined ? {} : { title: introspection.title }),
        ...(described === undefined ? {} : { description: described }),
        inputSchema: input(
          introspection,
          params.map((param) => param.name),
          method.endpoint?.selection() ?? null
        ),
        ...(schema === undefined ? {} : { outputSchema: schema }),
        ...(hints === undefined ? {} : { annotations: hints })
      }

      tools.push({ node, method, tool })
    }

    // sorted, because the revision asks for an order a client can cache on
    return tools.sort((one, other) => (one.tool.name < other.tool.name ? -1 : 1))
  })
}

interface Published {
  node: RTD.Node
  method: RTD.Method
  tool: Tool
}

/**
 * The call the tool is. Its arguments are the procedure's parameters, taken apart the way a
 * request carries them, and what answers is the same `route` an ordinary request goes to.
 *
 * A name that is not a published tool is answered as no tool at all, whether or not a route
 * would have taken it: what an application did not publish is not reachable here by guessing
 * its name. What the caller may then do with one that is published is still `auth`'s to say.
 */
export async function call(scope: Scope, named: string, args: Params): Promise<Result> {
  const method = served(scope.tree, named)

  if (method === null)
    throw new http.NotFound(
      response(
        null,
        failure(METHOD_NOT_FOUND, `'${named}' is not a tool this server publishes`)
      )
    )

  const { path, verb, variables } = address(named, args)
  const { query, input: body } = split(args, variables)

  // the variant a model is given, at the path a storage serves it by: a suffix of the last
  // segment, which is a variable, before the slash every call's path ends with
  const variant = MCP.variant(method.directives.declared<Declaration>(FAMILY))
  const target = variant === null ? path : path.slice(0, -1) + variant + '/'
  const clone = fork(scope.context, target, verb, query, body)

  try {
    const message = await scope.route(clone)

    // what `io:output` restricts, over this call's reply rather than the envelope
    await http.shape(clone, message)

    return await result(message, clone.url)
  } catch (exception) {
    /*
     * What the route made of this call is a value a model reads and may correct itself by:
     * an operation that refused, an argument `io:input` would not take, a record that is
     * not there, an identity `auth` would not let it act on. A credential is none of those
     * — that is the client's to fix and not the model's, so it is answered as it is — and
     * neither is a fault of this server, which is a protocol error and stays one.
     */
    if (
      exception instanceof http.ClientError &&
      !(exception instanceof http.Unauthorized)
    )
      return { content: [{ type: 'text', text: refusal(exception) }], isError: true }

    throw exception
  }
}

/** Everything a call needs that is not the call: the request it is of, and what answers it. */
export interface Scope {
  context: http.Context
  route: http.Processor
  tree: Tree
}

/**
 * The method the tree publishes as a tool by this name, or nothing where it publishes none.
 * What `auth` makes of the caller is not asked here — the declaration is the route's and does
 * not vary by who is calling, and the call that follows is authorized as any request to that
 * route is.
 */
function served(tree: Tree, named: string): RTD.Method | null {
  const names = tree.derived(NAMES, () => {
    const names = new Map<string, Mount | null>()

    for (const { segments, verb, method, node } of tree.walk()) {
      const tool = name(segments, verb)

      // the first mount of a name is the one a call would reach, as `match` tries them;
      // one that publishes nothing takes the name all the same
      if (tool !== null && !names.has(tool))
        names.set(
          tool,
          MCP.published(method.directives.declared<Declaration>(FAMILY))
            ? { node, method }
            : null
        )
    }

    return names
  })

  const mount = names.get(named)

  // a branch that has expired publishes nothing, as it answers nothing
  if (mount === undefined || mount === null || Date.now() >= mount.node.expiration)
    return null

  return mount.method
}

interface Mount {
  node: RTD.Node
  method: RTD.Method
}

async function result(message: http.OutgoingMessage, url: URL): Promise<Result> {
  const body: unknown = message.body

  if (body instanceof Readable) return { content: [await octets(body, message, url)] }

  if (body === undefined || body === null) return { content: [] }

  return {
    content: [{ type: 'text', text: JSON.stringify(body) }],
    structuredContent: structured(body)
  }
}

/**
 * Octets as the block MCP defines for their type. None is refused for being one: which a client
 * renders is the client's to decide, as which a browser renders is the browser's. The result is
 * a value the negotiated encoder writes whole, so the entry is read whole first.
 */
async function octets(
  stream: Readable,
  message: http.OutgoingMessage,
  url: URL
): Promise<Content> {
  const mimeType = message.headers?.get('content-type') ?? 'application/octet-stream'
  const chunks: Buffer[] = []

  for await (const chunk of stream) chunks.push(Buffer.from(chunk as Uint8Array))

  const data = Buffer.concat(chunks).toString('base64')
  const type = mimeType.slice(0, mimeType.indexOf('/')).toLowerCase()

  if (type === 'image' || type === 'audio') return { type, mimeType, data }

  // the address the call was routed to names the entry; it is not promised to be one to read
  return { type: 'resource', resource: { uri: url.href, mimeType, blob: data } }
}

const TOOLS = 'mcp:tools'
const NAMES = 'mcp:names'
