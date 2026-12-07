import { quote } from '@toa.io/generic'
import { type Component } from '@toa.io/core'
import type { Query } from '@toa.io/core/types'
import { type Directive, type Identity } from './types.ts'
import type { Parameter } from '../../RTD/index.ts'
import type { Introspection } from '../../Introspection.ts'

export class Role implements Directive {
  public static remote: Component | null = null
  private readonly roles: string[]
  private readonly discovery: Promise<Component>
  private readonly dynamic: boolean

  public constructor(roles: string | string[], discovery: Promise<Component>) {
    this.roles = typeof roles === 'string' ? [roles] : roles
    this.discovery = discovery
    this.dynamic = this.roles.some((role) => role.includes('{'))
  }

  public static async get(
    identity: Identity,
    discovery: Promise<Component>
  ): Promise<string[]> {
    this.remote ??= await discovery

    const query: Query = {
      criteria: `identity==${quote(identity.id)}`,
      limit: 1024
    }

    return await this.remote.invoke('list', { query })
  }

  /**
   * Reaching it takes a role, which is what `protected` says. A role of the `system` scope
   * says so besides: what it guards is the machinery an application runs on rather than
   * anything it serves, and a reader has no business being offered it as one.
   */
  public describe(introspection: Introspection): Introspection {
    const system = this.roles.some(
      (role) => role === SYSTEM || role.startsWith(SYSTEM + ':')
    )

    return { ...introspection, protected: true, ...(system ? { system: true } : {}) }
  }

  public async authorize(
    identity: Identity | null,
    _: unknown,
    parameters: Parameter[]
  ): Promise<boolean> {
    if (identity === null) return false

    identity.roles ??= await Role.get(identity, this.discovery)

    return this.match(held(identity), parameters)
  }

  /** A role naming a route variable cannot be told from a description, which has no values. */
  public async admits(identity: Identity | null): Promise<boolean | undefined> {
    if (this.dynamic) return undefined

    if (identity === null) return false

    identity.roles ??= await Role.get(identity, this.discovery)

    return this.match(held(identity), [])
  }

  private match(roles: string[], parameters: Parameter[]): boolean {
    const required = this.dynamic ? this.substitute(parameters) : this.roles

    for (const role of roles) {
      const ok = required.some(
        (expected) => expected === role || expected.startsWith(role + ':')
      )

      if (ok) return true
    }

    return false
  }

  private substitute(parameters: Parameter[]): string[] {
    return this.roles.map((role) =>
      role.replaceAll(/{(\w+)}/g, (_, key) => {
        const value = parameters.find((parameter) => parameter.name === key)?.value

        if (value === undefined)
          throw new Error(`Role '${role}' requires '${key}' route parameter`)

        return value
      })
    )
  }
}

/** The roles of the identity, and the scopes a token of it was narrowed to. */
function held(identity: Identity): string[] {
  return identity.scopes === undefined
    ? identity.roles!
    : [...identity.roles!, ...identity.scopes]
}

/** The scope of what an application runs on, as opposed to what it serves. */
const SYSTEM = 'system'
