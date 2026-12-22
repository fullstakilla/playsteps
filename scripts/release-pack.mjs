import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const cwd = fileURLToPath(new URL('../packages/react/', import.meta.url))
const pkg = JSON.parse(
  readFileSync(new URL('../packages/react/package.json', import.meta.url), 'utf8'),
)
assert.equal(pkg.name, 'playsteps')
assert(!pkg.private)
assert.deepEqual(Object.keys(pkg.exports), ['.'])
assert.equal(pkg.publishConfig.access, 'public')
assert.equal(pkg.publishConfig.registry, 'https://registry.npmjs.org/')

// Use the build already checked by pnpm check. Keep this exact archive for publication.
const [pack] = JSON.parse(
  execFileSync('npm', ['pack', '--json', '--ignore-scripts'], { cwd, encoding: 'utf8' }),
)
assert.equal(pack.filename, `playsteps-${pkg.version}.tgz`)
assert.deepEqual(pack.files.map((file) => file.path).sort(), [
  'LICENSE',
  'README.md',
  'dist/index.d.ts',
  'dist/index.js',
  'package.json',
])
execFileSync(
  'npm',
  [
    'publish',
    './' + pack.filename,
    '--dry-run',
    '--access',
    'public',
    '--registry',
    pkg.publishConfig.registry,
  ],
  { cwd, stdio: 'inherit' },
)
console.log(`packages/react/${pack.filename} (${pack.size} bytes)\n${pack.integrity}`)
