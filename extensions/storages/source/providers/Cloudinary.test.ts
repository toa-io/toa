import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { Cloudinary } from './Cloudinary.ts'

const secrets = { API_KEY: 'key', API_SECRET: 'secret' }

function provider(extension: string): Cloudinary {
  return new Cloudinary(
    {
      environment: 'cloud',
      type: 'image',
      transformations: [{ extension, transformation: { fetch_format: '<format>' } }]
    },
    secrets
  )
}

describe('transformations', () => {
  it('matches a whole extension', async () => {
    const url = await provider('(?<format>jpeg|webp)').url('/kettle.webp')

    assert.ok(typeof url === 'string' && url.includes('/f_webp/'), String(url))
  })

  it('rejects an extension that matches only by its tail', async () => {
    const url = await provider('(?<format>jpeg|webp)').url('/kettle.xwebp')

    assert.ok(url instanceof Error, String(url))
  })

  it('rejects an extension that matches only by its head', async () => {
    const url = await provider('(?<format>jpeg|webp)').url('/kettle.webpx')

    assert.ok(url instanceof Error, String(url))
  })

  it('keeps an expression that is anchored already as written', async () => {
    const url = await provider('^(?<format>jpeg|webp)').url('/kettle.webpx')

    assert.ok(url instanceof Error, String(url))
    assert.ok(
      String(await provider('^(?<format>webp)$').url('/kettle.webp')).includes('/f_webp/')
    )
  })
})
