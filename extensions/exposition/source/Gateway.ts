import { setTimeout } from 'node:timers/promises'
import { console } from 'openspan'
import { Connector } from '@toa.io/core'
import type { bindings } from '@toa.io/core/types'
import * as http from './HTTP/index.ts'
import { DISCOVERY, MCP, RPC } from '@toa.io/definitions/extensions.exposition'
import { rethrow } from './exceptions.ts'
import { decide } from './Branch.ts'
import { DECIDED, publish } from './diagnostics.ts'
import { describing } from './Introspection.ts'
import { Explorer, looking } from './Discovery/index.ts'
import type { Interception } from './Interception.ts'
import type { Dispatcher } from './RPC/index.ts'
import type { Server } from './MCP/index.ts'
import type {
  DirectiveFactory,
  Method,
  Node,
  Parameter,
  Tree,
  Match
} from './RTD/index.ts'
import type { Label } from './discovery.ts'
import type { Branch, Exposed } from './Branch.ts'

export class Gateway extends Connector {
  private readonly broadcast: Broadcast
  private readonly tree: Tree
  private readonly interceptor: Interception
  private readonly directives: DirectiveFactory

  /** JSON-RPC is served only where the annotation asked for it. */
  private readonly dispatcher: Dispatcher | null

  /** And the same of MCP. */
  private readonly mcp: Server | null

  /** The tree, for every route at once. Served always, and so not nullable. */
  private readonly explorer: Explorer
  private readonly branches = new Map<string, Exposed>()
  private lastMerge = 0
  private widestGap = 0
  private lastPing = 0
  private stopped = false
  private resolveFirstMerge: (() => void) | null = null

  /** How a call of several a request carries is routed, made once rather than for every request. */
  private readonly routing: http.Processor = async (call) => await this.route(call)

  // eslint-disable-next-line max-params
  public constructor(
    broadcast: Broadcast,
    tree: Tree,
    interception: Interception,
    directives: DirectiveFactory,
    dispatcher: Dispatcher | null,
    mcp: Server | null
  ) {
    super()

    this.broadcast = broadcast
    this.tree = tree
    this.interceptor = interception
    this.directives = directives
    this.dispatcher = dispatcher
    this.mcp = mcp
    this.explorer = new Explorer(tree, mcp)

    this.depends(broadcast)
  }

  public async process(context: http.Context): Promise<http.OutgoingMessage> {
    const interception = await this.interceptor.intercept(context)

    if (interception !== null) return interception

    // the route of a plain request that presents a credential is found first: what its
    // method declares may say the credential is not the gateway's to read
    const match =
      context.request.headers.authorization !== undefined && this.plain(context)
        ? this.find(context)
        : null

    const method =
      match === null ? undefined : methodOf(match.node, context.request.method)

    // request-scoped, before anything is called: this is where a credential is read
    await this.directives.preflight(context, method?.directives).catch(rethrow)

    const response = await this.endpoint(context, match)

    // request-scoped, on whatever is going back: this is where a credential is re-issued
    await this.directives.depart(context, response).catch(rethrow)

    return response
  }

  /**
   * What answers the request: a pinned endpoint that makes calls of its own, or the route
   * the path names.
   */
  private async endpoint(
    context: http.Context,
    match: Match | null = null
  ): Promise<http.OutgoingMessage> {
    // a host given to a model is an address with one meaning: the endpoint, and nothing else
    if (this.mcp !== null && this.mcp.hosted(context.url.host)) {
      if (context.url.pathname !== '/') throw new http.NotFound('Route not found')

      return await this.mcp.process(context, this.routing)
    }

    if (this.dispatcher !== null && context.url.pathname === RPC)
      return await this.dispatcher.dispatch(context, this.routing)

    if (this.mcp !== null && context.url.pathname === MCP)
      return await this.mcp.process(context, this.routing)

    // the page under this prefix is an interceptor's, and has already answered
    if (context.url.pathname === DISCOVERY || context.url.pathname === DISCOVERY + '/')
      return await this.explorer.process(context)

    // a browser that asked for the trunk of an API is looking for the page, and where the
    // application answers there itself, that is what answers
    if (context.url.pathname === '/' && !this.serves(context)) {
      const page = looking(context)

      if (page !== null) return page
    }

    return await this.route(context, match)
  }

  /** Whether a request is to a route of the tree, rather than to an endpoint served beside it. */
  private plain(context: http.Context): boolean {
    const { pathname } = context.url

    return (
      !(this.mcp !== null && this.mcp.hosted(context.url.host)) &&
      !(this.dispatcher !== null && pathname === RPC) &&
      !(this.mcp !== null && pathname === MCP) &&
      pathname !== DISCOVERY &&
      pathname !== DISCOVERY + '/'
    )
  }

  /** Whether the application serves the trunk with the verb the request was made with. */
  private serves(context: http.Context): boolean {
    const match = this.tree.match('/')

    return match !== null && context.request.method in match.node.methods
  }

  /**
   * One call: everything that needs a node. A request makes one of these, and a request
   * that carries several calls makes one per call.
   */
  private async route(
    context: http.Context,
    found: Match | null = null
  ): Promise<http.OutgoingMessage> {
    const { node, parameters, route } = found ?? this.match(context)

    if (context.request.method === 'OPTIONS')
      return await this.explain(context, node, parameters)

    const method = methodOf(node, context.request.method)

    if (method === undefined) throw new http.MethodNotAllowed()

    const interruption = await method.directives
      .precall(context, parameters)
      .catch(rethrow)
    const response =
      interruption ?? (await this.call(method, context, parameters, route))

    await method.directives.settle(context, response).catch(rethrow)

    return response
  }

  protected override async open(): Promise<void> {
    await this.discover()

    // what is served besides the tree, so that turning one on can be seen to have worked
    const pinned: string[] = []

    if (this.dispatcher !== null) pinned.push(RPC)

    if (this.mcp !== null) pinned.push(MCP)

    console.info('Gateway started', {
      endpoints: pinned.length === 0 ? 'none' : pinned.join(' ')
    })
  }

  /**
   * Both of these reach into components, and a dependency is torn down only once this has
   * returned — where `dispose` runs after every one of them already has. The throttling
   * ticker firing in between calls an endpoint that has just been unbound, and reports the
   * refusal as a failure to reconcile.
   */
  protected override async close(): Promise<void> {
    this.stopped = true

    this.tree.dispose()
  }

  protected override dispose(): void {
    console.info('Gateway is closed')
  }

  private match(context: http.Context): Match {
    const match = this.find(context)

    if (match === null) {
      // the route may be missing because an expose has been lost
      this.reping()

      throw new http.NotFound('Route not found')
    }

    return match
  }

  /** The route a request is served by, where the tree has one, forwarded where it says so. */
  private find(context: http.Context): Match | null {
    const match = this.tree.match(context.url.pathname)

    if (match === null) return null

    // what the request is measured under, now that it is known to be a route and not a URL
    context.labels.route = match.route

    if (match.node.forward === null) return match

    const destination = match.node.forward.replace(/\/:([^/]+)/g, (_, name) => {
      const value = match.parameters.find((parameter) => parameter.name === name)?.value

      if (value === undefined) throw new Error(`Forwarded parameter '${name}' not found`)

      return `/${value}`
    })

    const forward = this.tree.match(destination)

    if (forward === null) throw new Error('Forwarded route not found')

    // the request is served by where it was forwarded to, so that is what it measures
    context.labels.route = forward.route

    return forward
  }

  private async call(
    method: Method,
    context: http.Context,
    parameters: Parameter[],
    route: string
  ): Promise<http.OutgoingMessage> {
    // `**` is the rest of the path, which is a path of its own and reads the same either way;
    // a wildcard route is matched to the end, so where there is one it is the last segment
    if (
      context.url.pathname[context.url.pathname.length - 1] !== '/' &&
      !route.endsWith('/**')
    )
      throw new http.NotFound('Trailing slash is required')

    // a route that states what it produces has answered the request's `accept` itself
    if (context.encoder === null && context.answers === undefined)
      throw new http.NotAcceptable()

    if (method.endpoint === null) throw new http.MethodNotAllowed()

    return (await method.endpoint
      .call(context, parameters)
      .catch(rethrow)) as http.OutgoingMessage
  }

  private async explain(
    context: http.Context,
    node: Node,
    parameters: Parameter[]
  ): Promise<http.OutgoingMessage> {
    const { described, methods } = await node.explain(describing(context), parameters)
    const verbs = Object.keys(methods)

    // what a caller may not use is not a resource to them, and describing it would be the leak
    if (verbs.length === 0 && Object.keys(node.methods).length > 0)
      throw new http.Forbidden()

    // what the resource is, beside the methods it serves; a verb is upper case and cannot
    // collide with either key
    return {
      body: { ...described, ...methods },
      headers: new Headers({ allow: verbs.join(', ') })
    }
  }

  private async discover(): Promise<void> {
    const first = new Promise<void>((resolve) => {
      this.resolveFirstMerge = resolve
    })

    await this.broadcast.receive<Branch>('expose', this.merge.bind(this))

    void this.knock()

    await this.settled(first)
  }

  /**
   * A single ping is enough only if every tenant is listening by then, which is
   * not the case while the deployment is still rolling out.
   */
  private async knock(): Promise<void> {
    for (const delay of KNOCK_DELAYS) {
      if (this.stopped) return

      if (delay > 0) await setTimeout(delay, undefined, { ref: false })

      await this.ping()
    }
  }

  private async ping(): Promise<void> {
    if (this.stopped) return

    this.lastPing = Date.now()

    await this.broadcast
      .transmit<null>('ping', null)
      .catch((exception: Error) =>
        console.error('Discovery ping failed', { message: exception.message })
      )
  }

  private reping(): void {
    if (Date.now() - this.lastPing < PING_COOLDOWN) return

    void this.ping()
  }

  private async settled(first: Promise<void>): Promise<void> {
    const deadline = Date.now() + SETTLE_TIMEOUT
    const abort = new AbortController()

    // an uncancelled timer keeps the process alive long after the race is won
    await Promise.race([
      first,
      setTimeout(SETTLE_TIMEOUT, undefined, { signal: abort.signal })
    ])
      .finally(() => {
        abort.abort()
      })
      .catch(() => {})

    if (this.lastMerge === 0) {
      console.warn('Discovery timed out waiting for the first expose')

      return
    }

    while (Date.now() - this.lastMerge < this.quiet()) {
      if (Date.now() >= deadline) break

      await setTimeout(SETTLE_POLL)
    }
  }

  /**
   * How long the branches must stay quiet before discovery counts as settled.
   *
   * Every tenant of a local composition answers the first ping at once, so a short window
   * is enough; a rolling deployment brings them up seconds apart, and the window grows with
   * the widest gap seen so far to keep waiting for the ones still starting.
   */
  private quiet(): number {
    const adaptive = this.widestGap * SETTLE_QUIET_FACTOR

    return Math.min(Math.max(adaptive, SETTLE_QUIET_MIN), SETTLE_QUIET_MAX)
  }

  private merge(branch: Branch): void {
    const id = branch.namespace + '.' + branch.component

    try {
      this.expose(id, branch)
    } finally {
      publish(DECIDED, { id, timestamp: branch.timestamp })
    }
  }

  private expose(id: string, branch: Branch): void {
    const attributes = {
      namespace: branch.namespace,
      component: branch.component,
      version: branch.version
    }

    const exposed = this.branches.get(id)

    if (exposed !== undefined)
      switch (decide(exposed, branch)) {
        // rebuilding an identical branch would only tear down its live endpoints
        case 'refresh':
          this.tree.refresh(exposed.nodes)
          console.trace('Branch refreshed', attributes)

          return

        case 'superseded':
          console.debug('Branch superseded', {
            ...attributes,
            timestamp: branch.timestamp,
            exposed: exposed.timestamp
          })

          return
      }

    let nodes: Node[]

    try {
      nodes = this.tree.merge(branch.node, branch)
    } catch (exception: unknown) {
      const message = exception instanceof Error ? exception.message : 'Unknown error'

      console.error('Branch merge exception', { message, ...attributes })

      return
    }

    this.branches.set(id, {
      version: branch.version,
      routes: branch.routes,
      timestamp: branch.timestamp,
      nodes
    })

    if (this.lastMerge !== 0)
      this.widestGap = Math.max(this.widestGap, Date.now() - this.lastMerge)

    this.lastMerge = Date.now()
    this.resolveFirstMerge?.()
    this.resolveFirstMerge = null

    console.info('Branch merged', attributes)
  }
}

export type Broadcast = bindings.Broadcast<Label>

const SETTLE_QUIET_MIN = 500
const SETTLE_QUIET_MAX = 10_000
const SETTLE_QUIET_FACTOR = 2
const SETTLE_TIMEOUT = 30_000
const SETTLE_POLL = 50
const KNOCK_DELAYS = [0, 500, 1000, 1500]
const PING_COOLDOWN = 5_000

/** The method of a node a verb is served by: `HEAD` by `GET` where the node has no `HEAD`. */
function methodOf(node: Node, verb: string): Method | undefined {
  if (verb in node.methods) return node.methods[verb]

  if (verb === 'HEAD') return node.methods.GET

  return undefined
}
