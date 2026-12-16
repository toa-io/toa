import { Tool } from './Tool.ts'
import { Variant } from './Variant.ts'
import type { DirectiveFamily } from '../../RTD/index.ts'
import type { Introspection } from '../../Introspection.ts'

/** The name the family is declared under, and what `MCP` asks a method for. */
export const FAMILY = 'mcp'

export type Directive = Tool | Variant

export class MCP implements DirectiveFamily<Directive> {
  public readonly name = FAMILY
  public readonly mandatory = false

  /** Whether this method is published, which is what the nearest declaration says. */
  public static published(directives: Directive[] | undefined): boolean {
    return nearest(directives, Tool)?.published ?? false
  }

  /** The suffix a tool call to this method reads at, where one is declared. */
  public static variant(directives: Directive[] | undefined): string | null {
    return nearest(directives, Variant)?.suffix ?? null
  }

  /**
   * Whether this method is published to a model, which is what the route declares. Whether
   * one is served at all is the annotation's, and a route says nothing of that.
   */
  public explain(directives: Directive[], introspection: Introspection): Introspection {
    return MCP.published(directives) ? { ...introspection, mcp: true } : introspection
  }

  // eslint-disable-next-line max-params
  public create(name: string, value: unknown, _: unknown, route: string): Directive {
    if (name === 'tool') return new Tool(value, route)

    if (name === 'variant') return new Variant(value, route)

    throw new Error(`Unknown directive: mcp:${name}`)
  }
}

/** The nearest declaration of one kind: the directives come nearest first. */
function nearest<T extends Directive>(
  directives: Directive[] | undefined,
  kind: new (...args: any[]) => T
): T | undefined {
  return directives?.find((directive): directive is T => directive instanceof kind)
}
