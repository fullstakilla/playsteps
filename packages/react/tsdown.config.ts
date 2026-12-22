import { defineConfig } from 'tsdown'
export default defineConfig({
  fixedExtension: false,
  entry: ['src/index.ts'],
  format: 'esm',
  target: 'es2022',
  dts: true,
  clean: true,
  banner: { js: "'use client';" },
})
