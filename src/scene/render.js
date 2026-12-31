import { initialGap } from './orbit'
import fragment from './earth.frag?raw'
import { ejecta, travel } from './fragments'

const vertex = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`

const maps = [
  ['surfaceMap', 'earth/daymap.webp'], ['cloudMap', 'earth/clouds.webp'],
  ['nightMap', 'earth/nightmap.webp'], ['skyMap', 'space.webp'], ['moonMap', 'moon.webp'],
]

export async function loadMaps() {
  return Promise.all(maps.map(async ([, path]) => {
    const image = new Image()
    image.src = path
    await image.decode()
    return image
  }))
}

export function createRenderer(canvas, images) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getAttachedShaders(program).map(shader => gl.getShaderInfoLog(shader))
    throw new Error(log.join(' ') + gl.getProgramInfoLog(program))
  }
  gl.useProgram(program)
  const location = name => gl.getUniformLocation(program, name)
  const uniforms = Object.fromEntries(['resolution','unit','sun','planets','orientation','wind','lights','blast','heat','focus','highlight']
    .map(name => [name, location(name)]))
  const textures = maps.map(([name], i) => {
    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, images[i])
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.uniform1i(location(name), i)
    return texture
  })
  return {
    draw({w,h,scale,planets,sun,lights,focus=0,index}, bodies, {blast,gap}, highlights) {
      const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(3800000/(w*h)))
      const width = Math.round(w*ratio), height = Math.round(h*ratio)
      if(canvas.width !== width || canvas.height !== height){
        canvas.width = width
        canvas.height = height
        gl.viewport(0,0,width,height)
        gl.uniform2f(uniforms.resolution,width,height)
      }
      gl.uniform3fv(uniforms.planets,planets.flatMap(p=>[p.x*ratio,p.y*ratio,p.r*ratio]))
      gl.uniform3fv(uniforms.lights,lights.flat())
      gl.uniform3fv(uniforms.highlight,highlights)
      gl.uniform2f(uniforms.sun,sun.x*ratio,sun.y*ratio)
      gl.uniform1f(uniforms.unit,scale*ratio)
      gl.uniformMatrix3fv(uniforms.orientation,false,bodies.flatMap(b=>b.matrix))
      gl.uniform2f(uniforms.wind,bodies[0].wind,bodies[1].wind)
      gl.uniform3f(uniforms.focus,index===0?focus:0,index===1?focus:0,index===2?focus:0)
      gl.uniform1f(uniforms.blast,blast)
      gl.uniform1f(uniforms.heat,1-gap/initialGap)
      gl.drawArrays(gl.TRIANGLES,0,3)
    },
    dispose() {
      textures.forEach(t=>gl.deleteTexture(t))
      gl.deleteProgram(program)
    }
  }
}

// Ballistic fragments travel out in 3D. Perspective makes near fragments
// larger and faster. Seeded trajectories keep the blast stable across frames.
export function debris(canvas, {w,h,scale,sun}, time) {
  if(time<0 || time>=8) {
    if(!canvas.hidden) canvas.hidden=true
    return
  }
  canvas.hidden=false
  const ctx=canvas.getContext('2d')
  if(canvas.width!==w || canvas.height!==h) { canvas.width=w; canvas.height=h }
  ctx.clearRect(0,0,w,h)
  for (const part of ejecta()) {
    const age=time-part.start
    if(age<=0)continue
    const distance=travel(part.speed,age)
    if(!distance)continue
    const depth=1/Math.max(.1,1-part.z*distance*.58)
    const size=part.size*scale*depth
    const radius=distance*depth*scale
    const x=sun.x+radius*part.x, y=sun.y+radius*part.y
    if(x<0 || x>w || y<0 || y>h)continue
    const rotation=part.angle+part.spin*age
    const c=Math.cos(rotation), s=Math.sin(rotation)
    ctx.globalAlpha=Math.min(1,(8-time)*.6,age*2,radius/(scale*.28))
    ctx.fillStyle=part.hot>.74?'#ffde95':part.hot>.36?'#ff812f':'#54241a'
    ctx.setTransform(c,s,-s,c,x,y)
    ctx.beginPath()
    ctx.moveTo(-size,0)
    ctx.lineTo(-size*.67,-size*.41)
    ctx.lineTo(size,-size*.26)
    ctx.lineTo(.24*size,size*.47)
    ctx.lineTo(-size*.63,size*.25)
    ctx.fill()
  }
  ctx.resetTransform()
}
