import { memo, useMemo } from 'react'
import { shuffle, type Student } from './core'

const silks = ['#ff6964', '#35d1b2', '#ffe052', '#72b5ff', '#db9bff', '#ff9d48', '#f579bc', '#b7dd4d']
const coat = ['#ae5533', '#644341', '#cf8347', '#804036', '#dbb280', '#ad683c', '#534956', '#a45542']

const Horse = memo(function Horse({ id }: { id: number }) {
  const hair = '#392537',
    brown = coat[id % 8]
  const leg = (front: boolean, back: boolean) => (
    <g transform={'translate(' + (front ? 95 : 44) + ' 58)'}>
      <g className={'stride ' + (front ? 'front ' : 'rear ') + (back ? 'far' : 'near')}>
        <path d="M-10 -7 Q-11 7 -3 22 L4 22 Q11 9 9 -6Z" fill={back ? '#703f37' : brown} />
        <g className="shin">
          <path stroke={back ? '#5b3533' : brown} strokeWidth="8" d="M0 20L3 37" />
          <path stroke="#fff0d4" strokeWidth="7" d="M3 32L4 38" />
          <path d="M0 36L8 36L12 42H0Z" fill={hair} />
        </g>
      </g>
    </g>
  )
  return (
    <svg viewBox="0 0 160 110" className="mount" strokeLinecap="round" strokeLinejoin="round">
      {leg(false, true)}
      {leg(true, true)}
      <g className="saddle">
        <path className="tail" fill={hair} d="M43 42C20 18 17 53 1 46Q9 59 25 51L12 59Q30 62 43 42" />
        <path d="M88 47Q104 6 134 23L118 39 94 65Z" fill={hair} />
        <path
          d="M31 56C34 23 71 51 94 39L118 23Q131 17 138 28L151 41Q157 53 142 54L123 45L110 62C99 79 81 72 62 71Q32 80 31 56Z"
          fill={brown}
          stroke="#482732"
          strokeWidth="2"
        />
        <path d="M117 28L112 12L126 22 133 13 134 28" fill={brown} stroke="#482732" strokeWidth="2" />
        <path d="M144 35L136 47Q150 61 154 48Q154 43 144 35" fill="#f2be8d" />
        <circle cx="134" cy="32" r="3.3" fill="#231935" />
        <circle cx="135" cy="31" r="1.2" fill="white" />
        <path
          d="M120 24L137 48Q112 68 92 34M137 46L145 36"
          fill="none"
          stroke="#4e2832"
          strokeWidth="3"
        />
        <path d="M53 40L55 64Q68 70 84 64L88 42Z" fill="currentColor" stroke="#fff" strokeWidth="2" />
        <path d="M58 39Q58 28 78 17L93 24 78 41" fill="currentColor" stroke="#352540" strokeWidth="2" />
        <path d="M79 23L93 37 108 33" fill="none" stroke="currentColor" strokeWidth="8" />
        <path d="M61 36L81 42 69 55" fill="none" stroke="#fff7e6" strokeWidth="9" />
        <path d="M69 55L77 56" stroke="#252132" strokeWidth="7" />
        <circle cx="94" cy="18" r="10" fill="#ffcca2" stroke="#412634" strokeWidth="2" />
        <path
          d="M82 15A12 12 0 0 1 106 15L111 18H82Z"
          fill="currentColor"
          stroke="#37283a"
          strokeWidth="2"
        />
        <path d="M96 19H104" stroke="#242335" strokeWidth="4" />
      </g>
      {leg(false, false)}
      {leg(true, false)}
    </svg>
  )
})

const Duck = memo(function Duck() {
  return (
    <svg viewBox="0 0 150 100" className="duckBody">
      <path d="M8 83Q25 69 40 85M20 66L8 61" stroke="#d5f6ff" strokeWidth="5" fill="none" />
      <path
        d="M19 47Q32 60 62 48C47 2 120 -10 120 36L114 59Q113 96 60 91Q16 90 19 47"
        fill="#ffda44"
        stroke="#ba6c23"
        strokeWidth="3"
      />
      <path d="M109 39Q126 32 137 40Q143 52 114 55Z" fill="#ff8042" stroke="#ae4526" strokeWidth="2" />
      <circle cx="99" cy="33" r="6" fill="#22223b" />
      <circle cx="101" cy="31" r="2" fill="#fff" />
      <path
        d="M55 16Q83 -15 113 14Q84 12 70 34Z"
        fill="currentColor"
        stroke="#463232"
        strokeWidth="2"
      />
      <path d="M38 57Q54 70 68 58Q83 64 72 75Q44 87 38 57" fill="#ffb124" />
      <path d="M26 91Q39 85 52 91T78 91T104 91" fill="none" stroke="#ecffff" strokeWidth="6" />
    </svg>
  )
})


const ease=(n:number)=>{const u=Math.min(1,Math.max(0,n));return u*u*(3-2*u)}

const radius=400, straight=1200, arc=Math.PI*radius
const length=2*(straight+arc)
function circuit(u:number){
  const d=u*length
  if(d<straight)return [800+d,250,0]
  if(d<straight+arc){
    const a=(d-straight)/radius
    return [2000+radius*Math.sin(a),650-radius*Math.cos(a),a]
  }
  if(d<2*straight+arc)return [2000-(d-straight-arc),1050,Math.PI]
  const a=(d-2*straight-arc)/radius+Math.PI
  return [800+radius*Math.sin(a),650-radius*Math.cos(a),a]
}
const Terrain=memo(function Terrain({horse}:{horse:boolean}){
 return <>
 <defs>
 <pattern id="checks" width="32" height="32" patternUnits="userSpaceOnUse">
 <rect width="32" height="32" fill="white"/><path d="M0 0h16v16H0ZM16 16h16v16H16Z" fill="#182741"/>
 </pattern>
 <pattern id="waves" width="385" height="143" patternUnits="userSpaceOnUse">
 <path d="M28 28q24 9 48 0t48 0M258 104h72M176 65h30" stroke="#ddffff" opacity=".43" strokeWidth="5" strokeLinecap="round" fill="none"/>
 </pattern>
 </defs>
 <rect x="-1000" y="-900" width="8000" height="3000" fill="#67b862"/>
 {horse?<>{[410,390,355,315].map((w,i)=><rect key={w} x="400" y="250" width="2000" height="800" rx="400" fill="none" stroke={['#37905a','#ffeac8','#b85436','#d6754b'][i]} strokeWidth={w}/>)}
 {[86,-86].map(d=><rect key={d} x={400+d} y={250+d} width={2000-2*d} height={800-2*d} rx={400-d} stroke="#ffddbc" strokeWidth="4" fill="none"/>)}
 <g stroke="#d0f1a0" fill="none" strokeWidth="7">
 <rect x="865" y="487" width="1070" height="326"/><circle cx="1400" cy="650" r="102"/>
 <path d="M1400 487V813M865 554h145v192H865M1935 554h-145v192h145"/>
 </g></>:<>
 <rect x="-700" y="130" width="7000" height="1040" fill="#ffe19c"/>
 <rect x="-700" y="174" width="7000" height="952" fill="#35c1dc"/>
 <rect x="-700" y="233" width="7000" height="834" fill="#179fca"/>
 <rect x="-700" y="174" width="7000" height="952" fill="url(#waves)"/>
 </>}
 {Array.from({length:horse?44:96},(_,i)=><g key={i} transform={'translate('+((i%2)*53+Math.floor(i/2)*136)+' '+(i%2?1240:60)+')'}>
 <ellipse cy="18" rx="57" ry="29" fill="#26654555"/><circle r="49" fill="#27855e"/><circle cy="-14" cx="-7" r="38" fill={i%4?'#99d557':'#ffb650'}/>
 </g>)}
 <rect x={horse?800:5350} y={horse?74:175} width="32" height={horse?352:950} fill="url(#checks)"/>
 {!horse&&<path d="M460 175V1125" stroke="#fff" strokeWidth="9" strokeDasharray="20 10"/>}
 </>
})
type Props={seed:number;items:Student[];winner:number;t:number;game:number}
export function Race({items,t,game,winner,seed}:Props){
 const horse=game===5
 const order=useMemo(()=>shuffle(items.map((_,i)=>i)),[items])
 const replay=horse&&t>=.84
 const clock=replay?.94+.06*ease((t-.84)/.14):Math.min(1,Math.max(0,(t-.095)/(horse?.72:.885)))
 const s=clock
 const event=Math.floor(s*4)
 const effect=(seed+event)%4
 const power=!horse&&event<3?Math.sin(Math.PI*(s*4-event))**2:0
 const actor=(seed+event*3)%Math.min(items.length,5)
 const zoom=ease((t-.025)/.064)
 const sprint=ease((s-.81)/.19)
 const rows=Math.min(horse?7:10,Math.ceil(Math.sqrt(items.length*1.8)))
 const scale=Math.min(horse?.97:1.45,(horse?5.15:9.4)/rows)
 const pack=order.map((idx,j)=>{
   const row=j%rows,col=Math.floor(j/rows)
   const wave=.5+.32*Math.sin(s*19+j*4.2)+.18*Math.sin(s*27+j*1.76)
   const stagger=col*(horse?.017:.032)
   const spread=(1-sprint)*(.075*wave+stagger)+sprint*(idx===winner?0:.028+.052*wave+stagger)
   const boost=j===actor?power:0
   const u=s+boost*(effect===0?.052:effect===1?-.065:0)-spread*(1-Math.exp(-s/.23))-stagger*Math.exp(-s/.23)
   const offset=(row-(rows-1)/2)*(horse?300:710)/rows
   const [cx,cy,a]=horse?circuit(u):[460+4890*u,650,0]
   const drift=horse?0:Math.sin(j*4.8+s*17)*40+Math.cos(j+s*9)*26
   const x=cx-offset*Math.sin(a)
   const y=cy-boost*(effect===2?170:0)+offset*Math.cos(a)+drift+Math.sin(t*440+j)*3
   return {idx,j,x,y,u,a,boost}
 })
 const lead=pack.reduce((a,b)=>a.u>b.u?a:b)
 const [cx,cy]=horse?circuit(lead.u-.028):[lead.x-365,650]
 const top=[...pack].sort((a,b)=>b.u-a.u).slice(0,3)
 const w=replay?1040:horse?2960-zoom*1680:2950-zoom*650
 const focusX=horse?1400+(cx-1400)*zoom:cx+550*(1-zoom)
 const focusY=650+(cy-650)*zoom
 return <div className={'courseMap '+(horse?'grass':'bay')}>
 <svg width="100%" height="100%" viewBox={[focusX-w/2,focusY-w*.23,w,w*.46].join(' ')} preserveAspectRatio="xMidYMid meet">
 <Terrain horse={horse}/>
 {pack.map(({idx,j,x,y,a,boost})=>{
 const turn=Math.cos(a)
 return <g key={idx} transform={'translate('+x+' '+y+') scale('+scale*(1+(effect===3?.85:0)*boost)+')'} color={silks[j%8]}>
 {boost>.15&&<text y="-48" textAnchor="middle" fontSize="52">{['🚀','💤','🛸','👑'][effect]}</text>}
 <ellipse rx="39" ry="9" cy="23" fill="#13343e44"/>
 {!horse&&<path d="M-24 14L-87 4M-24 22L-75 28" stroke="#d2ffff" strokeWidth="4" opacity=".68"/>}
 <g transform={'scale('+(turn<0?-1:1)*(.15+.85*Math.min(1,Math.abs(turn)*2.2))+' 1)'}>
 <svg x="-46" y="-34" width="92" height="65">{horse?<Horse id={idx}/>:<><Duck/>{j%3===0?<path d="M6 -17L22 -36L39 -17Z" fill="#ffd267" stroke="#794023" strokeWidth="2"/>:j%3===1?<path d="M9 -13H32Q28 1 20 -9Q12 1 9 -13" fill="#13273d"/>:null}</>}</svg></g>
 <circle cx="-28" cy="-18" r="17" fill="#fff" stroke="#15324a" strokeWidth="2"/>
 <text x="-28" y="-12" fontSize="18" fontWeight="900" fill="#14253c" textAnchor="middle">{items[idx].serial}</text>
 </g>})}
 {replay&&<path d="M800 80V420" stroke="#ff3450" strokeWidth="4" strokeDasharray="9 5"/>}
 </svg>
 {t>0&&<div className="podium"><b>{replay?'VAR · QUAY CHẬM':'DẪN ĐẦU'}</b>
 {top.map(({idx},i)=><div key={idx}>{i+1}. #{items[idx].serial} · {items[idx].nickname||items[idx].name.split(' ').at(-1)}</div>)}</div>}
 {t>0&&<div className="commentary">{s===0?Math.ceil((.095-t)*30):replay?'Xem lại pha cán đích':s>=1?'Đã có kết quả!':s>.8?'Nước rút! Cố lên nào!':
 power>.15?'Vịt '+items[order[actor]].serial+[' bật tên lửa!',' ngủ quên rồi!',' bị đĩa bay nhấc bổng!',' hóa khổng lồ!'][effect]:
 'Số '+items[lead.idx].serial+' đang dẫn đầu!'}</div>}
 <div className="raceBadge">{s===0?(horse?'Sân vận động':'Sông xanh'):s===1?'Cán đích!':s>.85?'Nước rút!':Math.floor(s*100)+'% đường đua'}</div>
 </div>
}
