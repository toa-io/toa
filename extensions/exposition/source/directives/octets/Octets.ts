import { NotFound } from '../../HTTP/index.ts'
import { Context } from './Context.ts'
import { Put } from './Put.ts'
import { Get } from './Get.ts'
import { Delete } from './Delete.ts'
import { WorkflowDirective } from './Workflow.ts'
import type { Directive } from './Directive.ts'
import type { Output } from '../../io.ts'
import type { Component } from '@toa.io/core'
import type { Remotes } from '../../Remotes.ts'
import type { Parameter, DirectiveFamily } from '../../RTD/index.ts'
import type { Introspection } from '../../Introspection.ts'
import type { Input } from './types.ts'

export class Octets implements DirectiveFamily<Directive> {
  public readonly name: string = 'octets'
  public readonly mandatory: boolean = false

  private discovery = null as unknown as Promise<Component>

  public create(name: string, value: any, remotes: Remotes): Directive {
    const Class = DIRECTIVES[name]

    if (Class === undefined)
      throw new Error(`Directive 'octets:${name}' is not implemented`)

    this.discovery ??= remotes.discover('exposition', 'octets')

    return new Class(value, this.discovery, remotes)
  }

  /** What the request takes, which only sending a file says anything about. */
  public explain(directives: Directive[], introspection: Introspection): Introspection {
    for (const directive of directives) directive.describe?.(introspection)

    return introspection
  }

  public async precall(
    directives: Directive[],
    input: Input,
    parameters: Parameter[]
  ): Promise<Output> {
    let context: Context | null = null
    let action: Directive | null = null

    for (const directive of directives)
      if (directive instanceof Context) context ??= directive
      else if (action === null) action = directive
      else throw new Error('Octets action is ambiguous')

    if (action === null) return null

    // noinspection PointlessBooleanExpressionJS
    if (context === null) throw new Error('Octets context is not defined')

    /*
     * A call is made at the path its name spells, which ends with a slash as every call's
     * does: what it names is what its method does, and an entry is read without the slash a
     * request to it would not carry.
     */
    if (input.procedural) input = targeting(input, action.targeted)

    const targeted = input.request.url[input.request.url.length - 1] !== '/'

    if (targeted !== action.targeted)
      throw new NotFound(
        `Trailing slash is ${action.targeted ? 'redundant' : 'required'}`
      )

    // noinspection JSObjectNullOrUndefined
    return await action.apply(context.storage, input, parameters)
  }
}

/** The call as a request to an entry, where its method's action is one. */
function targeting(input: Input, targeted: boolean): Input {
  const { url } = input.request

  if (!targeted || url[url.length - 1] !== '/') return input

  const request = Object.create(input.request, {
    url: { value: url.slice(0, -1), enumerable: true }
  })

  return Object.create(input, { request: { value: request, enumerable: true } }) as Input
}

const DIRECTIVES: Record<string, Constructor> = {
  context: Context,
  put: Put,
  get: Get,
  head: Get,
  delete: Delete,
  workflow: WorkflowDirective
}

type Constructor = new (
  value: any,
  discovery: Promise<Component>,
  remotes: Remotes
) => Directive
