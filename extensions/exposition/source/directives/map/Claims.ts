import { Mapping } from './Mapping.ts'
import type { Component } from '@toa.io/core'
import type { Remotes } from '../../Remotes.ts'
import type { Input } from '../../io.ts'

export class Claims extends Mapping<Record<string, string>> {
  private readonly discovery!: Promise<Component>
  private federation: Component | null = null

  public constructor(map: Record<string, string>, remotes: Remotes) {
    if (map.constructor !== Object) throw new Error('`map:claims` must be an object')

    if (!Object.values(map).every((value) => typeof value === 'string'))
      throw new Error('`map:claims ` must be an object with string values')

    super(map, remotes)

    this.discovery = remotes.discover('identity', 'federation')
  }

  public override async properties(
    context: Input
  ): Promise<Record<string, string> | null> {
    const claims = federated(context) ?? (await this.decoded(context))

    if (claims === null) return null

    return Object.entries(this.value).reduce(
      (properties: Record<string, string>, [property, claim]) => {
        const value = claims[claim]

        if (value !== undefined) properties[property] = value

        return properties
      },
      {}
    )
  }

  private async decoded(context: Input): Promise<Record<string, string> | null> {
    const authentication = context.request.headers.authorization

    if (authentication === undefined) return null

    const [scheme, credentials] = authentication.split(' ')

    if (scheme !== 'Bearer' || credentials === undefined) return null

    this.federation ??= await this.discovery

    const claims = await this.federation.invoke<Record<string, string> | Error>(
      'decode',
      { input: credentials }
    )

    if (claims instanceof Error) return null

    return claims
  }
}

/**
 * The claims of the provider's token the request was authenticated with: a code is exchanged
 * once, as the request is authenticated, and its token is not there to decode again.
 */
function federated(context: Input): Record<string, string> | null {
  // the identity the authorization directives resolved for the request
  const { identity } = context as Input & {
    identity?: { claims?: Record<string, string> } | null
  }

  return identity?.claims ?? null
}
