import { match } from 'matchacho'
import { console } from 'openspan'
import { Minimatch } from 'minimatch'
import * as http from '../../HTTP/index.ts'
import { Anonymous } from './Anonymous.ts'
import { Id } from './Id.ts'
import { Role } from './Role.ts'
import { Rule } from './Rule.ts'
import { Incept } from './Incept.ts'
import { Assert } from './Assert.ts'
import { Echo } from './Echo.ts'
import { Refresh } from './Refresh.ts'
import { Scheme } from './Scheme.ts'
import { Delegate } from './Delegate.ts'
import { Federation } from './Federation.ts'
import { Anyone } from './Anyone.ts'
import { Input, type Declaration } from './Input.ts'
import { Transfer } from './Transfer.ts'
import { split } from './split.ts'
import { PRIMARY, UNRECOGNIZED, providers as providersOf } from './schemes.ts'
import { ATOM_GROUP } from '@toa.io/definitions/extensions.exposition'
import { Quotas, Sync } from '../io/lib/throttle/index.ts'
import { Keys } from '../io/lib/throttle/Keys.ts'
import type { Output } from '../../io.ts'
import type { Introspection } from '../../Introspection.ts'
import type { Component } from '@toa.io/core'
import type { Remotes } from '../../Remotes.ts'
import type { Parameter, DirectiveFamily } from '../../RTD/index.ts'
import type { Host } from '../../Factory.ts'
import type {
  AuthenticationResult,
  Ban,
  Directive,
  Discovery,
  Extension,
  Identity,
  Context,
  Remote,
  Components
} from './types.ts'

export class Authorization implements DirectiveFamily<Directive, Extension> {
  public readonly depends: string[] = ['Vary']
  public readonly name: string = 'auth'
  public readonly mandatory: boolean = true

  private readonly components: Components = {}
  private readonly discovery = {} as unknown as Discovery
  private tokens: Component | null = null
  private bans: Component | null = null

  /** Failed authentications per address, reconciled with the other gateways. */
  private meter: Quotas | null = null
  private sync: Sync | null = null

  public mount(host: Host, options: http.Options): void {
    this.sync?.dispose()
    this.sync = null
    this.meter = null

    const bouncer = options.bouncer

    // keyed by address, which is the deployment's to name, so off until it is set
    if (bouncer === undefined) return

    this.meter = new Quotas({
      keys: Keys.create([{ method: 'ip', options: BOUNCER }]),
      requests: bouncer.attempts ?? ATTEMPTS,
      interval: (bouncer.interval ?? INTERVAL) * 1000,
      conditional: true, // charged on a rejection, not on a check
      name: METER
    })

    this.sync = new Sync(host.atom(ATOM_GROUP))
    this.sync.register(this.meter)
  }

  public dispose(): void {
    this.sync?.dispose()
  }

  public create(name: string, value: any, remotes: Remotes): Directive {
    if (!(name in constructors))
      throw new Error(`Directive 'auth:${name}' is not implemented`)

    const Class = constructors[name]

    for (const name of REMOTES)
      this.discovery[name] ??= remotes.discover('identity', name)

    return match(
      Class,
      Role,
      () => new Role(value as string | string[], this.discovery.roles),
      Rule,
      () => new Rule(value as Record<string, string>, this.create.bind(this)),
      Input,
      () => new Input(value as Declaration[], this.create.bind(this)),
      Incept,
      () => new Incept(value as string, this.discovery),
      Delegate,
      () => new Delegate(value as string, this.discovery.roles),
      Refresh,
      () => new Refresh(this.discovery),
      () => new Class(value)
    )
  }

  public arrange(directives: Directive[]): void {
    // a method that admits whoever presents a credential not its own has nothing else of `auth`
    // to decide, its own or inherited: what else is asked could admit a procedure it refuses
    const transfer = directives.find((directive) => directive instanceof Transfer)

    if (transfer !== undefined) directives.splice(0, directives.length, transfer)

    directives.sort((a, b) => (a.priority ?? 1) - (b.priority ?? 1))
  }

  /**
   * Authentication: who the credential names, if one is presented. A credential belongs to
   * the request, so it is read once however many calls the request carries.
   */
  public preflight(context: Context, directives?: Directive[]): void | Promise<void> {
    // a request without a credential is anonymous, and answered without waiting for anything
    if (context.request.headers.authorization === undefined) {
      context.identity = null

      return
    }

    // a credential the method transfers is not the gateway's: no provider is asked of it, and
    // a rejection it would have earned is not counted against the address
    if (directives?.some((directive) => directive instanceof Transfer) === true) {
      context.identity = null

      return
    }

    return this.authenticate(context)
  }

  private async authenticate(context: Context): Promise<void> {
    context.identity = await this.resolve(context)

    // the outer request, not a procedure it forks: `aud` is where this credential may
    // appear, and a tool call is still the request to `/.mcp`
    if (
      context.identity?.aud !== undefined &&
      !audience(context.identity.aud, context.url)
    )
      throw new http.Unauthorized()
  }

  /** Authorization: whether that identity may make this call, which every call asks anew. */
  public async precall(
    directives: Directive[],
    context: Context,
    parameters: Parameter[]
  ): Promise<Output> {
    // `auth:incept` reads the identity out of the reply at settle, so the reply reaches the
    // gateway as values rather than as the bytes it would otherwise pass on
    if (directives.some((directive) => directive instanceof Incept)) context.reads = true

    for (const directive of directives) {
      const allow = await directive.authorize(context.identity, context, parameters)

      if (allow)
        if (this.permitted(context)) return directive.reply?.(context) ?? null
        else throw new http.Forbidden()
    }

    if (context.identity === null) throw new http.Unauthorized()
    else throw new http.Forbidden()
  }

  /**
   * The same disjunction as `precall`, over what can be told without a request. A method no
   * directive admits, and none is undecided about, is not this caller's to be told about.
   *
   * A permission is matched against a path, and a description is not a request to one, so
   * `permits` has no say here. The call it describes is still checked, which is where a
   * token's permissions belong.
   */
  public async admits(directives: Directive[], context: Context): Promise<boolean> {
    let untold = false

    for (const directive of directives) {
      const admits = await directive.admits?.(context.identity, context)

      if (admits === undefined) {
        untold = true

        continue
      }

      if (admits) return true
    }

    return untold
  }

  /**
   * What the directives fill in of what the method says about itself. A pass of its own,
   * and not the caller's: admission is a disjunction and stops at the first that admits,
   * while what the directives fill is not any one of them's to state alone — and what it
   * fills is filled from whoever calls, which is what a caller may not send for itself.
   */
  public explain(directives: Directive[], introspection: Introspection): Introspection {
    for (const directive of directives)
      introspection = directive.describe?.(introspection) ?? introspection

    return introspection
  }

  /** Only what a directive leaves pending is waited for, and most routes have none that settle. */
  public settle(
    directives: Directive[],
    context: Context,
    response: http.OutgoingMessage
  ): void | Promise<void> {
    let pending: Array<Promise<void>> | null = null

    for (const directive of directives) {
      const settling = directive.settle?.(context, response)

      if (settling instanceof Promise) (pending ??= []).push(settling)
    }

    if (pending !== null) return all(pending)
  }

  /**
   * Re-issuing a credential, and refusing a ban, are the request's business: the header
   * carries one token however many calls were made, and a ban refuses all of them.
   */
  public async depart(context: Context, response: http.OutgoingMessage): Promise<void> {
    const identity = context.identity

    if (identity === null) return

    if (identity.provider === PRIMARY && !identity.refresh) return

    // resolving already asked, for any provider but the primary
    if (context.vetted !== true && (await this.banned(identity)))
      throw new http.Unauthorized()

    // a token carries the roles it was issued with, and the refresh is where they are read again;
    // any other scheme has just read them, unless a Role directive already did
    if (identity.provider === PRIMARY)
      identity.roles = await Role.get(identity, this.discovery.roles)
    else identity.roles ??= await Role.get(identity, this.discovery.roles)
    this.tokens ??= await this.discovery.tokens

    const token = await this.tokens.invoke<string>('encrypt', {
      input: { authority: context.authority, identity }
    })

    const authorization = `Token ${token}`

    response.headers ??= new Headers()
    response.headers.set('authorization', authorization)
    response.headers.set('cache-control', 'no-store')
  }

  private async resolve(context: Context): Promise<Identity | null> {
    const { authority } = context
    const { authorization } = context.request.headers

    if (authorization === undefined) return null

    const retry = this.meter?.check(context, NONE) ?? 0

    if (retry > 0) throw new http.TooManyRequests(retry)

    const [scheme, credentials] = split(authorization)
    const candidates = providersOf(scheme)

    if (candidates === undefined)
      throw new http.Unauthorized(`Unknown authentication scheme '${scheme}'`)

    let provider: Remote | null = null
    let result: AuthenticationResult | null = null

    // the first provider that does not decline has claimed the credentials, and answers
    // for them: a rejection from one that never recognized them is not the rejection
    for (const candidate of candidates) {
      this.components[candidate] ??= await this.discovery[candidate]

      const answer = await this.components[candidate]!.invoke<AuthenticationResult>(
        'authenticate',
        {
          input: {
            scheme,
            authority,
            credentials
          }
        }
      )

      if (declined(answer)) continue

      provider = candidate
      result = answer

      break
    }

    if (result === null || result instanceof Error) {
      const code = result === null ? UNRECOGNIZED : codeOf(result)

      if (code !== undefined) {
        console.info('Authentication failed', { code })

        context.rejection = code
      }

      this.meter?.use(context, null)

      return null
    }

    const identity = result.identity

    if (provider !== PRIMARY) {
      if (await this.banned(identity)) throw new http.Unauthorized()

      context.vetted = true
    }

    // a provider's `claims` stay on the identity, for the request's directives to read
    identity.scheme = scheme
    identity.provider = provider!
    identity.refresh = result.refresh
    context.created = result.created === true

    return identity
  }

  private permitted(context: Context): boolean {
    const permissions = context.identity?.permissions

    if (permissions === undefined) return true

    // the route is matched on the normalized path, so the permission is too
    return permits(permissions, context.request.method, context.url.pathname)
  }

  private async banned(identity: Identity): Promise<boolean> {
    this.bans ??= await this.discovery.bans

    const ban = await this.bans.invoke<Ban>('observe', { query: { id: identity.id } })

    return ban.banned
  }
}

/** Whether a provider says the credentials are not of its kind, so the next is asked. */
function declined(result: AuthenticationResult): boolean {
  return result instanceof Error && codeOf(result) === UNRECOGNIZED
}

function codeOf(result: Error): string | undefined {
  const code: string | unknown = (result as unknown as { code: string }).code

  return typeof code === 'string' ? code : undefined
}

/** Whether the permissions admit the method on the path the request is routed by. */
export function permits(
  permissions: Record<string, string[]>,
  method: string,
  pathname: string
): boolean {
  return Object.entries(permissions).some(
    ([pattern, methods]) =>
      methods.some((allowed) => allowed === '*' || allowed === method) &&
      glob(pattern).match(pathname)
  )
}

/**
 * Whether the request is one the token's `aud` was issued for. A path is a prefix of the
 * entry; an origin (empty or `/`) is every path on that host. A URI whose host is not
 * this request's is not this resource.
 */
export function audience(audiences: string[], url: URL): boolean {
  return audiences.some((value) => covers(value, url))
}

function covers(value: string, url: URL): boolean {
  if (value.startsWith('/')) return prefixed(value, url.pathname)

  let resource: URL

  try {
    resource = new URL(value)
  } catch {
    return false
  }

  if (resource.hostname !== url.hostname) return false

  return prefixed(resource.pathname, url.pathname)
}

function prefixed(declared: string, pathname: string): boolean {
  const prefix = declared.endsWith('/') ? declared.slice(0, -1) : declared

  if (prefix === '') return true

  return pathname === prefix || pathname.startsWith(prefix + '/')
}

/**
 * `minimatch(str, pattern)` compiles the pattern on every call, and a permission is
 * matched on every request the identity makes. Patterns arrive with an identity, hence
 * the bound.
 */
function glob(pattern: string): Minimatch {
  let compiled = GLOBS.get(pattern)

  if (compiled === undefined) {
    if (GLOBS.size >= GLOBS_LIMIT) GLOBS.clear()

    compiled = new Minimatch(pattern)

    GLOBS.set(pattern, compiled)
  }

  return compiled
}

/** What an address may fail at once, and the seconds it takes to earn them back. */
const ATTEMPTS = 20
const INTERVAL = 60

/** Who is speaking when a request cannot be keyed. */
const BOUNCER = 'Authentication bouncer'

/** The meter's name in the atom: `atom:exposition:meter:credentials:<address>`. */
const METER = 'credentials'

const NONE: Parameter[] = []

const GLOBS = new Map<string, Minimatch>()
const GLOBS_LIMIT = 1024

const constructors: Record<string, new (value: any, argument?: any) => Directive> = {
  anonymous: Anonymous,
  anyone: Anyone,
  id: Id,
  role: Role,
  rule: Rule,
  incept: Incept,
  assert: Assert,
  scheme: Scheme,
  echo: Echo,
  refresh: Refresh,
  delegate: Delegate,
  claims: Federation,
  input: Input,
  transfer: Transfer
}

const REMOTES: Remote[] = ['basic', 'federation', 'tokens', 'roles', 'bans', 'otp']

async function all(pending: Array<Promise<void>>): Promise<void> {
  await Promise.all(pending)
}
