import { createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import tsx from 'shiki/langs/tsx.mjs'
import theme from 'shiki/themes/github-light.mjs'

const highlighter = await createHighlighterCore({
  themes: [theme],
  langs: [tsx],
  engine: createJavaScriptRegexEngine(),
})
export function highlight(code: string) {
  return highlighter.codeToHtml(code, {
    lang: 'tsx',
    theme,
    // Preserve contrast for small tokens on the light code panel.
    colorReplacements: { '#e36209': '#a94407', '#22863a': '#186b30', '#d73a49': '#ba2837' },
  })
}
