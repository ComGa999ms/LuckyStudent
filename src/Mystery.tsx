import {Cabinet,Plush,animals} from './ClawArt'
import {extension,pins,radius,pinRadius,clawStep,type Run} from './arcadeMotion'
import { memo,useState } from 'react'
import './arcade.css'

const slots = [0,1,2,3,4,5,6]
const colors = ['#ff9eab','#ffca66','#80dccc','#b7a4ff','#fc9967','#84c4ff','#ffd6ad']
const clamp = (x:number)=>Math.min(1,Math.max(0,x))
const ease = (x:number)=>clamp(x)**2*(3-2*clamp(x))
const X = (i:number)=>100+i*100
type Props = {
  run?:Run;turn:number;game:number; serial?:number; slot:number; t:number; seed:number
  onPick:(slot:number)=>void; onSnap:()=>void
}
function Shell({game,children,caption,serial,t,turn,seed}:Props & {children:React.ReactNode;caption:string}){
  return <div className={'arcade arcade'+game}>
    <div className="cabinet">
      <h3>{caption}</h3>
      <div className="machine">{children}</div>
    </div>
    {serial!==undefined&&t>=.91&&(game!==3||!clawStep(seed,turn,t).fail)&&<div className="arcadePrize">STT <strong>{serial}</strong></div>}
  </div>
}
function Buttons({top,height,label,disabled,choose,children}:{
  top:number;height:number;label:string;disabled:(i:number)=>boolean;choose:(i:number)=>void
  children:(i:number)=>React.ReactNode
}){
  return <div className="arcadeButtons" style={{top:top+'%',height:height+'%'}}>
    {slots.map(i=><button key={i} aria-label={label+' '+(i+1)} disabled={disabled(i)}
      onClick={()=>choose(i)}>{children(i)}</button>)}
  </div>
}

function Croc(props:Props){
  const {t,slot,serial,seed,onPick}=props
  const [manual,press]=useState<number[]>([])
  const playing=serial!==undefined
  const count=2+seed%4
  const order=[slot,...manual,...slots.map(i=>(slot+(i+1)*(1+seed%6))%7)]
  const unique=[...new Set(order)]
  const used=playing?unique.slice(0,Math.min(count,1+Math.max(manual.length,Math.floor(t/.76*count)))):[]
  const snap=playing&&(t>=.76||manual.length>=count-1)
  function bite(i:number){
    if(!playing)return onPick(i)
    press([...used.slice(1),i])
    if(used.length+1>=count)props.onSnap()
  }
  const lift=snap?157:playing?4*Math.sin(t*35):0
  const gaze=playing?(used[used.length-1]-3)*5:0
  const caption=!playing?'Chọn một chiếc răng!':snap?'NGOẠM! Ai bị bắt rồi?':'Thoát rồi! Bấm tiếp hoặc chờ cá sấu chọn…'
  return <Shell {...props} caption={caption}>
    <svg viewBox="0 0 800 440" aria-hidden className="croc">
      <defs>
        <linearGradient id="enamel" x2=".25" y2="1">
          <stop stopColor="#fff"/><stop offset=".65" stopColor="#fff9e6"/><stop offset="1" stopColor="#b4cbdc"/>
        </linearGradient>
        <linearGradient id="lime" x2="0" y2="1">
          <stop stopColor="#ccee63"/><stop offset=".55" stopColor="#80d548"/><stop offset="1" stopColor="#39b65d"/>
        </linearGradient>
        <radialGradient id="mouth" cy=".8"><stop stopColor="#a73451"/><stop offset="1" stopColor="#481731"/></radialGradient>
        <radialGradient id="iris" cy=".7"><stop stopColor="#377b77"/><stop offset="1" stopColor="#122743"/></radialGradient>
      </defs>
      <ellipse cx="400" cy="406" rx="330" ry="28" fill="#087e7730"/>
      <path d="M35 165Q-5 367 110 393Q400 461 690 393Q805 367 765 165Z" fill="#26ab62" stroke="#14584b" strokeWidth="9"/>
      <path d="M56 322Q400 390 744 322Q723 407 400 411Q77 407 56 322" fill="#cdec78"/>
      <path d="M57 166Q21 326 115 348Q400 415 685 348Q779 326 743 166Z" fill="url(#mouth)" stroke="#b73951" strokeWidth="15"/>
      <path d="M188 332Q204 249 344 253Q400 260 456 253Q596 249 612 332L400 374Z" fill="#fc7884"/>
      <path d="M400 265v29" stroke="#cb4258" strokeWidth="8" strokeLinecap="round"/>
      <path d="M66 321Q400 411 734 321" stroke="#ff8c83" strokeWidth="42" fill="none" strokeLinecap="round"/>
      {slots.map(i=>{
        const down=used.includes(i)
        return <g key={i} transform={'translate('+X(i)+' '+(360-4*(i-3)**2)+') rotate('+((i-3)*4)+')'}>
          <ellipse cy="2" rx="46" ry="14" fill="#a1374b"/>
          <g className={'incisor tooth'+i+(down?' pressed':'')}>
            <path d="M-39 0Q-46 -42 -29 -76Q-20 -93 0 -94Q20 -93 29 -76Q46 -42 39 0Q0 13 -39 0" fill="url(#enamel)" stroke="#854256" strokeWidth="4"/>
            <path d="M-27 -40Q-26 -74 -7 -80" stroke="white" strokeWidth="9" strokeLinecap="round" fill="none"/>
            <text y="-23" fill="#433445" textAnchor="middle" fontWeight="900" fontSize="33">{i+1}</text>
          </g>
          {down&&<path d="M-15 -12L-3 -2L17 -24" fill="none" stroke="#257b66" strokeWidth="7" strokeLinecap="round"/>}
        </g>
      })}
      {snap&&<rect x="37" y="157" width="726" height="167" rx="80" fill="#6eca52"/>}
      <g className={snap?'upper snap':'upper'} style={{transform:'translateY('+lift+'px)'}}>
        {[0,1,2,3,4,5].map(i=><path key={i} transform={'translate('+(150+100*i)+' '+(175-3*(i-2.5)**2)+')'}
          d="M-30 0Q-23 51 -8 62Q0 69 8 62Q23 51 30 0" fill="url(#enamel)" stroke="#622e40" strokeWidth="4"/>)}
        <path d="M99 143Q122 76 240 69Q400 14 560 69Q678 76 701 143" fill="url(#lime)" stroke="#14584b" strokeWidth="8"/>
        {[226,574].map((cx,i)=><g key={cx} transform={'translate('+cx+' 91)'}>
          <ellipse rx="90" ry="85" fill="url(#lime)" stroke="#14584b" strokeWidth="8"/>
          <ellipse rx="65" ry="62" fill="#fffdf0" stroke="#438540" strokeWidth="4"/>
          {snap?<path d="M-39 5Q0 -38 39 5" fill="none" stroke="#173c40" strokeWidth="11" strokeLinecap="round"/>:
          <g style={{transform:'translate('+(gaze+(i?-9:9))+'px,7px)',transition:'transform .2s'}}>
            <circle r="37" fill="url(#iris)"/><circle r="24" fill="#112237"/>
            <circle cx="-12" cy="-14" r="10" fill="white"/><circle cx="12" cy="7" r="5" fill="white"/>
          </g>}
        </g>)}
        <path d="M36 175C-6 119 65 89 160 119Q272 154 335 112Q400 77 465 112Q528 154 640 119C735 89 806 119 764 175Q738 209 650 186Q400 229 150 186Q62 209 36 175Z" fill="url(#lime)" stroke="#14584b" strokeWidth="8"/>
        {[352,448].map(x=><ellipse key={x} cx={x} cy="146" rx="16" ry="10" fill="#21754f"/>)}
        {[92,708].map(x=><g key={x}><ellipse cx={x} cy="163" rx="33" ry="13" fill="#ffae77"/><path d={'M'+(x-27)+' 132q24 -10 52 0'} fill="none" stroke="#f3ffad" strokeWidth="8" strokeLinecap="round"/></g>)}
      </g>
    </svg>
    {!snap&&<Buttons top={52} height={32} label="Bấm răng" disabled={i=>used.includes(i)} choose={bite}>
      {()=>null}
    </Buttons>}
  </Shell>
}

function Claw(props:Props){
  const {slot,t,serial,seed,onPick,turn}=props
  const playing=serial!==undefined
  const {p,fail}=clawStep(seed,turn,t)
  const aim=X(slot)
  const right=ease(p/.2),left=ease((p-.65)/.17)
  const x=playing?400+(aim-400)*(right-left):400
  const y=102+141*(ease((p-.2)/.21)-ease((p-.49)/.18))
  const release=fail?.60:.83
  const grip=ease((p-.4)/.08)-ease((p-release+.025)/.055)
  const picked=playing&&p>.45
  const drop=clamp((p-release)/(fail?.13:.105))
  const bounce=clamp((p-(fail?.73:.935))/.065)
  const kick=fail?58:0
  const startY=fail?305-141*ease(.11/.18):164
  const floor=fail?305:267
  const freeY=startY-kick*drop+(floor-startY+kick)*drop**2
  const swing=(aim-400)/300*13*Math.sin(left*2*Math.PI)*Math.sin(left*Math.PI)
  const toyY=!picked?305:p<release?y+62:freeY-16*Math.sin(Math.PI*bounce)*(1-bounce)
  const squash=1-.14*Math.sin(Math.PI*bounce)
  const chute=playing&&!fail?ease((p-.66)/.14):0
  const caption=!playing?(turn?'Tuột rồi! Chọn lại bé cũ hoặc đổi bé khác nhé!':'Chọn bé thú bạn muốn gắp'):
    fail&&p>=.6?'Ôi, tuột mất rồi!':
    t>=.85?(turn===0?'Một phát ăn ngay!':'Gắp được rồi!'):
    p<.2?(turn===0?animals[slot]+' số '+(slot+1):'Lần '+(turn+1)+' · '+animals[slot]):
    p<.49?'Hạ càng…':'Giữ chặt nha!'
  return <Shell {...props} caption={caption}>
    <svg viewBox="0 0 800 440" aria-hidden>
      <Cabinet/>
      {playing&&<g>
        <rect x={aim-41} y="377" width="82" height="37" rx="18" fill="#fff2bc" stroke="#76365d" strokeWidth="3"/>
        <text x={aim} y="405" textAnchor="middle" fill="#5a2857" fontSize="26" fontWeight="900">{slot+1}</text>
      </g>}
      {slots.filter(i=>!playing||i!==slot).map(i=><g key={i} transform={'translate('+X(i)+' 305)'}><g className={'plush plush'+i}><Plush i={i}/></g></g>)}
      {chute>0&&<g transform={'translate(0 '+(1-chute)*364+') scale(1 '+chute+')'}>
        <rect x="316" y="194" width="168" height="171" rx="28" fill="#352665" stroke="#ffca77" strokeWidth="7"/>
        <text x="400" y="351" textAnchor="middle" fontWeight="900" fontSize="24" fill="#fff3c7">NHẬN QUÀ</text>
      </g>}
      {playing&&<g transform={'translate('+(picked&&!fail?x:aim)+' '+(toyY+55*(1-squash))+') rotate('+swing+' 0 -57) scale('+(2-squash)+' '+squash+')'}>
        <Plush i={slot}/>
      </g>}
      <rect x={x-39} y="48" width="78" height="30" rx="12" fill="url(#claw-rail)" stroke="#27214a" strokeWidth="5"/>
      {[-24,24].map(dx=><circle key={dx} cx={x+dx} cy="63" r="9" fill="#493967"/>)}
      <path d={'M'+x+' 62V'+y} stroke="#392854" strokeWidth="12"/>
      <path d={'M'+x+' 68V'+y} stroke="#b4d7ff" strokeWidth="6" strokeDasharray="4 3"/>
      <g transform={'translate('+x+' '+y+')'}>
        {[-1,1].map(d=><g key={d} transform={'scale('+d+' 1) rotate('+(-16+grip*15)+')'}>
          <path d="M6 5L47 44Q53 73 31 88" stroke="#292451" strokeWidth="18" fill="none" strokeLinecap="round"/>
          <path d="M6 5L47 44Q53 73 31 88" stroke="url(#claw-rail)" strokeWidth="10" fill="none" strokeLinecap="round"/>
          <circle cx="47" cy="44" r="10" fill="url(#claw-gold)" stroke="#392854" strokeWidth="4"/>
          <path d="M36 84l-6 5" stroke="#ff739d" strokeWidth="10" strokeLinecap="round"/>
        </g>)}
        <rect x="-34" y="-22" width="68" height="46" rx="15" fill="url(#claw-gold)" stroke="#492859" strokeWidth="6"/>
        <rect x="-24" y="-13" width="48" height="26" rx="12" fill="#3d285d"/>
        <path d="M-12 -4v6M12 -4v6M-4 3q4 6 8 0" stroke="#9bfff1" strokeWidth="3" fill="none" strokeLinecap="round"/>
      </g>
    </svg>
    {!playing&&<Buttons top={53} height={41} label="Gắp thú" disabled={()=>false} choose={onPick}>
      {i=><span>{i+1}</span>}
    </Buttons>}
  </Shell>
}

const Pegboard=memo(function Pegboard(){
  return <>
    <defs>
      <radialGradient id="glassBall" cx=".32" cy=".22" r=".82">
        <stop stopColor="#fff7b0"/><stop offset=".32" stopColor="#ffcc46"/><stop offset=".78" stopColor="#ff7725"/><stop offset="1" stopColor="#ba3821"/>
      </radialGradient>
      <radialGradient id="pinMetal" cx=".3" cy=".22" r=".8">
        <stop stopColor="white"/><stop offset=".6" stopColor="#a5eaf8"/><stop offset="1" stopColor="#4295da"/>
      </radialGradient>
      <linearGradient id="board" x2="0" y2="1"><stop stopColor="#294385"/><stop offset="1" stopColor="#111b46"/></linearGradient>
    </defs>
    <rect x="36" y="6" width="728" height={426+extension} rx="32" fill="url(#board)" stroke="#68e6d0" strokeWidth="9"/>
    <path d={'M54 54V'+(404+extension)+'M746 54V'+(404+extension)} stroke="#488ac9" strokeWidth="4" strokeLinecap="round"/>
    {pins.map(({x,y},i)=><g key={i}>
      <circle cx={x} cy={y+4} r={pinRadius+1} fill="#090d34"/>
      <circle cx={x} cy={y} r={pinRadius} fill="url(#pinMetal)"/>
    </g>)}
    {slots.map(i=><g key={i}>
      <rect x={X(i)-45} y={354+extension} width="90" height="60" rx="9" fill={colors[i]} opacity=".65"/>
      <text x={X(i)} y={394+extension} fontWeight="900" fontSize="31" fill="#16244a" textAnchor="middle">{i+1}</text>
      {i>0&&<path d={'M'+(X(i)-50)+' '+(355+extension)+'v59'} stroke="#bfeaff" strokeWidth="8" strokeLinecap="round"/>}
    </g>)}
  </>
})
function Marble(props:Props){
  const {t,serial,onPick,run}=props
  const active=serial!==undefined&&run
  const frames=active?run.frames:[{x:400,y:28}]
  const index=Math.min(1,t/.91)*(frames.length-1)
  const i=Math.floor(index),a=frames[i],b=frames[Math.ceil(index)]
  const x=a.x+(b.x-a.x)*(index-i),y=a.y+(b.y-a.y)*(index-i)
  const camera=active?run.camera[i]+(run.camera[Math.ceil(index)]-run.camera[i])*(index-i):0
  const landed=active&&run.hits.some(h=>h.pin===-2&&t>=h.t)
  const caption=!active?'Chọn cửa thả bi':landed?'Vào ô '+(run.bin+1)+'!':y>290+extension?'Sắp vào ô rồi!':t<.3?'Lăn nào!':'Cả lớp đoán xem vào ô nào?'
  return <Shell {...props} caption={caption}>
    <svg viewBox={'0 '+camera+' 800 440'} aria-hidden>
      <Pegboard/>
      {landed&&<rect x={X(run.bin)-45} y={354+extension} width="90" height="60" rx="9" fill="#fff6a6" stroke="#fff" strokeWidth="4"/>}
      {active&&run.hits.map((h,k)=>{
        const p=(t-h.t)*45
        if(p<0||p>1||h.pin<0)return null
        const pin=pins[h.pin]
        return <g key={k} opacity={1-p}>
          <circle {...{cx:pin.x,cy:pin.y}} r={pinRadius} fill="#fff68e"/>
          <circle cx={pin.x} cy={pin.y} r={10+24*p} stroke="#ffdd80" strokeWidth="3" fill="none"/>
        </g>
      })}
      {active&&<>
        {[5,4,3,2,1].map(n=>{
          const point=frames[Math.max(0,i-5*n)]
          return <circle key={n} cx={point.x} cy={point.y} r={radius-n*2} fill="#ffa146" opacity={.3-n*.05}/>
        })}
        <circle cx={x+2} cy={y+5} r={radius} fill="#080f33" opacity=".48"/>
        <circle cx={x} cy={y} r={radius} fill="url(#glassBall)"/>
        <ellipse cx={x-5} cy={y-7} rx="4" ry="3" fill="white"/>
      </>}
    </svg>
    {!active&&<Buttons top={3} height={13} label="Thả bi cửa" disabled={()=>false} choose={onPick}>
      {i=><span>{i+1}</span>}
    </Buttons>}
  </Shell>
}
export function Arcade(props:Props){
  return props.game===1?<Croc {...props}/>:props.game===3?<Claw {...props}/>:<Marble {...props}/>
}
