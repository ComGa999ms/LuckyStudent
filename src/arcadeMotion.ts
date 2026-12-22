export const radius=15, pinRadius=9
export const rows=11
export const extension=(rows-7)*40
export const floorY=397+extension
const dividerY=355+extension
export const pins=Array.from({length:rows},(_,row)=>
  Array.from({length:7-row%2},(_,i)=>({x:100+100*i+50*(row%2),y:83+row*40}))).flat()

// Integrate independently of the display refresh rate. Replay the same contacts for sound and light.
export function simulate(slot:number,seed:number){
  const dt=1/300
  let x=100+100*slot,y=28,vx=(seed%2?1:-1)*(17+seed%37),vy=0
  const frames=[{x,y}]
  const hits:{frame:number;pin:number;force:number}[]=[]
  let floor=-1
  function collide(px:number,py:number,r:number,pin:number){
    const dx=x-px,dy=y-py
    if(dx*dx+dy*dy>=r*r)return
    const dist=Math.hypot(dx,dy)||1
    const nx=dx/dist,ny=dy/dist
    x=px+r*nx
    y=py+r*ny
    const speed=vx*nx+vy*ny
    if(speed>=0)return
    vx-=1.66*speed*nx
    vy-=1.66*speed*ny
    if(Math.abs(vx)<12&&ny<-.95)vx=(nx<0?-1:1)*18
    if(speed< -24)hits.push({frame:frames.length,pin,force:-speed})
  }
  for(let frame=1;frame<=4500;frame++){
    vy+=900*dt
    x+=vx*dt
    y+=vy*dt
    if(x<69||x>731){
      x=Math.max(69,Math.min(731,x))
      vx*=-.78
    }
    for(let i=0;i<pins.length;i++){
      const p=pins[i]
      if(Math.abs(p.y-y)<radius+pinRadius)collide(p.x,p.y,radius+pinRadius,i)
    }
    if(y>dividerY-radius-4)for(let i=1;i<=6;i++)collide(50+100*i,Math.max(y,dividerY),radius+4,-1)
    if(y>=floorY){
      y=floorY
      if(floor<0)floor=frame
      if(vy>30)hits.push({frame,pin:-2,force:vy})
      vy=vy>30?-vy*.34:0
      vx*=.84
    }
    frames.push({x,y})
    if(floor>=0&&frame-floor>175&&y>=floorY-.1&&Math.abs(vy)<5)break
  }
  const last=frames.length-1
  // Follow descent without moving the camera back up on every bounce.
  let deepest=0,offset=0
  const camera=frames.map(point=>{
    deepest=Math.max(deepest,point.y)
    const p=Math.min(1,Math.max(0,(deepest-155)/260))
    offset+=(extension*p*p*(3-2*p)-offset)*.055
    return offset
  })
  return {frames,camera,hits:hits.map(h=>({...h,t:h.frame/last*.91})),bin:Math.floor((x-50)/100)}
}
export type Run=ReturnType<typeof simulate>

export function attempts(seed:number){
  return 1+seed%3
}

// Only a new player selection advances the attempt, never the animation clock.
export function clawStep(seed:number,turn:number,t:number){
  return {p:Math.min(1,t/.9),fail:turn+1<attempts(seed)}
}
