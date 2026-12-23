let cachedMoon: string | null = null

/** Gera proceduralmente (ruído + crateras) a textura da lua usada na tela de login. */
export function getMoonDataUrl(): string {
  if (cachedMoon) return cachedMoon

  const size = 600
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')!
  const image = context.createImageData(size, size)
  const height = new Float32Array(size * size)
  const random = Math.random

  for (const [scale, amplitude] of [
    [60, 4],
    [20, 2],
    [6, 1],
    [2, 0.5],
  ]) {
    const count = Math.ceil(size / scale) + 2
    const grid = Array.from({ length: count * count }, random)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const gx = Math.floor(x / scale)
        const gy = Math.floor(y / scale)
        const fx = x / scale - gx
        const fy = y / scale - gy
        const index = gy * count + gx
        height[y * size + x] +=
          amplitude *
          ((grid[index] * (1 - fx) + grid[index + 1] * fx) * (1 - fy) +
            (grid[index + count] * (1 - fx) + grid[index + count + 1] * fx) * fy)
      }
    }
  }

  for (let crater = 0; crater < 450; crater++) {
    const radius = 2 + Math.pow(random(), 5) * 40
    const cx = random() * size
    const cy = random() * size
    const depth = Math.min(5, radius * 0.22)
    const minY = Math.max(0, Math.floor(cy - radius * 1.4))
    const maxY = Math.min(size, Math.floor(cy + radius * 1.4))
    const minX = Math.max(0, Math.floor(cx - radius * 1.4))
    const maxX = Math.min(size, Math.floor(cx + radius * 1.4))
    for (let y = minY; y < maxY; y++) {
      for (let x = minX; x < maxX; x++) {
        const q = Math.hypot(x - cx, y - cy) / radius
        height[y * size + x] +=
          q < 1 ? depth * (q * q - 0.7) : q < 1.4 ? (depth * 0.3 * (1.4 - q)) / 0.4 : 0
      }
    }
  }

  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const nx = (x / size) * 2 - 1
      const ny = (y / size) * 2 - 1
      const q = nx * nx + ny * ny
      if (q > 1) continue
      const index = y * size + x
      const shade = Math.max(
        0,
        (nx - (height[index + 1] - height[index - 1]) * 0.45) * -0.35 +
          (ny - (height[index + size] - height[index - size]) * 0.45) * -0.7 +
          Math.sqrt(1 - q) * 0.45,
      )
      const tone = Math.min(185, 8 + shade * (95 + height[index] * 6))
      image.data.set([tone, tone + 2, tone, Math.min(255, (1 - q) * size * 120)], index * 4)
    }
  }

  context.putImageData(image, 0, 0)
  cachedMoon = canvas.toDataURL()
  return cachedMoon
}
