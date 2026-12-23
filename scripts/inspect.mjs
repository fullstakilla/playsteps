import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { gzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import * as playsteps from 'playsteps'

const names = [
  'Stories',
  'useStories',
  'Guess',
  'Flow',
  'useFlow',
  'CardDeck',
  'DrillDown',
  'ScratchReveal',
]
assert.deepEqual(Object.keys(playsteps).sort(), [...names].sort())
for (const path of [
  'stories',
  'flow',
  'guess',
  'card-deck',
  'scratch-reveal',
  'drill-down',
  'dist/index.js',
  'package.json',
]) {
  assert.throws(() => import.meta.resolve('playsteps/' + path), {
    code: 'ERR_PACKAGE_PATH_NOT_EXPORTED',
  })
}
assert.match(readFileSync(new URL(import.meta.resolve('playsteps')), 'utf8'), /^['"]use client['"]/)
async function bundle(imports, minify) {
  const b = await build({
    stdin: { contents: 'export { ' + imports + ' } from "playsteps"', resolveDir: process.cwd() },
    external: ['react', 'react-dom'],
    treeShaking: true,
    write: false,
    bundle: true,
    format: 'esm',
    minify,
  })
  return b.outputFiles[0].text
}
const guess = await bundle('Guess', false)
const leaked = [
  'ScratchReveal',
  'CardDeck',
  'DrillDown',
  'Flow.Root',
  'showModal',
  'data-ps-part',
  'getBoundingClientRect',
  'useComposedRefs',
  'createContext(',
].filter((x) => guess.includes(x))
assert.deepEqual(leaked, [], 'Guess retained ' + leaked.join(', '))
for (const list of [['Guess'], names]) {
  const size = gzipSync(await bundle(list.join(','), true)).length
  console.log(
    list.join(', ') + ' (including bundled dependencies except React) ' + size + ' B gzip',
  )
  assert(size < (list.length === 1 ? 3000 : 20000))
}
