import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { builtinModules } from 'node:module'
import { existsSync, globSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'

/*
A package is installed where npm puts it, and npm hoists a package beside the one importing it
only when nothing else asks for another copy. So an import a package does not declare resolves
in this workspace, and in an application only until its tree is shaped otherwise — where a
deploy then fails on `ERR_MODULE_NOT_FOUND`. What a package loads, from its entry points on, it
declares itself.
*/

const ROOT = join(import.meta.dirname, '../../..')

const SECTIONS = ['dependencies', 'peerDependencies', 'optionalDependencies'] as const

interface Manifest {
  name: string
  private?: boolean
  main?: string
  exports?: unknown
  bin?: string | Record<string, string>
  workspaces?: string[]
  dependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
  optionalDependencies?: Record<string, string>
}

const BUILTINS = new Set(builtinModules)

// a static import or export, except of a type, and a call to `import()` or `require()`
const IMPORT =
  /^\s*(?:import|export)\s+(?!type\b)(?:[^'";]*?\sfrom\s*)?['"]([^'"]+)['"]|(?:^|[^.\w$])(?:import|require)\s*\(\s*['"]([^'"]+)['"]\s*\)/gm

const COMMENT = /\/\*[\s\S]*?\*\/|(?:^|[^:'"`])\/\/.*$/gm

const EXTENSIONS = ['', '.js', '.ts', '/index.js', '/index.ts']

const workspace = read(join(ROOT, 'package.json'))

const packages = workspace
  .workspaces!.flatMap((pattern) =>
    globSync(join(pattern, 'package.json'), { cwd: ROOT })
  )
  .map((path) => join(ROOT, dirname(path)))

for (const directory of new Set(packages)) {
  const manifest = read(join(directory, 'package.json'))

  if (manifest.private === true) continue

  describe(manifest.name, () => {
    it('should declare what it loads', () => {
      const declared = new Set([
        manifest.name,
        ...SECTIONS.flatMap((section) => Object.keys(manifest[section] ?? {}))
      ])

      for (const [name, file] of loaded(directory, manifest))
        assert.ok(
          declared.has(name),
          `'${name}' is imported by ${file.slice(ROOT.length + 1)} and not declared`
        )
    })
  })
}

function read(path: string): Manifest {
  return JSON.parse(readFileSync(path, 'utf8')) as Manifest
}

/** The packages a consumer loads by loading this one, with a file that imports each. */
function* loaded(directory: string, manifest: Manifest): Generator<[string, string]> {
  const pending = entries(directory, manifest)
  const visited = new Set<string>()

  for (let file = pending.pop(); file !== undefined; file = pending.pop()) {
    if (visited.has(file)) continue

    visited.add(file)

    const text = readFileSync(file, 'utf8').replace(COMMENT, '')

    for (const [, statement, call] of text.matchAll(IMPORT)) {
      const specifier = (statement ?? call)!

      if (specifier.startsWith('.')) {
        const target = resolve(join(dirname(file), specifier))

        if (target !== undefined) pending.push(target)

        continue
      }

      if (specifier.startsWith('node:') || specifier.startsWith('#')) continue

      const name = packageOf(specifier)

      if (!BUILTINS.has(name)) yield [name, file]
    }
  }
}

function entries(directory: string, manifest: Manifest): string[] {
  const paths: string[] = []

  if (manifest.main !== undefined) paths.push(manifest.main)

  if (typeof manifest.bin === 'string') paths.push(manifest.bin)
  else if (manifest.bin !== undefined) paths.push(...Object.values(manifest.bin))

  paths.push(...targets(manifest.exports))

  return paths
    .flatMap((path) =>
      path.includes('*')
        ? globSync(path.replace(/^\.\//, ''), { cwd: directory })
        : [path]
    )
    .map((path) => resolve(join(directory, path)))
    .filter((path): path is string => path !== undefined)
}

/** Every file an `exports` field names, other than declarations of types. */
function targets(exports: unknown): string[] {
  if (typeof exports === 'string') return exports.endsWith('.d.ts') ? [] : [exports]

  if (typeof exports !== 'object' || exports === null) return []

  return Object.entries(exports).flatMap(([condition, value]) =>
    condition === 'types' ? [] : targets(value)
  )
}

function resolve(path: string): string | undefined {
  for (const extension of EXTENSIONS) {
    const candidate = path + extension

    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate
  }

  return undefined
}

/** `@aws-sdk/lib-storage/x` is `@aws-sdk/lib-storage`; `paseto/v3/local` is `paseto`. */
function packageOf(specifier: string): string {
  const segments = specifier.split('/')

  return specifier.startsWith('@') ? segments.slice(0, 2).join('/') : segments[0]!
}
