import { Follower } from '@toa.io/core'

import * as boot from './index.js'

/**
 * Whether any operation of this component reads a stream, which is what decides that its changes
 * are logged at all. Local to the manifest, as `inbox` is.
 *
 * @param {toa.norm.Component} manifest
 * @returns {boolean}
 */
export const streams = (manifest) =>
  Object.values(manifest.operations ?? {}).some(
    (definition) => definition.scope === 'stream'
  )

/**
 * The one replica of a component that keeps its log of changes, under the component's atom. A
 * component that reads no stream, or whose storage keeps no log, has none.
 *
 * @param {toa.norm.Component} manifest
 * @param {import('@toa.io/core/types').storages.Storage} [storage]
 */
export const follower = (manifest, storage) => {
  if (storage?.follow === undefined || !streams(manifest)) return

  return new Follower(storage, boot.atomicity(manifest.locator.id))
}
