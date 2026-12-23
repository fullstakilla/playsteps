import react from '@astrojs/react'
import starlight from '@astrojs/starlight'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

// A project Pages URL includes the repository path. Local development defaults to /.
const site = process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined

export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  site: site?.origin,
  base: site?.pathname ?? '/',
  devToolbar: { enabled: false },
  integrations: [
    react(),
    starlight({
      title: 'PlaySteps',
      components: { Search: './src/components/DocsSearch.astro' },
      expressiveCode: { defaultProps: { wrap: true } },
      customCss: ['./src/styles/docs.css'],
      sidebar: [
        { slug: 'docs' },
        { slug: 'docs/stories' },
        { slug: 'docs/scratch-reveal' },
        { slug: 'docs/guess' },
        { slug: 'docs/card-deck' },
        { slug: 'docs/drill-down' },
        { slug: 'docs/flow' },
      ],
      locales: {
        root: { label: 'English', lang: 'en' },
        ru: { label: 'Русский', lang: 'ru' },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: { dedupe: ['react', 'react-dom'] },
  },
})
