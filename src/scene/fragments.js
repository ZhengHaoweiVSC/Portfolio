// Normalized distance and seconds. Tabulate radial paths once on impact so
// replaying a timestamp or dropping a frame never changes a fragment's path.
const rate = 60
const duration = 8
const paths = []
export function travel(speedIndex, age) {
  let track = paths[speedIndex]
  if (!track) {
    track = paths[speedIndex] = new Float32Array(rate*duration+1)
    const core = .12, gravity = .001
    let v = .07 + .27 * speedIndex / 63
    for (let frame=1;frame<track.length;frame++) {
      const r = track[frame-1]
      v -= gravity / (core+r)**2 / rate
      track[frame] = Math.max(0,r+v/rate)
      if (!track[frame]) break
    }
  }
  const sample = Math.min(duration*rate,Math.max(0,age*rate))
  const n = Math.floor(sample)
  return track[n]+(track[Math.ceil(sample)]-track[n])*(sample-n)
}

let fragments
export function ejecta() {
  if (fragments) return fragments
  let seed=901
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  fragments=Array.from({length:2400},()=>{
    const angle=rand()*Math.PI*2
    const z=rand()*2-1
    const plane=Math.sqrt(1-z*z)
    return {
      x:Math.cos(angle)*plane,y:Math.sin(angle)*plane,z,angle,
      start:rand()*2.2,speed:Math.floor(rand()*64),
      size:.0006+rand()**10*.005,spin:rand()*6-3,hot:rand()
    }
  })
  return fragments
}
