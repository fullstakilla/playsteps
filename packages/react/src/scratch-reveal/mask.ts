// Only the alpha mask is rasterized. No DOM, images or fonts are copied.
// Bound work independently of device pixel ratio and the total stroke count.
export function createMask() {
  const size = 384
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('Canvas 2D unavailable. Use ScratchReveal.Trigger instead.')
  const ctx = context
  ctx.fillRect(0, 0, size, size)
  ctx.globalCompositeOperation = 'destination-out'
  ctx.lineCap = ctx.lineJoin = 'round'
  let lastX = 0,
    lastY = 0
  function stroke(
    x: number,
    y: number,
    width: number,
    height: number,
    diameter: number,
    first: boolean,
  ) {
    if (!width || !height) return
    ctx.setTransform(size / width, 0, 0, size / height, 0, 0)
    ctx.lineWidth = diameter
    ctx.beginPath()
    if (first) {
      // A tap has no line segment. Some engines skip zero-length strokes.
      ctx.arc(x, y, diameter / 2, 0, 2 * Math.PI)
      ctx.fill()
    } else {
      ctx.moveTo(lastX * width, lastY * height)
      ctx.lineTo(x, y)
      ctx.stroke()
    }
    lastX = x / width
    lastY = y / height
  }
  function flush(cover: HTMLElement) {
    cover.style.maskImage = 'url("' + canvas.toDataURL() + '")'
    const pixels = ctx.getImageData(0, 0, size, size).data
    let cleared = 0
    for (let y = 1; y < size; y += 3) {
      for (let x = 1; x < size; x += 3) if ((pixels[4 * (y * size + x) + 3] ?? 255) < 128) cleared++
    }
    return cleared / (size / 3) ** 2
  }
  return { stroke, flush }
}
