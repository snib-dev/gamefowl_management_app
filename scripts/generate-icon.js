/**
 * Generates gamefowl-themed app icons using pngjs.
 * Run: node scripts/generate-icon.js
 */
const { PNG } = require('pngjs')
const fs = require('fs')
const path = require('path')

// ── Primitive drawing helpers ─────────────────────────────────────────────────

function setPixel(png, x, y, r, g, b, a = 255) {
  x = Math.round(x); y = Math.round(y)
  if (x < 0 || x >= png.width || y < 0 || y >= png.height) return
  const idx = (png.width * y + x) * 4
  const alpha = a / 255
  const invAlpha = 1 - alpha
  png.data[idx + 0] = Math.round(png.data[idx + 0] * invAlpha + r * alpha)
  png.data[idx + 1] = Math.round(png.data[idx + 1] * invAlpha + g * alpha)
  png.data[idx + 2] = Math.round(png.data[idx + 2] * invAlpha + b * alpha)
  png.data[idx + 3] = Math.min(255, png.data[idx + 3] + a)
}

function fillRect(png, x, y, w, h, r, g, b, a = 255) {
  for (let py = y; py < y + h; py++)
    for (let px = x; px < x + w; px++)
      setPixel(png, px, py, r, g, b, a)
}

// Filled circle with simple AA on the edge
function fillCircle(png, cx, cy, radius, r, g, b) {
  const r2 = radius * radius
  for (let py = Math.floor(cy - radius - 1); py <= cy + radius + 1; py++) {
    for (let px = Math.floor(cx - radius - 1); px <= cx + radius + 1; px++) {
      const dx = px - cx, dy = py - cy
      const dist2 = dx * dx + dy * dy
      if (dist2 < r2) {
        setPixel(png, px, py, r, g, b, 255)
      } else {
        const dist = Math.sqrt(dist2)
        const aa = Math.max(0, 1 - (dist - radius))
        if (aa > 0) setPixel(png, px, py, r, g, b, Math.round(aa * 255))
      }
    }
  }
}

// Filled ellipse
function fillEllipse(png, cx, cy, rx, ry, r, g, b) {
  for (let py = Math.floor(cy - ry - 1); py <= cy + ry + 1; py++) {
    for (let px = Math.floor(cx - rx - 1); px <= cx + rx + 1; px++) {
      const dx = (px - cx) / rx, dy = (py - cy) / ry
      const dist2 = dx * dx + dy * dy
      if (dist2 <= 1) {
        setPixel(png, px, py, r, g, b, 255)
      }
    }
  }
}

// Filled triangle
function fillTriangle(png, x1, y1, x2, y2, x3, y3, r, g, b) {
  const minY = Math.floor(Math.min(y1, y2, y3))
  const maxY = Math.ceil(Math.max(y1, y2, y3))
  for (let py = minY; py <= maxY; py++) {
    const intersections = []
    const edges = [[x1, y1, x2, y2], [x2, y2, x3, y3], [x3, y3, x1, y1]]
    for (const [ax, ay, bx, by] of edges) {
      if ((ay <= py && by > py) || (by <= py && ay > py)) {
        const t = (py - ay) / (by - ay)
        intersections.push(ax + t * (bx - ax))
      }
    }
    intersections.sort((a, b) => a - b)
    for (let i = 0; i < intersections.length - 1; i += 2) {
      for (let px = Math.round(intersections[i]); px <= Math.round(intersections[i + 1]); px++) {
        setPixel(png, px, py, r, g, b, 255)
      }
    }
  }
}

// Thick line
function drawLine(png, x1, y1, x2, y2, thickness, r, g, b) {
  const dx = x2 - x1, dy = y2 - y1
  const len = Math.sqrt(dx * dx + dy * dy)
  const nx = -dy / len, ny = dx / len
  const hw = thickness / 2
  fillTriangle(png,
    x1 + nx * hw, y1 + ny * hw,
    x1 - nx * hw, y1 - ny * hw,
    x2 - nx * hw, y2 - ny * hw,
    r, g, b)
  fillTriangle(png,
    x1 + nx * hw, y1 + ny * hw,
    x2 + nx * hw, y2 + ny * hw,
    x2 - nx * hw, y2 - ny * hw,
    r, g, b)
}

// ── Icon drawing ──────────────────────────────────────────────────────────────

// Colors
const BG      = [28,  15, 10]
const GOLD    = [212, 133, 26]
const RED     = [194,  65, 12]
const YELLOW  = [245, 158, 11]
const WHITE   = [255, 255, 255]
const DARK    = [15,   8,  5]

function drawRoosterIcon(png) {
  const S = png.width
  const s = S / 1024 // scale factor

  // Background fill
  fillRect(png, 0, 0, S, S, ...BG)

  // Outer gold ring
  fillCircle(png, S/2, S/2, 460*s, ...GOLD)
  fillCircle(png, S/2, S/2, 440*s, ...BG)

  // Inner gold ring accent
  fillCircle(png, S/2, S/2, 420*s, ...GOLD)
  fillCircle(png, S/2, S/2, 406*s, ...BG)

  // ── Rooster silhouette (centered, facing right) ──

  // COMB — 3 triangular peaks, left-center of image
  // Peaks from left to right above head
  fillTriangle(png,
    380*s, 430*s,   // left base
    408*s, 270*s,   // apex (left)
    436*s, 430*s,   // right base
    ...RED)
  fillTriangle(png,
    440*s, 420*s,
    472*s, 230*s,   // apex (middle, tallest)
    504*s, 420*s,
    ...RED)
  fillTriangle(png,
    508*s, 430*s,
    534*s, 275*s,   // apex (right)
    560*s, 430*s,
    ...RED)

  // HEAD circle
  fillCircle(png, 490*s, 545*s, 155*s, ...GOLD)

  // WATTLE — hanging below beak
  fillEllipse(png, 640*s, 670*s, 36*s, 55*s, ...RED)

  // BEAK — triangle pointing right
  fillTriangle(png,
    635*s, 530*s,   // base top
    730*s, 550*s,   // tip
    635*s, 590*s,   // base bottom
    ...YELLOW)

  // EYE — dark with white highlight
  fillCircle(png, 590*s, 520*s, 28*s, ...DARK)
  fillCircle(png, 597*s, 513*s, 12*s, ...WHITE)

  // NECK connecting head to body
  fillTriangle(png,
    390*s, 600*s,
    380*s, 700*s,
    520*s, 720*s,
    ...GOLD)
  fillTriangle(png,
    390*s, 600*s,
    520*s, 720*s,
    500*s, 590*s,
    ...GOLD)

  // BODY — main oval
  fillEllipse(png, 470*s, 730*s, 160*s, 100*s, ...GOLD)

  // TAIL FEATHERS — fan of lines going upper-left from rear
  const tailBase = [310*s, 700*s]
  const tails = [
    [160*s, 430*s, 14*s],
    [200*s, 380*s, 13*s],
    [145*s, 500*s, 12*s],
    [240*s, 410*s, 11*s],
    [170*s, 560*s, 11*s],
  ]
  for (const [tx, ty, thick] of tails) {
    drawLine(png, tailBase[0], tailBase[1], tx, ty, thick*s, ...GOLD)
  }

  // WING detail — curved line
  drawLine(png, 380*s, 660*s, 500*s, 630*s, 8*s, 180, 110, 18)
  drawLine(png, 500*s, 630*s, 600*s, 660*s, 8*s, 180, 110, 18)

  // LEGS
  drawLine(png, 430*s, 825*s, 400*s, 930*s, 16*s, ...GOLD)
  drawLine(png, 510*s, 825*s, 540*s, 930*s, 16*s, ...GOLD)

  // FEET
  drawLine(png, 400*s, 930*s, 355*s, 950*s, 12*s, ...GOLD)
  drawLine(png, 400*s, 930*s, 410*s, 970*s, 12*s, ...GOLD)
  drawLine(png, 400*s, 930*s, 430*s, 950*s, 10*s, ...GOLD)
  drawLine(png, 540*s, 930*s, 505*s, 950*s, 12*s, ...GOLD)
  drawLine(png, 540*s, 930*s, 548*s, 970*s, 12*s, ...GOLD)
  drawLine(png, 540*s, 930*s, 565*s, 948*s, 10*s, ...GOLD)

  // SPURS on ankles
  drawLine(png, 403*s, 905*s, 374*s, 885*s, 10*s, ...GOLD)
  drawLine(png, 537*s, 905*s, 564*s, 882*s, 10*s, ...GOLD)
}

// ── Generate files ────────────────────────────────────────────────────────────

function generatePNG(size, outPath) {
  const png = new PNG({ width: size, height: size, filterType: -1 })
  png.data = Buffer.alloc(size * size * 4, 0)
  drawRoosterIcon(png)
  const buf = PNG.sync.write(png)
  fs.writeFileSync(outPath, buf)
  console.log(`✓ Generated ${outPath} (${size}x${size})`)
}

const assetsDir = path.join(__dirname, '..', 'assets')

generatePNG(1024, path.join(assetsDir, 'icon.png'))
generatePNG(512,  path.join(assetsDir, 'splash-icon.png'))
generatePNG(512,  path.join(assetsDir, 'android-icon-foreground.png'))
generatePNG(512,  path.join(assetsDir, 'favicon.png'))

// Android background — solid dark color
function generateSolidPNG(size, outPath, r, g, b) {
  const png = new PNG({ width: size, height: size, filterType: -1 })
  png.data = Buffer.alloc(size * size * 4, 0)
  fillRect(png, 0, 0, size, size, r, g, b)
  const buf = PNG.sync.write(png)
  fs.writeFileSync(outPath, buf)
  console.log(`✓ Generated ${outPath} (${size}x${size})`)
}

generateSolidPNG(512, path.join(assetsDir, 'android-icon-background.png'), ...BG)
generateSolidPNG(512, path.join(assetsDir, 'android-icon-monochrome.png'), 255, 255, 255)

console.log('\n✅ All assets generated. Restart Expo to see changes.')
