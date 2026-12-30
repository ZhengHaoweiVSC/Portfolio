import assert from 'node:assert/strict'
import test from 'node:test'
import { anniversary, cycle, inspect, layout, units, initialGap } from '../src/scene/orbit.js'

const hit = Date.UTC(2027,11,30,20)

test('the same UTC anniversary is used across reloads, years and leap days', () => {
  assert.equal(anniversary(2027),hit)
  assert.equal(cycle(anniversary(2026)+3600000).end,hit)
  assert.equal(cycle(anniversary(2026)+3600000).left,365*86400-3600)
  assert.equal(cycle(hit+12000).left,366*86400-12)
  assert.deepEqual(units(86400*364+7*3600+3*60+2),['364','07','03','02'])
  assert.deepEqual(units(cycle(hit-1).left),['000','00','00','01'])
})

test('both Earths approach continuously, break up and return', () => {
  let previous=initialGap
  for (const delta of [364*86400,180*86400,20*86400,22,5,.1,0]){
    const {gap}=cycle(hit-delta*1000)
    assert.ok(gap<previous && gap>=0)
    previous=gap
  }
  assert.equal(cycle(hit).gap,0)
  assert.equal(cycle(hit).left,0)
  assert.equal(cycle(hit+3900).blast,3.9)
  assert.equal(cycle(hit+12000).blast,-1)
  assert.equal(cycle(hit+2000,true).blast,-1)
  assert.ok(cycle(hit+12000).gap>.519)
})

test('viewport changes preserve tangency, hit regions and the inspection side', () => {
  for(const [w,h] of [[320,568],[390,844],[639,700],[768,1024],[932,430],[1024,768],[1280,720],[1440,900],[2560,1080]]){
    for(const gap of [0,initialGap/2,initialGap]){
      const scene=layout(w,h,gap)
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
        assert.ok(i?p.x>w*.5:p.x<w*.5)
      }
    }
  }
})
