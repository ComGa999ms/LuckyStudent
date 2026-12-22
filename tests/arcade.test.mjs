import test from 'node:test'
import assert from 'node:assert/strict'
import {attempts,clawStep,floorY,extension,simulate,pins,radius,pinRadius} from '../src/arcadeMotion.ts'

test('Every launch hits a peg, rebounds and settles inside a pocket',()=>{
  // Both signs and all 37 initial speeds.
  for(let slot=0;slot<7;slot++)for(let seed=0;seed<74;seed++){
    const {frames,hits,bin,camera}=simulate(slot,seed)
    assert(hits.some(h=>h.pin>=0))
    assert(bin>=0&&bin<7)
    const end=frames.at(-1)
    assert(Math.abs(end.x-(100+bin*100))<=36)
    assert(end.y>=floorY-1)
    assert(Math.abs(camera.at(-1)-extension)<1)
    assert(frames.every(({y},i)=>y-camera[i]>=radius&&y-camera[i]<=440-radius))
    for(const {pin,frame} of hits){
      if(pin<0)continue
      const p=pins[pin],a=frames[frame],b=frames[frame+1]
      assert(Math.abs(Math.hypot(a.x-p.x,a.y-p.y)-radius-pinRadius)<1e-6)
      assert((b.x-a.x)*(a.x-p.x)+(b.y-a.y)*(a.y-p.y)>0)
    }
    for(const {x,y} of frames){
      for(const p of pins){
        if(Math.abs(y-p.y)>24)continue
        assert((x-p.x)**2+(y-p.y)**2 >= (radius+pinRadius)**2-1e-6)
      }
    }
  }
})

test('Claw has equal chances for 0, 1 or 2 slips and always lands before reveal',()=>{
  const counts=[0,0,0]
  for(let seed=0;seed<9999;seed++){
    const n=attempts(seed)
    counts[n-1]++
    for(let i=0;i<n;i++){
      const step=clawStep(seed,i,1)
      assert.equal(step.p,1)
      assert.equal(step.fail,i<n-1)
    }
    assert.deepEqual(clawStep(seed,n-1,.91),{p:1,fail:false})
  }
  assert.deepEqual(counts,[3333,3333,3333])
})
