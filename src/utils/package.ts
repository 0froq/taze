import type { DepType } from '../types'

/**
 * Parse input string like `package-1/package-2` to an array of packages
 */
export function parseYarnPackagePath(input: string): string[] {
  return input.match(/(@[^/]+\/)?([^/]+)/g) || []
}

export function isOverridesSource(source: DepType): boolean {
  return source === 'pnpm.overrides' || source === 'overrides'
}

// pnpm separates a parent selector from the target selector with `>` when the
// character before it is not a space, `|` or `@` (the `@` rule keeps the `>`
// of a `>=` range inside a specifier, `foo@>=1>bar`), and it is not itself
// part of a `>=` operator (`typescript@>=4.0.0`).
const overridesTargetSeparator = /(?<=[^\s|@=])>(?!=)/

const dependencyTypeSuffix = /:(?:prod|optional|peer)$/

/**
 * Parse the package name an overrides key applies to, following pnpm's key
 * grammar: `[parent-selector ">"] target-selector [":prod" | ":optional" | ":peer"]`.
 * Selector versions are dropped too: they limit which parents the override
 * applies to, they are not the package to look up.
 *
 * - `vue:peer` → `vue`
 * - `top@>=1>leaf:peer` → `leaf`
 * - `vue@^2:peer` → `vue`
 *
 * @see https://pnpm.io/settings/dependency-resolution#override-key-syntax
 */
export function parseOverridePackageName(input: string): string {
  const target = input.trim().split(overridesTargetSeparator).pop() ?? input
  const selector = target.replace(dependencyTypeSuffix, '')
  // The first `@` after the initial character opens the selector version, so a
  // leading `@` of a scoped name survives.
  const versionIndex = selector.indexOf('@', 1)
  return versionIndex === -1 ? selector : selector.slice(0, versionIndex)
}
