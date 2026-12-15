import type { Directive, Identity, Context } from './types.ts'
import type { Introspection } from '../../Introspection.ts'
import type { Parameter } from '../../RTD/index.ts'

export class Federation implements Directive {
  private readonly matchers: Array<[keyof Claims, Matcher]>

  public constructor(options: Options) {
    this.matchers = (Object.entries(options) as Array<[keyof Claims, string]>).map(
      ([key, value]) => [key, toMatcher(value)]
    )

    if (this.matchers.length === 0)
      throw new Error('`auth:claims` requires at least one property defined')
  }

  /** Which claims it takes needs the request; that it takes an identity does not. */
  public admits(identity: Identity | null): boolean | undefined {
    return identity === null ? false : undefined
  }

  /** Which claims is the application's business; that it takes an identity is the caller's. */
  public describe(introspection: Introspection): Introspection {
    return { ...introspection, authenticated: true }
  }

  public authorize(
    identity: Identity | null,
    context: Context,
    parameters: Parameter[]
  ): boolean {
    const claims = identity?.claims

    if (claims === undefined) return false

    for (const [key, match] of this.matchers)
      if (!match(claims[key], context, parameters)) return false

    return true
  }
}

function toMatcher(expression: string): Matcher {
  if (expression.startsWith(':')) {
    const key = expression.slice(1) as 'authority'

    if (key === 'authority') return (value, context) => matches(value, context[key])

    if (key === 'domain')
      return (value, context) => {
        return Array.isArray(value)
          ? value.some((iss) => codomain(iss, context))
          : codomain(value, context)
      }

    throw new Error('Unknown `auth:claims` syntax: ' + expression)
  }

  if (expression.startsWith('/:')) {
    const name = expression.slice(2)

    return (value, _, parameters) =>
      parameters.some(
        (parameter) => parameter.name === name && matches(value, parameter.value)
      )
  }

  return (value) => matches(value, expression)
}

function matches(value: unknown, reference: string): boolean {
  return Array.isArray(value) ? value.includes(reference) : value === reference
}

function codomain(iss: unknown, context: Context): boolean {
  if (typeof iss !== 'string') return false

  const hostname = new URL(iss).hostname
  const dot = hostname.indexOf('.')
  const basename = dot === -1 ? hostname : hostname.slice(dot)

  return context.authority.slice(-basename.length) === basename
}

type Matcher = (value: unknown, context: Context, parameters: Parameter[]) => boolean

interface Claims {
  iss: string
  sub: string
  aud: string | string[]
}

interface Options extends Partial<Claims> {
  iss: string
}
