// The docs read the same files Vite compiles for the interactive demos.
const files = import.meta.glob<string>(['./*.tsx', './*.css'], {
  query: '?raw',
  import: 'default',
  eager: true,
})

export function source(file: string) {
  const code = files['./' + file]
  if (!code) throw new Error('Missing example source: ' + file)
  return code
}
