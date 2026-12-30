import { cycle, layout, inspect } from './orbit'
import { createRenderer, debris, loadMaps } from './render'

export function mountScene(stage) {
  const canvas = stage.querySelector('.space')
  const particles = stage.querySelector('.debris')
  const controls = [...stage.querySelectorAll('.globe')]
  const prefersStill = matchMedia('(prefers-reduced-motion: reduce)')
  const rotations = [[-1.83,.46,0],[1.49,.5,.08],[.05,.10,0]]
  const velocities = rotations.map(()=>[0,0])
  const events = new AbortController()
  const { signal } = events
  let renderer, frame, drag, ignoreClick, size, software=false
  let previous = 0
  let dirty = true
  let width, height

  function position(orbit) {
    size = layout(width,height,orbit.gap)
    stage.classList.toggle('colliding', orbit.blast>=0 && orbit.blast<10)
    stage.classList.toggle('portrait', size.tall)
    controls.forEach((el,i)=>{
      const {x,y,r} = size.planets[i]
      // Pin the text to the safe margins while its line follows the globe.
      const offset = size.tall ? (i ? x : width-x) : (i ? width-x : x)
      const anchor = offset - r * (size.tall ? .45 : .66)
      const margin = Math.max(width*.048,(width-size.scale*2.12)/2)
      el.style.setProperty('--line', anchor - margin + 'px')
      Object.assign(el.style, {
        left: x-r+'px', top:y-r+'px', width:r*2+'px', height:r*2+'px',
      })
    })
  }
  function measure() {
    width = stage.clientWidth
    height = stage.clientHeight
    position(cycle(Date.now(),prefersStill.matches))
    dirty = true
  }
  const observer = new ResizeObserver(measure)
  observer.observe(stage)
  measure()

  function spin(i, dx, dy) {
    rotations[i][0] -= dx
    const limit = i === 2 ? .68 : 1.4
    rotations[i][1] = Math.max(-limit,Math.min(limit,rotations[i][1]+dy))
  }

  controls.forEach((el,i)=>{
    el.addEventListener('pointerdown', e=>{
      if(!e.isPrimary || e.button!==0 || drag)return
      ignoreClick=false
      drag={i,id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,moved:false}
      velocities[i]=[0,0]
      el.setPointerCapture(e.pointerId)
    },{signal})
    el.addEventListener('pointermove',e=>{
      if(drag?.id!==e.pointerId)return
      let dx=e.clientX-drag.x, dy=e.clientY-drag.y
      if(!drag.moved && Math.hypot(dx,dy)<5)return
      const {r}=size.planets[i]
      dx/=r
      dy/=r
      // Keep the dragged point moving under the pointer even on a tilted axis.
      const tilt = [-.23,.29,-.13][i]
      const u = dx*Math.cos(tilt)-dy*Math.sin(tilt)
      const v = dy*Math.cos(tilt)+dx*Math.sin(tilt)
      spin(i,u,v)
      dirty=true
      const dt=Math.max(12,e.timeStamp-drag.t)
      velocities[i]=[u,v].map((value,k)=>.48*velocities[i][k]+.52*Math.max(-5,Math.min(5,value*1000/dt)))
      el.classList.add('spinning')
      Object.assign(drag,{x:e.clientX,y:e.clientY,t:e.timeStamp,moved:true})
    },{signal})
    const finish=e=>{
      if(drag?.id!==e.pointerId)return
      if(e.timeStamp-drag.t>100 || prefersStill.matches)velocities[i]=[0,0]
      ignoreClick=drag.moved
      drag=null
      el.classList.remove('spinning')
    }
    for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,finish,{signal})
    el.addEventListener('click',e=>{
      if(ignoreClick && e.detail>0) e.stopPropagation()
      ignoreClick=false
    },{signal})
    el.addEventListener('keydown',e=>{
      const direction={ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,-.18],ArrowDown:[0,.18]}[e.key]
      if(direction){e.preventDefault();spin(i,...direction);dirty=true}
    },{signal})
  })

  let lastBlast=-1, zoom=0, selected=0
  function animate(timestamp) {
    frame=requestAnimationFrame(animate)
    const still=prefersStill.matches
    const orbit=cycle(Date.now(),still)
    const active=orbit.blast>=0 || orbit.left<24
    const elapsed=timestamp-previous
    const target = stage.dataset.inspect === undefined ? 0 : 1
    if(target)selected=Number(stage.dataset.inspect)
    const fps = target!==zoom || active || drag ? 60 : still ? 1 : 30
    if(!dirty && elapsed<1000/(software ? Math.min(18,fps) : fps)-.5)return
    if(active || lastBlast!==orbit.blast || Math.abs(orbit.gap-size.gap)>.00001){
      position(orbit)
    }
    lastBlast=orbit.blast
    const dt=Math.min(elapsed*.001,.08)
    previous=timestamp
    rotations.forEach((angles,i)=>{
      if(still || drag?.i===i)return
      const velocity=velocities[i]
      spin(i,velocity[0]*dt,velocity[1]*dt)
      velocity[0]*=Math.exp(-dt*3.1)
      velocity[1]*=Math.exp(-dt*4)
      angles[0]+=[.012,-.009,.018][i]*dt
      angles[2]+=.00038*dt
    })
    const change = dt / .54
    zoom = still ? target : zoom+Math.max(-change,Math.min(change,target-zoom))
    const shot = inspect(size,selected,zoom)
    renderer.draw(shot,rotations,orbit)
    debris(particles,shot,orbit.blast)
    dirty=false
  }
  async function start() {
    try {
      const images=await loadMaps()
      if(signal.aborted)return
      renderer=createRenderer(canvas,images)
      if(!renderer){
        const { softwareRenderer }=await import('./software')
        if(signal.aborted)return
        software=true
        renderer=softwareRenderer(canvas,images)
      }
      stage.classList.add('ready')
      frame=requestAnimationFrame(animate)
    }catch(error){
      if(!signal.aborted){
        console.error(error)
        stage.classList.add('unavailable')
      }
    }
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    cancelAnimationFrame(frame)
  },{signal})
  canvas.addEventListener('webglcontextrestored',start,{signal})
  start()
  return ()=>{
    events.abort()
    observer.disconnect()
    cancelAnimationFrame(frame)
    renderer?.dispose()
  }
}
