import { Mapping } from './Mapping.ts'
import type { Component } from '@toa.io/core'
import type { Remotes } from '../../Remotes.ts'
import type { Context } from '../auth/types.ts'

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

  /**
   * The claims of the provider's token the request is authenticated with, as the token has them:
   * those the identity was resolved from — an `id_token`, or the token a code was exchanged for —
   * or, where the route resolved no identity, a `Bearer` token's.
   */
  public override async properties(
    context: Context
  ): Promise<Record<string, unknown> | null> {
    const claims = context.identity?.claims ?? (await this.decoded(context))

    if (claims === null) return null

    return Object.entries(this.value).reduce(
      (properties: Record<string, unknown>, [property, claim]) => {
        const value = claims[claim]

        if (value !== undefined) properties[property] = value

        return properties
      },
      {}
    )
  }

  private async decoded(context: Context): Promise<Record<string, unknown> | null> {
    const authentication = context.request.headers.authorization

    if (authentication === undefined) return null

    const [scheme, credentials] = authentication.split(' ')

    if (scheme !== 'Bearer' || credentials === undefined) return null

    this.federation ??= await this.discovery

    const claims = await this.federation.invoke<Record<string, unknown> | Error>(
      'decode',
      { input: credentials }
    )

    if (claims instanceof Error) return null

    return claims
  }
}
