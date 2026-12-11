/**
 * Parse input string like `package-1/package-2` to an array of packages
 */
export function parseYarnPackagePath(input: string): string[] {
  return input.match(/(@[^/]+\/)?([^/]+)/g) || []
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
 *
 * - `vue:peer` → `vue`
 * - `top@>=1>leaf:peer` → `leaf`
 * - `typescript@>=4.0.0 <5.0.0` → unchanged
 *
 * @see https://pnpm.io/settings/dependency-resolution#override-key-syntax
 */
export function parseOverridePackageName(input: string): string {
  const target = input.trim().split(overridesTargetSeparator).pop() ?? input
  return target.replace(dependencyTypeSuffix, '')
}
