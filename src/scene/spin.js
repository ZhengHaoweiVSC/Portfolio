// Column-major rotations map view normals onto each globe's texture.
// A drag rotates in screen space, while idle rotation follows the globe's
// own axis. Neither depends on latitude, even when a pole faces the viewer.
export const earthRate = 2 * Math.PI / 480

function multiply(a,b) {
  const out = []
  for (let col=0;col<9;col+=3) for (let row=0;row<3;row++)
    out.push(a[row]*b[col]+a[row+3]*b[col+1]+a[row+6]*b[col+2])
  return out
}

function turnY(angle) {
  const c=Math.cos(angle), s=Math.sin(angle)
  return [c,0,-s, 0,1,0, s,0,c]
}

export function orientation(longitude, latitude, tilt, wind=0) {
  const c=Math.cos(tilt), s=Math.sin(tilt)
  const body={ matrix:[c,s,0,-s,c,0,0,0,1], wind }
  spin(body,0,latitude)
  body.matrix=multiply(turnY(longitude),body.matrix)
  return body
}

export function spin(body, dx, dy) {
  const angle=Math.hypot(dx,dy)
  if (!angle) return
  // Rodrigues rotation about the axis perpendicular to the pointer path.
  const x=dy/angle, y=-dx/angle
  const c=Math.cos(angle), s=Math.sin(angle), k=1-c
  body.matrix=multiply(body.matrix, [
    c+k*x*x, k*x*y, -s*y,
    k*x*y, c+k*y*y, s*x,
    s*y, -s*x, c,
  ])
}

export function drift(body, velocity, i, dt) {
  // Integrate exponential decay, so a flick travels the same angle at any refresh rate.
  const decay=Math.exp(-3.1*dt), travel=(1-decay)/3.1
  spin(body,velocity[0]*travel,velocity[1]*travel)
  if (Math.abs(velocity[0])+Math.abs(velocity[1]) < 1e-12) velocity.fill(0)
  else { velocity[0]*=decay; velocity[1]*=decay }
  body.matrix=multiply(turnY((i===2 ? .018 : earthRate)*dt),body.matrix)
  body.wind=(body.wind+.00038*dt)%1
}
