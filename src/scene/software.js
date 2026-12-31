// A smaller, CPU-rendered sphere for devices where WebGL2 is disabled.
// The maps, drag state, orientation and anniversary are shared with WebGL.
const W = 2048, H = W / 2
const clamp = n => Math.max(0,Math.min(1,n))
const scratch = (w,h) => {
  const surface = document.createElement('canvas')
  surface.width = w
  surface.height = h
  return surface.getContext('2d')
}

function sample(image) {
  const context = scratch(W,H)
  context.drawImage(image,0,0,W,H)
  return context.getImageData(0,0,W,H).data
}

function light(ctx,x,y,radius,stops) {
  const g = ctx.createRadialGradient(x,y,0,x,y,radius)
  for (const [offset,color] of stops) g.addColorStop(offset,color)
  ctx.fillStyle = g
  ctx.fillRect(x-radius,y-radius,radius*2,radius*2)
}

export function softwareRenderer(canvas,images) {
  const ctx = canvas.getContext('2d')
  const [day,cloud,night] = images.slice(0,3).map(sample)
  const moon = sample(images[4])
  // Reuse a few sizes instead of calculating a 408px disk for a 48px Moon.
  const disks = new Map()
  function disk(radius) {
    const edge = [64,128,224,320,408].find(n=>n>=2*radius) ?? 408
    if (!disks.has(edge)) {
      const sphere=scratch(edge,edge)
      const pixels=sphere.createImageData(edge,edge)
      const points=new Float32Array(edge*edge*4)
      let length=0
      for(let row=0;row<edge;row++) for(let col=0;col<edge;col++){
        const x=(col+.5)*2/edge-1, y=(row+.5)*2/edge-1
        const z2=1-x*x-y*y
        if(z2<=0)continue
        points[length++]=4*(row*edge+col)
        points[length++]=x
        points[length++]=y
        points[length++]=Math.sqrt(z2)
      }
      disks.set(edge,{sphere,pixels,points:points.subarray(0,length)})
    }
    return disks.get(edge)
  }

  function globe({x:cx,y:cy,r},{matrix:m,wind},i,sun,time,[lx,ly,lz],highlight) {
    const {sphere,pixels,points}=disk(r)
    const exposure=1+highlight*(i===2 ? .18 : .12)
    const {data} = pixels
    const sx=(cx-sun.x)/r, sy=(cy-sun.y)/r
    for(let at=0;at<points.length;at+=4){
      const j=points[at], x=points[at+1], y=points[at+2], z=points[at+3]
      const localX = m[0]*x+m[3]*y+m[6]*z
      const localY = m[1]*x+m[4]*y+m[7]*z
      const localZ = m[2]*x+m[5]*y+m[8]*z
      const u = Math.atan2(localX,localZ)*W/(2*Math.PI)+W/2
      const v = Math.min(H-1,Math.asin(Math.max(-1,Math.min(1,localY)))*H/Math.PI+H/2)
      const k = (Math.floor(v)*W+(Math.floor(u)&(W-1)))*4
      const incidence = lx*x+ly*y+lz*z
      if (i===2) {
        const value = moon[k]*(.08+Math.sqrt(clamp(incidence)))*exposure
        data[j]=value
        data[j+1]=value
        data[j+2]=value+5
        data[j+3]=255
        continue
      }
      const c = cloud[(Math.floor(v)*W+(Math.floor(u+wind*W)&(W-1)))*4]/255
      const diffuse = clamp(incidence*1.58+.09)
      const rim = (1-z)**3*(1+.52*highlight)
      const city = Math.max(0,night[k]-15)*(1-diffuse)*1.8
      const d = Math.sqrt((sx+x)**2+(sy+y)**2)
      const burn = time<0 || time>=8 ? 0 : clamp(time*1.1-d)
      const heat = (1-clamp(d))**3*155 + 250*burn
      for(let color=0;color<3;color++){
        const ground = day[k+color]*(.8+color*.13)
        const surface = (ground+(263-ground)*c)*Math.sqrt(diffuse)+city*(1-color*.37)
        data[j+color] = surface*exposure+rim*(27+color*42)+heat*(1-color*.42)+color*6
      }
      data[j+3]=255*(1-burn)
    }
    sphere.putImageData(pixels,0,0)
    if(i!==2) light(ctx,cx,cy,r*1.12,[[0,'#0000'],[.84,'#0000'],[.89,'#508eff99'],[1,'#0000']])
    ctx.drawImage(sphere.canvas,cx-r,cy-r,2*r,2*r)
  }

  return {
    draw({w,h,scale,sun,planets,lights,index,focus=0},angles,{blast},highlights){
      if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h}
      ctx.clearRect(0,0,w,h)
      const visibility = blast<0 ? 1 : blast<8 ? clamp(3-blast) : clamp((blast-8)/4)
      planets.forEach((planet,i)=>{
        ctx.globalAlpha=(i===2 ? 1 : visibility)*(index===i?1:1-focus)
        if(ctx.globalAlpha)globe(planet,angles[i],i,sun,blast,lights[i],highlights[i])
      })
      ctx.globalAlpha=(1-focus)*(blast<0 ? 1 : clamp(8-blast)+clamp((blast-8)/4))
      const expansion = blast>=0 && blast<8 ? 1+blast*1.7 : 1
      light(ctx,sun.x,sun.y,scale*.28*expansion,[[0,'#fff'],[.05,'#fff6c7'],
        [.15,'#ff9535db'],[.45,'#fc62312e'],[1,'#ff6b2100']])
      ctx.globalAlpha=1
    },
    dispose(){}
  }
}
