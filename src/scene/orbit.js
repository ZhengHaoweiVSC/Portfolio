// One global timeline. Each UTC anniversary includes the leap day if there is one.
export const anniversary = year => Date.UTC(year, 11, 30, 20)
export const aftermath = 12
export const initialGap = .52

export function cycle(now, reduced = false) {
  let year = new Date(now).getUTCFullYear()
  if (now < anniversary(year)) year--
  const start = anniversary(year)
  const end = anniversary(year + 1)
  const elapsed = (now - start) / 1000
  const blast = !reduced && elapsed < aftermath ? elapsed : -1
  // The last short stretch accelerates perceptibly as the surfaces touch.
  const left = (end - now) / 1000
  const fraction = (end - now) / (end - start)
  const gap = blast >= 0 && blast < 8 ? 0 : (initialGap - .04) * fraction + .04 * Math.min(1, left / 22)
  return { blast, gap, end, left: blast >= 0 && blast < 8 ? 0 : Math.ceil(left) }
}

export function units(seconds) {
  return [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60, seconds % 60]
    .map((n, i) => String(n).padStart(i === 0 ? 3 : 2, '0'))
}

// Positions in CSS pixels also drive the two native button hit regions and callouts.
export function layout(w, h, gap) {
  const tall = w / h < 1.03
  const scale = tall ? Math.min(w * 1.06, h * .62) : Math.min(h * .90, w * .534)
  const angle = tall ? 1.14 : .525
  const a = scale * .24, b = scale * .283
  const distance = (a + b) * (1 + gap)
  const dx = Math.cos(angle) * distance / 2, dy = Math.sin(angle) * distance / 2
  const cx = w / 2 + (a - b) * (tall ? .42 : .16), cy = h * .514 + (a - b) / 2
  const planets = [{ x: cx - dx, y: cy - dy, r: a }, { x: cx + dx, y: cy + dy, r: b }]
  const radius = Math.max(22,Math.min(w * .073,h * (tall ? .041 : .058)))
  const moon = {
    x: w * (tall ? .944 : .916) - radius,
    y: tall ? Math.max(68+radius,h*.155) : Math.max(64+radius,h*.245),
    r: radius,
  }
  planets.push(moon)
  const sun = { x: cx + (a - b) / 2 * Math.cos(angle), y: cy + (a - b) / 2 * Math.sin(angle) }
  return { w, h, scale, tall, planets, sun, gap }
}

// Dolly into the chosen hemisphere without changing its rotation. The reading
// pane occupies the far side of the screen, away from the selected Earth.
export function inspect(view, index, progress) {
  const { w, h, planets, sun } = view
  if (!progress || w < 820) return view
  const t = 1 - (1-progress)**3
  const focus = planets[index]
  const free = w - Math.min(590, w * .51)
  const target = index ? w-free*.49 : free*.49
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
