import { cycle, layout, inspect, initialGap } from './orbit'
import { orientation, spin, drift } from './spin'
import { createRenderer, debris, loadMaps } from './render'

export function mountScene(stage) {
  let canvas = stage.querySelector('.space')
  const particles = stage.querySelector('.debris')
  const controls = [...stage.querySelectorAll('.globe')]
  const hours = stage.querySelector('.timer [data-unit="h"]')
  const name = stage.querySelector('h1')
  const email = stage.querySelector('.email')
  const prefersStill = matchMedia('(prefers-reduced-motion: reduce)')
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)')
  const highlights = new Float32Array(controls.length)
  let hovered = -1, focused = -1
  const rotations = [orientation(-1.83,.46,-.23),orientation(1.49,.5,.29,.08),orientation(.05,.10,-.13)]
  const velocities = rotations.map(()=>[0,0])
  const events = new AbortController()
  const { signal } = events
  let renderer, frame, drag, ignoreClick, size, software=false
  let previous = 0
  let dirty = true
  let width, height, clock

  function position(orbit) {
    size = layout(width,height,orbit.gap,clock)
    stage.classList.toggle('colliding', orbit.blast>=0 && orbit.blast<10)
    stage.classList.toggle('portrait', size.tall)
    const [experience,,moon] = size.planets
    // The portrait leader normally meets Experience at 60% of its diameter.
    controls[0].style.setProperty('--headroom', experience.y + .2*experience.r - moon.y - moon.r + 'px')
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
    const bounds = stage.getBoundingClientRect()
    const hour = hours.getBoundingClientRect()
    width = bounds.width
    height = bounds.height
    clock = { x:hour.left+hour.width/2-bounds.left, bottom:hour.bottom-bounds.top }
    // Reserve space for the widest orbit. Contact stays in one spot all year.
    const heading = name.getBoundingClientRect()
    const link = email.getBoundingClientRect()
    const earth = layout(width,height,initialGap,clock).planets[0]
    const dx = Math.max(0,earth.x - (heading.left-bounds.left + link.width))
    const dy = Math.max(0,earth.y - (heading.bottom-bounds.top + link.height))
    email.classList.toggle('lower',Math.hypot(dx,dy) < earth.r + 14)
    position(cycle(Date.now(),prefersStill.matches))
    dirty = true
  }
  const observer = new ResizeObserver(measure)
  observer.observe(stage)
  observer.observe(hours)
  observer.observe(email)
  observer.observe(name)
  observer.observe(stage.querySelector('.countdown'))
  measure()

  controls.forEach((el,i)=>{
    el.addEventListener('pointerenter', e=>{
      if(e.pointerType!=='touch' && finePointer.matches) { hovered=i; dirty=true }
    },{signal})
    el.addEventListener('pointerleave', ()=>{
      if(hovered===i) { hovered=-1; dirty=true }
    },{signal})
    el.addEventListener('focus', ()=>{
      if(el.matches(':focus-visible')) { focused=i; dirty=true }
    },{signal})
    el.addEventListener('blur', ()=>{ focused=-1; dirty=true },{signal})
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
      spin(rotations[i],dx,dy)
      dirty=true
      const dt=Math.max(12,e.timeStamp-drag.t)
      velocities[i]=[dx,dy].map((value,k)=>.48*velocities[i][k]+.52*Math.max(-5,Math.min(5,value*1000/dt)))
      el.classList.add('spinning')
      Object.assign(drag,{x:e.clientX,y:e.clientY,t:e.timeStamp,moved:true})
    },{signal})
    const finish=e=>{
      if(drag?.id!==e.pointerId)return
      if(e.type!=='pointerup' || e.timeStamp-drag.t>100 || prefersStill.matches)velocities[i]=[0,0]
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
      if(direction){e.preventDefault();velocities[i].fill(0);spin(rotations[i],...direction);dirty=true}
    },{signal})
  })

  let lastBlast=-1, zoom=0, selected=0, nextCheck=0, orbit
  function wake() {
    dirty=true
    previous=nextCheck=0
    velocities.forEach(v=>v.fill(0))
  }
  prefersStill.addEventListener('change',wake,{signal})
  document.addEventListener('visibilitychange',wake,{signal})
  function animate(timestamp) {
    frame=requestAnimationFrame(animate)
    const still=prefersStill.matches
    const target = stage.dataset.inspect === undefined ? 0 : 1
    // No drawing behind an opaque, full-screen reading panel.
    if(document.hidden || (target && width<820)) {
      previous=nextCheck=0
      highlights.fill(0)
      return
    }
    if(target) {
      const index=Number(stage.dataset.inspect)
      if(index!==selected) zoom=0
      selected=index
    }
    if (timestamp >= nextCheck) {
      orbit=cycle(Date.now(),still)
      nextCheck=timestamp + (orbit.blast>=0 || orbit.left<24 ? 0 : 1000)
    }
    const active=orbit.blast>=0 || orbit.left<24
    const candidate=hovered>=0 ? hovered : focused
    const highlight=target || drag || (orbit.blast>=0 && candidate!==2) ? -1 : candidate
    const fading=highlights.some((strength,i)=>strength!==Number(i===highlight))
    const elapsed=timestamp-previous
    const fps = target!==zoom || active || drag || fading ? 60 : still ? 1 : 30
    if(!dirty && elapsed<1000/(software ? Math.min(18,fps) : fps)-.5)return
    const blastChanged=(lastBlast>=0 && lastBlast<10)!==(orbit.blast>=0 && orbit.blast<10)
    if(blastChanged || Math.abs(orbit.gap-size.gap)>.00001){
      position(orbit)
    }
    lastBlast=orbit.blast
    const dt=previous ? Math.min(elapsed*.001,.25) : 0
    previous=timestamp
    // Fade from the current level so changing targets never restarts a pulse.
    const decay=still ? 0 : Math.exp(-dt*22)
    rotations.forEach((body,i)=>{
      const goal=Number(i===highlight)
      const delta=(highlights[i]-goal)*decay
      highlights[i]=Math.abs(delta)<.015 ? goal : goal+delta
      if(still || drag?.i===i)return
      drift(body,velocities[i],i,dt)
    })
    // Reverse from the current camera position if the visitor closes early.
    zoom = still ? target : target + (zoom-target)*Math.exp(-dt*(target ? 12 : 17))
    if(Math.abs(zoom-target)<.002)zoom=target
    const shot = inspect(size,selected,zoom)
    if (!still || dirty || active || fading || zoom!==lastZoom || size.gap!==lastGap) renderer.draw(shot,rotations,orbit,highlights)
    lastZoom=zoom
    lastGap=size.gap
    debris(particles,shot,orbit.blast)
    dirty=false
  }
  let lastZoom=-1, lastGap=-1
  async function start() {
    try {
      const images=await loadMaps()
      if(signal.aborted)return
      try {
        renderer=createRenderer(canvas,images)
      } catch(error) {
        // A canvas with an existing WebGL context cannot acquire a 2D one.
        console.warn('WebGL initialization failed. Using the 2D renderer.',error)
        const replacement=canvas.cloneNode(false)
        canvas.replaceWith(replacement)
        canvas=replacement
        renderer=null
      }
      if(!renderer){
        const { softwareRenderer }=await import('./software')
        if(signal.aborted)return
        software=true
        renderer=softwareRenderer(canvas,images)
      }
      stage.classList.add('ready')
      wake()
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
