import { expect, it } from 'vitest'
import { parseOverridePackageName } from '../src/utils/package'

// pnpm override key grammar:
//   override-key = [package-selector ">"] package-selector [dependency-type]
//   dependency-type = ":prod" / ":optional" / ":peer"
// https://pnpm.io/settings/dependency-resolution#override-key-syntax
it('parses the target package out of an overrides key', () => {
  expect(parseOverridePackageName('vue')).toBe('vue')
  expect(parseOverridePackageName('@types/node')).toBe('@types/node')
  expect(parseOverridePackageName('vue:peer')).toBe('vue')
  expect(parseOverridePackageName('@types/node:peer')).toBe('@types/node')
  expect(parseOverridePackageName('@scope/*:optional')).toBe('@scope/*')
  expect(parseOverridePackageName('stylelint:prod')).toBe('stylelint')
})

it('parses nested overrides keys', () => {
  expect(parseOverridePackageName('vite@5>esbuild')).toBe('esbuild')
  expect(parseOverridePackageName('react-dom>react:peer')).toBe('react')
  expect(parseOverridePackageName('top@>=1>leaf:peer')).toBe('leaf')
  expect(parseOverridePackageName('foo@^1.0.0>bar@2')).toBe('bar@2')
})

it('keeps specifiers that contain a `>`', () => {
  expect(parseOverridePackageName('typescript@>=4.0.0 <5.0.0')).toBe('typescript@>=4.0.0 <5.0.0')
  expect(parseOverridePackageName('typescript@5.0.0')).toBe('typescript@5.0.0')
})
