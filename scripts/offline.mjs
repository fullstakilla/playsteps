import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
const dir = 'apps/playground/dist'
const assets = join(dir, 'assets')
function source(ext) {
  const matches = readdirSync(assets).filter((f) => f.endsWith(ext))
  if (matches.length !== 1) throw Error('Expected one ' + ext + ' asset')
  return readFileSync(join(assets, matches[0]), 'utf8')
}
const html = readFileSync(join(dir, 'index.html'), 'utf8')
  .replace(/<script [^>]+><\/script>/, '')
  .replace(/<link [^>]*stylesheet[^>]*>/, () => '<style>' + source('.css') + '</style>')
  .replace(
    '</body>',
    () =>
      '<script type="module">' +
      source('.js').replaceAll('</script', '<\\/script') +
      '</script></body>',
  )
writeFileSync(join(dir, 'playground.html'), html)
