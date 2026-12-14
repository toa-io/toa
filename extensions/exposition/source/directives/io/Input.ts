import { BadRequest } from '../../HTTP/index.ts'
import * as schemas from './schemas.ts'
import type { Message } from './Message.ts'
import type { Directive } from './Directive.ts'
import type { Input as Context } from '../../io.ts'

export class Input implements Directive {
  /** what a client may send, which is therefore what the input schema states */
  public readonly allowed: Set<string>

  private readonly strip: boolean

  public constructor(permissions: Permissions) {
    const strict = Array.isArray(permissions)

    this.strip = !strict
    this.allowed = new Set(strict ? permissions : permissions.allow)
  }

  public static validate(permissions: unknown): asserts permissions is Permissions {
    schemas.input.validate<Permissions>(permissions, "Incorrect 'io:input' format")
  }

  public precall(context: Context): void {
    // Restrictions are on what the client sent, so the check goes to the front of the
    // pipeline whatever order the families ran in: `auth:delegate` embeds the identity
    // and `map:*` assigns mapped properties, and those additions are the server's own,
    // not input to be restricted.
    context.pipelines.body.unshift((body) => this.check(body))
  }

  private check(body: unknown): Message | Message[] | undefined {
    if (body === undefined) return body

    try {
      schemas.message.validate<Message | Message[]>(body)
    } catch {
      throw new BadRequest('Invalid request body')
    }

    if (Array.isArray(body)) {
      for (const item of body) this.restrict(item)
    } else this.restrict(body)

    return body
  }

  private restrict(message: Message): void {
    for (const property of Object.keys(message)) {
      if (this.allowed.has(property)) continue
      if (!this.strip) throw new BadRequest(`Unexpected input: ${property}`)

      delete message[property]
    }
  }
}

export type Permissions = string[] | { allow: string[]; unknown: 'strip' }
