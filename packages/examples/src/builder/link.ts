import type { Activity, Project, Slide } from './Player'

// v1 is a deflated JSON snapshot in the URL fragment. Editor IDs have no meaning in the player.
const prefix = '#v1.'
const maxPayload = 8000
const maxBytes = 64 * 1024

export async function storyLink(project: Project, ru: boolean, site: string) {
  const json = JSON.stringify(project, (key, value) => (key === 'id' ? undefined : value))
  const source = new Blob([json])
  if (source.size > maxBytes) return null
  const stream = source.stream().pipeThrough(new CompressionStream('deflate'))
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer())
  if (bytes.length > maxPayload * 0.75) return null
  const data = btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
  return new URL((ru ? 'ru/play/' : 'play/') + prefix + data, site).href
}

function invalid(): never {
  throw new Error('Invalid story link')
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid()
  return value as Record<string, unknown>
}

function text(value: unknown) {
  return typeof value === 'string' ? value : invalid()
}

function integer(value: unknown, min: number, max: number) {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
    ? value
    : invalid()
}

function items(value: unknown, min: number): unknown[] {
  return Array.isArray(value) && value.length >= min ? value : invalid()
}

function activity(value: unknown): Activity {
  const a = record(value)
  const kind = a.kind
  switch (kind) {
    case 'Text':
      return { kind, art: integer(a.art, -1, 2) }
    case 'Guess': {
      const max = integer(a.max, 1, 100000)
      return {
        kind,
        max,
        answer: integer(a.answer, 0, max),
        tolerance: integer(a.tolerance, 0, max),
      }
    }
    case 'ScratchReveal':
      return {
        kind,
        prize: text(a.prize),
        threshold: integer(a.threshold, 1, 100),
        brush: integer(a.brush, 12, 96),
      }
    case 'DrillDown':
      return { kind, label: text(a.label), details: text(a.details) }
    case 'CardDeck':
      return {
        kind,
        cards: items(a.cards, 2).map((value, i) => {
          const card = record(value)
          return { id: String(i), front: text(card.front), back: text(card.back) }
        }),
      }
    case 'Flow':
      return {
        kind,
        choices: items(a.choices, 2).map((value, i) => {
          const choice = record(value)
          return { id: String(i), label: text(choice.label), result: text(choice.result) }
        }),
      }
    default:
      return invalid()
  }
}

function slide(value: unknown, index: number): Slide {
  const s = record(value)
  const color = text(s.color)
  const item = activity(s.activity)
  if (
    !/^#[a-f0-9]{6}$/i.test(color) ||
    typeof s.required !== 'boolean' ||
    (item.kind === 'Text' && s.required)
  )
    invalid()
  return {
    id: 'slide-' + index,
    color,
    activity: item,
    required: s.required,
    title: text(s.title),
    body: text(s.body),
    button: text(s.button),
    seconds: integer(s.seconds, 0, 30),
  }
}

export async function readStory(hash: string): Promise<Project> {
  const data = hash.slice(prefix.length)
  if (!hash.startsWith(prefix) || data.length > maxPayload || !/^[\w-]+$/.test(data)) invalid()
  const binary = atob(data.replaceAll('-', '+').replaceAll('_', '/'))
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  // Check the decoded size while reading, before allocating the full text or parsing JSON.
  let size = 0
  const stream = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream('deflate'))
    .pipeThrough(
      new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, controller) {
          size += chunk.length
          if (size > maxBytes) invalid()
          controller.enqueue(chunk)
        },
      }),
    )
  const project = record(await new Response(stream).json())
  return { name: text(project.name), slides: items(project.slides, 1).map(slide) }
}
