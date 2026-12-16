import assert from 'node:assert'
import { describe, it } from 'node:test'
import { Variant } from './Variant.ts'
import { MCP } from './MCP.ts'
import { Tool } from './Tool.ts'

describe('mcp:variant', () => {
  it('should be the suffix a call reads at', () => {
    assert.strictEqual(
      new Variant('.1200x1200.webp', '/photos/:id').suffix,
      '.1200x1200.webp'
    )
  })

  it('should be taken where the route ends in the rest of a path', () => {
    assert.strictEqual(new Variant('.small', '/photos/**').suffix, '.small')
  })

  it('should not accept a value that is not one', () => {
    assert.throws(() => new Variant(true, '/photos/:id'), /suffix of the path/)
    assert.throws(() => new Variant('', '/photos/:id'), /suffix of the path/)
    assert.throws(() => new Variant(null, '/photos/:id'), /suffix of the path/)
  })

  it('should refuse what divides or ends a path', () => {
    for (const suffix of ['/small', '?w=100', '#small'])
      assert.throws(() => new Variant(suffix, '/photos/:id'), /divides or ends a path/)
  })

  it('should refuse a route that does not end in a variable', () => {
    assert.throws(
      () => new Variant('.small', '/photos'),
      /'\/photos' does not end in a variable/
    )
    assert.throws(() => new Variant('.small', '/'), /does not end in a variable/)
  })
})

describe('mcp:variant inheritance', () => {
  it('should take the nearest declaration', () => {
    const nearest = new Variant('.small', '/photos/:id')
    const further = new Variant('.large', '/photos/:id')

    assert.strictEqual(MCP.variant([nearest, further]), '.small')
  })

  it('should be read beside the declaration that publishes', () => {
    const directives = [
      new Tool(true, '/photos/:id'),
      new Variant('.small', '/photos/:id')
    ]

    assert.strictEqual(MCP.variant(directives), '.small')
    assert.strictEqual(MCP.published(directives), true)
  })

  it('should be nothing where nothing is declared', () => {
    assert.strictEqual(MCP.variant(undefined), null)
    assert.strictEqual(MCP.variant([new Tool(true, '/photos/:id')]), null)
  })
})
