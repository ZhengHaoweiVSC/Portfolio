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
  const edge = 408
  const sphere = scratch(edge,edge)
  const pixels = sphere.createImageData(edge,edge)
  const points = []
  for (let row=0;row<edge;row++) for (let col=0;col<edge;col++) {
    const x=(col+.5)*2/edge-1, y=(row+.5)*2/edge-1
    const z=Math.sqrt(1-x*x-y*y)
    if(z>0)points.push([4*(row*edge+col),x,y,z])
  }

  function globe({x:cx,y:cy,r},[longitude,lat,wind],i,sun,time) {
    const tilt = [-.23,.29,-.13][i]
    const ct = Math.cos(tilt), st = Math.sin(tilt), cl = Math.cos(lat), sl = Math.sin(lat)
    const {data} = pixels
    for(const [j,x,y,z] of points){
      const localY = st*x+ct*y
      const u = (Math.atan2(ct*x-st*y,sl*localY+cl*z)+longitude)*W/(2*Math.PI)+W/2
      const v = Math.asin(cl*localY-sl*z)*H/Math.PI+H/2
      const k = (Math.floor(v)*W+(Math.floor(u)&(W-1)))*4
      if (i===2) {
        const value = moon[k]*(.08+Math.sqrt(clamp(-.86*x+.41*y+.34*z)))
        data[j]=value
        data[j+1]=value
        data[j+2]=value+5
        data[j+3]=255
        continue
      }
      const c = cloud[(Math.floor(v)*W+(Math.floor(u+wind*W)&(W-1)))*4]/255
      const diffuse = clamp((i ? -.54*x-.84*y-.41*z : .57*x-.82*y+.24*z)*1.58+.09)
      const rim = (1-z)**3
      const city = Math.max(0,night[k]-15)*(1-diffuse)*1.8
      const d = Math.hypot(cx+x*r-sun.x,cy+y*r-sun.y)/r
      const burn = time<0 || time>=8 ? 0 : clamp(time*1.1-d)
      const heat = (1-clamp(d))**3*155 + 250*burn
      for(let color=0;color<3;color++){
        const ground = day[k+color]*(.8+color*.13)
        data[j+color] = (ground+(263-ground)*c)*Math.sqrt(diffuse)
          +rim*(27+color*42)+city*(1-color*.37)+heat*(1-color*.42)+color*6
      }
      data[j+3]=255*(1-burn)
    }
    sphere.putImageData(pixels,0,0)
    if(i!==2) light(ctx,cx,cy,r*1.12,[[0,'#0000'],[.84,'#0000'],[.89,'#508eff99'],[1,'#0000']])
    ctx.drawImage(sphere.canvas,cx-r,cy-r,2*r,2*r)
  }

  return {
    draw({w,h,scale,sun,planets,index,focus=0},angles,{blast}){
      if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h}
      ctx.clearRect(0,0,w,h)
      const visibility = blast<0 ? 1 : blast<8 ? clamp(3-blast) : clamp((blast-8)/4)
      planets.forEach((planet,i)=>{
        ctx.globalAlpha=(i===2 ? 1 : visibility)*(index===i?1:1-focus)
        if(ctx.globalAlpha)globe(planet,angles[i],i,sun,blast)
      })
      ctx.globalAlpha=(1-focus*.8)*(blast<0 ? 1 : clamp(8-blast)+clamp((blast-8)/4))
      const expansion = blast>=0 && blast<8 ? 1+blast*1.7 : 1
      light(ctx,sun.x,sun.y,scale*.28*expansion,[[0,'#fff'],[.05,'#fff6c7'],
        [.15,'#ff9535db'],[.45,'#fc62312e'],[1,'#ff6b2100']])
      ctx.globalAlpha=1
    },
    dispose(){}
  }
}
