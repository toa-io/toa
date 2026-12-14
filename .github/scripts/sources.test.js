import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import { tested } from './sources.js'

describe('tested', () => {
  for (const path of [
    'package-lock.json',
    'package.json',
    'extensions/configuration/ui/package-lock.json',
    'extensions/exposition/ui/package.json',
    'extensions/introspection/ui/src/routes/+page.svelte',
    'runtime/core/src/index.js',
    'extensions/cadence/source/Pulse.ts',
    'cucumber.mjs',
    'operations/image/runtime.Dockerfile',
    '.github/workflows/pr.yaml'
  ])
    it(`should test a change of ${path}`, () => {
      assert.equal(tested([path]), true)
    })

  it('should test a change of a source among others', () => {
    assert.equal(
      tested(['readme.md', 'extensions/exposition/ui/package-lock.json']),
      true
    )
  })

  it('should not test a change of documentation', () => {
    assert.equal(tested(['readme.md', 'documentation/cycles.md', '']), false)
  })
})
