import assert from 'node:assert/strict'
import test from 'node:test'
import { travel } from '../src/scene/fragments.js'
import { orientation, spin, drift, earthRate } from '../src/scene/spin.js'
import { anniversary, cycle, inspect, layout, units, initialGap, separation } from '../src/scene/orbit.js'

const hit = Date.UTC(2027,0,1)

// Representative clock bounds for layout tests. In the browser the controller
// measures the real hours field after font loading and on viewport changes.
function hourBounds(w,h) {
  if(w<=700 || h<=500) {
    const font=Math.min(18,Math.max(14,.0355*w))
    return { x:w*.95-4.65*font, bottom:h*.04+18+1.2*font }
  }
  const font=Math.min(36,Math.max(21,.0177*w))
  return { x:w-Math.min(100,w*.048)-4.95*font, bottom:h*.047+20+1.2*font }
}

test('the same UTC anniversary is used across reloads, years and leap days', () => {
  assert.equal(anniversary(2027),hit)
  assert.equal(cycle(anniversary(2026)+3600000).end,hit)
  assert.equal(cycle(anniversary(2026)+3600000).left,365*86400-3600)
  assert.equal(cycle(hit+12000).left,365*86400-12)
  assert.deepEqual(units(86400*364+7*3600+3*60+2),{d:'364',h:'07',m:'03',s:'02'})
})

test('the days field disappears in the final 24 hours and returns at impact',()=>{
  const display = ms => units(cycle(hit + ms).left)
  assert.deepEqual(display(-86400000),{d:'001',h:'00',m:'00',s:'00'})
  assert.deepEqual(display(-86399000),{h:'23',m:'59',s:'59'})
  assert.deepEqual(display(-1),{h:'00',m:'00',s:'01'})
  assert.deepEqual(display(0),{d:'365',h:'00',m:'00',s:'00'})
  assert.equal(units(cycle(Date.UTC(2028,0,1)).left).d,'366')
})

test('both Earths approach continuously, break up and return', () => {
  let previous=initialGap
  for (const delta of [364*86400,180*86400,20*86400,22,5,.1,0]){
    const {gap}=cycle(hit-delta*1000)
    assert.ok(gap<previous && gap>=0)
    previous=gap
  }
  assert.equal(cycle(hit).gap,0)
  assert.equal(cycle(hit).left,365*86400)
  assert.equal(cycle(hit+3900).blast,3.9)
  assert.equal(cycle(hit+12000).blast,-1)
  assert.equal(cycle(hit+2000,true).blast,-1)
  assert.ok(cycle(hit+12000).gap>.519)
})

test('viewport changes preserve tangency, hit regions and the inspection side', () => {
  for(const [w,h] of [[320,568],[390,844],[639,700],[768,1024],[932,430],[1024,768],[1280,720],[1440,900],[2560,1080]]){
    for(const gap of [0,initialGap/2,initialGap]){
      const scene=layout(w,h,gap,hourBounds(w,h))
      const [a,b]=scene.planets
      assert.ok(Math.abs(Math.hypot(b.x-a.x,b.y-a.y)-(a.r+b.r)*(1+gap))<1e-6)
      for(const p of scene.planets) {
        assert.ok(p.x-p.r>0 && p.y-p.r>0 && p.x+p.r<w && p.y+p.r<h)
        if(gap===0 && p!==scene.planets[2])assert.ok(Math.abs(Math.hypot(scene.sun.x-p.x,scene.sun.y-p.y)-p.r)<1e-6)
      }
      const moon=scene.planets[2]
      for (const p of [a,b]) assert.ok(Math.hypot(moon.x-p.x,moon.y-p.y)>p.r+moon.r)
      if(w>=820)for(const i of [0,1,2]){
        const p=inspect(scene,i,1).planets[i]
        assert.ok(i===0?p.x<w*.5:p.x>w*.5)
      }
    }
  }
})

test('resets on the exact first millisecond of every UTC year, including Gregorian century exceptions',()=>{
  for(const [year,days] of [[2000,366],[2026,365],[2027,365],[2028,366],[2100,365],[2400,366]]){
    const t=Date.UTC(year,0,1)
    assert.equal(cycle(t-1).left,1)
    assert.equal(cycle(t-1).blast,-1)
    assert.ok(cycle(t-1).gap<.00001)
    assert.equal(cycle(t).blast,0)
    assert.equal(cycle(t).left,days*86400)
    assert.equal(cycle(t).end,Date.UTC(year+1,0,1))
    assert.ok(cycle(t+12000).gap>initialGap-1e-9)
    assert.equal(cycle(t+12000).left,days*86400-12)
    assert.equal(cycle(t+12000).blast,-1)
    assert.equal(cycle(t,true).gap,initialGap)
  }
  assert.equal(cycle(Date.UTC(2028,1,28)).left-cycle(Date.UTC(2028,2,1)).left,2*86400)
})

test('radial approach accelerates with inverse-square separation before the final time compression',()=>{
  const step=.0001
  const acceleration=x=>(2*separation(x)-separation(x-step)-separation(x+step))/step**2
  const gravity=x=>acceleration(x)*(1+separation(x))**2
  for (const t of [.1,.3,.6,.9]){
    assert.ok(acceleration(t)>0)
    assert.ok(Math.abs(gravity(t)-gravity(.5))<1e-6)
  }
})

test('all lit sides face the same source at every stage and stay fixed during inspection',()=>{
  for(const [w,h] of [[320,568],[390,844],[768,1024],[1280,800],[1920,1080]]){
    for(let sample=0;sample<=20;sample++){
      const view=layout(w,h,initialGap*sample/20,hourBounds(w,h))
      view.planets.forEach((p,i)=>{
        const [lx,ly,lz]=view.lights[i]
        const dx=view.sun.x-p.x,dy=view.sun.y-p.y
        assert.ok(Math.abs(Math.hypot(lx,ly,lz)-1)<1e-12)
        assert.ok(Math.abs(lx*dy-ly*dx)<1e-9 && lx*dx+ly*dy>0)
        for(const progress of [.1,.5,1]) assert.deepEqual(inspect(view,i,progress).lights[i],view.lights[i])
      })
    }
  }
})

test('Moon stays centered below the rendered hours and clear of both Earths',()=>{
  for(let w=320;w<=1700;w+=25)for(let h=320;h<=1200;h+=20){
    const clock=hourBounds(w,h)
    const start=layout(w,h,initialGap,clock).planets[2]
    for (const gap of [0,initialGap/2,initialGap]){
      const {planets:[a,b,m]}=layout(w,h,gap,clock)
      const info=JSON.stringify({w,h,gap,a,b,m})
      assert.deepEqual(m,start)
      assert.equal(m.x,clock.x)
      assert.ok(m.r>=24 && m.x+m.r<=w-14 && m.x-m.r>w/2,info)
      assert.ok(m.y-m.r>=clock.bottom+13 && m.y+m.r<h/2,info)
      for(const p of [a,b])assert.ok(Math.hypot(p.x-m.x,p.y-m.y)>p.r+m.r+8,info)
    }
  }
})

test('clock alignment accounts for font and safe-area shifts at the same viewport size',()=>{
  const first=layout(639,700,initialGap,{x:523.46,bottom:67.59}).planets[2]
  const moved=layout(639,700,initialGap,{x:503.46,bottom:77.59}).planets[2]
  assert.equal(first.x,523.46)
  assert.equal(moved.x,503.46)
  assert.equal(moved.y-first.y,10)
})

function equalMatrix(a,b) {
  assert.equal(a.length,9)
  a.forEach((entry,i)=>assert.ok(Math.abs(entry-b[i])<1e-9))
}

test('unlimited vertical, horizontal and diagonal drags cross both poles and return after full turns',()=>{
  for(const [x,y] of [[0,1],[0,-1],[1,0],[-1,0],[.6,.8]]){
    const body=orientation(-1.8,.46,-.23)
    const start=body.matrix.slice()
    for(let step=0;step<360;step++){
      const prev=body.matrix
      spin(body,x*Math.PI/18,y*Math.PI/18)
      assert.ok(Math.hypot(...body.matrix.map((v,i)=>v-prev[i]))>.2)
    }
    equalMatrix(body.matrix,start)
  }
})

test('both Earths idle at one shared angular speed and flicks are independent of frame rate',()=>{
  const simulate=(i,fps,velocity)=>{
    const body=orientation(0,0,0)
    for(let n=0;n<fps*10;n++)drift(body,velocity,i,1/fps)
    return body.matrix
  }
  for(const i of [0,1]){
    equalMatrix(simulate(i,60,[0,0]),orientation(10*earthRate,0,0).matrix)
    equalMatrix(simulate(i,18,[4,-5]),simulate(i,120,[4,-5]))
  }
})

test('gravity slows escaping debris and pulls slow pieces back, regardless of replay order',()=>{
  const late = travel(63,7.5)
  assert.ok(travel(0,1)>0)
  assert.equal(travel(0,8),0)
  assert.ok(late>travel(63,6.5))
  assert.ok(late-travel(63,6.5)<travel(63,1))
  assert.equal(travel(63,7.5),late)
})
