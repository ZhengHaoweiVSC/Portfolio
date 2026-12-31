// One global timeline. Each UTC anniversary includes the leap day if there is one.
export const anniversary = year => Date.UTC(year, 0, 1)
export const aftermath = 12
export const initialGap = .52
const initialDistance = 1 + initialGap
const contactAngle = Math.acos(Math.sqrt(1 / initialDistance))
const fallTime = angle => angle + Math.sin(angle)*Math.cos(angle)
const contactTime = fallTime(contactAngle)

// Radial free fall from rest. In units of the contact separation, r = r0 cos² θ.
// Solve the time equation on the short, monotone arc from rest to contact.
export function separation(phase) {
  if (phase <= 0) return initialGap
  if (phase >= 1) return 0
  let angle = phase * contactAngle
  for (let step = 0; step < 4; step++)
    angle -= (fallTime(angle) - phase * contactTime) / (2 * Math.cos(angle)**2)
  return Math.max(0, initialDistance * Math.cos(angle)**2 - 1)
}

export function cycle(now, reduced = false) {
  const year = new Date(now).getUTCFullYear()
  const start = anniversary(year)
  const end = anniversary(year + 1)
  const elapsed = (now - start) / 1000
  const blast = !reduced && elapsed < aftermath ? elapsed : -1
  // Compress the last 4% of the fall into the final 22 seconds, with no step in speed.
  const left = (end - now) / 1000
  const phase = .96 * (now-start)/(end-start) + .04 * Math.max(0,1-left/22)**2
  const gap = blast >= 0 && blast < 8 ? 0 : separation(phase)
  return { blast, gap, end, left: Math.ceil(left) }
}

export function units(seconds) {
  return [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60, seconds % 60]
    .map((n, i) => String(n).padStart(i === 0 ? 3 : 2, '0'))
}

// Compute directions before the inspection camera moves. Positive depth is
// towards the camera. The day Earth is further away than the night Earth.
function sunlight(body, sun, depth) {
  const x = sun.x - body.x, y = sun.y - body.y
  const length = Math.hypot(x,y,depth)
  return [x/length, y/length, depth/length]
}

// The same CSS pixel coordinates drive the renderers and native hit regions.
export function layout(w, h, gap) {
  const tall = w / h < 1.03
  const scale = tall ? Math.min(w * 1.06, h * .62) : Math.min(h * .90, w * .534)
  const angle = tall ? 1.14 : .525
  const a = scale * .24, b = scale * .283
  const distance = (a + b) * (1 + gap)
  const dx = Math.cos(angle) * distance / 2, dy = Math.sin(angle) * distance / 2
  const cx = w / 2 + (a - b) * (tall ? .42 : .16), cy = h * .514 + (a - b) / 2
  const planets = [{ x: cx - dx, y: cy - dy, r: a }, { x: cx + dx, y: cy + dy, r: b }]
  // Anchor the Moon below the opening position of Experience. It stays
  // within reach, clear of the closing Earths, even when the year resets.
  const radius = Math.max(24,Math.min(w * .074,a * .30))
  const start = (a+b)*initialDistance/2
  const inset = tall ? Math.max(0, (536-h)*.16) : 0
  const moon = {
    x: Math.max(radius+14, cx - Math.cos(angle)*start - a*(tall ? .72 : .8) - 1.32*inset),
    y: cy + a*(tall ? .22 : .94) - inset,
    r: radius,
  }
  planets.push(moon)
  const sun = { x: cx + (a - b) / 2 * Math.cos(angle), y: cy + (a - b) / 2 * Math.sin(angle) }
  const lights = planets.map((p,i) => sunlight(p, sun, scale * [.155,-.13,.18][i]))
  return { w, h, scale, tall, planets, sun, lights, gap }
}

// Dolly into the chosen hemisphere without changing its rotation. The reading
// pane occupies the far side of the screen, away from the selected Earth.
export function inspect(view, index, progress) {
  const { w, h, planets, sun } = view
  if (!progress || w < 820) return view
  const t = progress
  const focus = planets[index]
  const free = w - Math.min(590, w * .51)
  const target = index===1 ? w-free*.49 : free*.49
  const portrait = index!==2 && h>=540
  const radius = Math.min(h*(portrait ? .33 : .397),free*.445)
  const zoom = 1 + (radius/focus.r-1)*t
  const offsetX = (target-focus.x)*t
  const offsetY = (h*(portrait ? .398 : .5)-focus.y)*t
  const project = p => ({
    x: focus.x + (p.x-focus.x)*zoom + offsetX,
    y: focus.y + (p.y-focus.y)*zoom + offsetY,
  })
  // When following the Moon, keep the distant Earths at their current
  // scale while they fade instead of flying past them.
  const lunar = index===2
  return { ...view, scale:lunar ? view.scale : view.scale*zoom, sun:lunar ? sun : project(sun),
    planets:planets.map((p,i)=>lunar && i!==2 ? p : {...project(p),r:p.r*zoom}), focus:t, index }
}
