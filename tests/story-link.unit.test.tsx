import { deflateSync } from 'node:zlib'
import { expect, test } from 'vitest'
import { readStory, storyLink } from '../packages/examples/src/builder/link'
import { template } from '../packages/examples/src/builder/model'

const origin = 'https://example.org'
const hash = (value: unknown) => '#v1.' + deflateSync(JSON.stringify(value)).toString('base64url')

test('all templates round-trip through shared links without editor IDs', async () => {
  for (const mode of ['start', 'recap', 'blank'] as const) {
    const original = template(true, mode)
    const url = await storyLink(original, true, origin)
    if (!url) throw new Error('Missing link')
    const link = new URL(url)
    expect(link.pathname).toBe('/ru/play/')
    expect(link.search).toBe('')
    const shared = await readStory(link.hash)
    const stripIds = (data: unknown) => JSON.stringify(data, (k, v) => (k === 'id' ? undefined : v))
    expect(JSON.parse(stripIds(shared))).toEqual(JSON.parse(stripIds(original)))
  }
})

test('rejects invalid snapshots, impossible interactions and oversized decoded content', async () => {
  const project = template(false, 'start')
  const first = project.slides[0]
  for (const slide of [
    { ...first, color: 'not a color' },
    { ...first, required: true },
    { ...first, seconds: -2 },
    { ...first, activity: { kind: 'Other' } },
    { ...first, activity: { kind: 'CardDeck', cards: [] } },
    { ...first, activity: { kind: 'Guess', max: 2, answer: 3, tolerance: 1 } },
    { ...first, activity: { kind: 'ScratchReveal', brush: 48, threshold: 0, prize: 'abc' } },
  ]) {
    await expect(readStory(hash({ ...project, slides: [slide] }))).rejects.toThrow()
  }
  const huge = { ...project, name: 'X'.repeat(70000) }
  await expect(storyLink(huge, false, origin)).resolves.toBeNull()
  await expect(readStory(hash(huge))).rejects.toThrow()
  await expect(readStory('#v2.abc')).rejects.toThrow()
  await expect(readStory('')).rejects.toThrow()
})
