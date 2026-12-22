import { build } from 'esbuild'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'

const parent = 'apps/playground'
const root = parent + '/prototype'
const bundle = await build({
  entryPoints: [root + '/app.tsx'],
  bundle: true,
  write: false,
  outdir: 'dist',
  minify: true,
  jsx: 'automatic',
  loader: { '.woff2': 'dataurl' },
  target: 'es2022',
  define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.MODE': '"prototype"' },
  plugins: [
    {
      name: 'read-example',
      setup(ctx) {
        ctx.onResolve({ filter: /\?raw$/ }, (a) => ({
          path: resolve(a.resolveDir, a.path.slice(0, -4)),
          namespace: 'raw',
        }))
        ctx.onLoad({ filter: /.*/, namespace: 'raw' }, (a) => ({
          contents: readFileSync(a.path, 'utf8'),
          loader: 'text',
        }))
      },
    },
  ],
})
const asset = (end) => bundle.outputFiles.find((f) => f.path.endsWith(end)).text
const license = [
  'LICENSE',
  'node_modules/react/LICENSE',
  'packages/react/node_modules/@radix-ui/react-slot/LICENSE',
  parent + '/node_modules/@fontsource-variable/golos-text/LICENSE',
]
  .map((file) => readFileSync(file, 'utf8'))
  .join('\n')
const doc = readFileSync(root + '/index.html', 'utf8')
  .replace(
    '</head>',
    () => '<style>' + asset('.css') + '</style>\n<!-- ' + license + ' -->\n</head>',
  )
  .replace(
    /<script [^>]+><\/script>/,
    () =>
      '<script type="module">' + asset('.js').replaceAll('</script', '<\\/script') + '</script>',
  )
for (const target of [root + '/dist/PlaySteps.html', parent + '/dist/gallery/index.html']) {
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, doc)
  console.log(target)
}
