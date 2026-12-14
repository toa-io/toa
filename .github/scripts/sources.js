import { text } from 'node:stream/consumers'

const PATTERNS = [
  /\.(js|cjs|mjs|ts|svelte)$/,
  // at any depth: each UI is an npm project of its own, with its own manifest and lockfile
  /(^|\/)package(-lock)?\.json$/,
  /^operations\/image\/[^/]+\.Dockerfile$/,
  /^\.github\/workflows\/pr\.yaml$/
]

/**
 * Whether a change of any of these files is one the tests of a pull request have to run for.
 *
 * @param {string[]} paths relative to the root of the repository
 * @returns {boolean}
 */
export function tested(paths) {
  return paths.some((path) => PATTERNS.some((pattern) => pattern.test(path)))
}

/* Reads the names `git diff --name-only` prints, and answers `true` or `false`. */
if (import.meta.main) {
  const names = await text(process.stdin)

  console.log(tested(names.split('\n')))
}
