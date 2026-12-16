import { segment } from '../../RTD/segment.ts'

/**
 * A suffix of the path a tool call is made at: the variant of an entry a storage serves by the
 * suffix of its path is what a model is given, while a request to the route reads what it did.
 *
 * Appended to the last segment, so that segment is a variable — a literal with a suffix is
 * another route — and the suffix stays within it.
 */
export class Variant {
  public readonly suffix: string

  public constructor(value: unknown, route: string) {
    if (typeof value !== 'string' || value === '')
      throw new Error(
        'Directive mcp:variant: the value is the suffix of the path a call reads'
      )

    if (DIVIDERS.test(value))
      throw new Error(
        `Directive mcp:variant: '${value}' holds what divides or ends a path`
      )

    const last = segment(route).at(-1)

    if (last === undefined || last.fragment !== null)
      throw new Error(`Directive mcp:variant: '${route}' does not end in a variable`)

    this.suffix = value
  }
}

const DIVIDERS = /[/?#]/
