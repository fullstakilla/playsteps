export default {
  semi: false,
  singleQuote: true,
  printWidth: 100,
  plugins: [import.meta.resolve('prettier-plugin-astro')],
  overrides: [{ files: '*.astro', options: { parser: 'astro' } }],
}
