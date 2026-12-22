import {memo} from 'react'

export const animals=['Thỏ hồng','Gấu mật ong','Ếch xanh','Mèo tím','Cáo cam','Chim cánh cụt','Gấu trúc']
const fur=['#ffafc8','#fbc47c','#8de3ae','#c7acff','#ff9c63','#78c6ed','#fff7ea']
const shade=['#df678e','#c07746','#34ab88','#8564c3','#d75c47','#447bc5','#b5a8c0']
const trim=['#ef487d','#45b6aa','#ffac32','#f478b1','#45b6aa','#ef556b','#eb505d']
const ink='#412c50'
const sides=[-1,1]

export const Plush=memo(function Plush({i}:{i:number}){
  const coat='url(#fur'+i+')'
  const panda=i===6, penguin=i===5, frog=i===2
  const dark=panda?ink:coat
  return <g stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" fill={coat}>
    <path d="M-27 17Q-37 36-21 50Q0 59 21 50Q37 36 27 17Z"/>
    <ellipse cy="37" rx="17" ry="14" fill="#fff3dc" stroke="none"/>
    {sides.map(d=><g key={d} transform={'scale('+d+' 1)'}>
      <ellipse cx="29" cy="32" rx="10" ry="14" transform="rotate(-28 29 32)" fill={dark}/>
      <ellipse cx="22" cy="46" rx="14" ry="12" fill={penguin?'#ffc44b':dark}/>
      {!penguin&&<ellipse cx="22" cy="47" rx="7" ry="5" fill="#ffdccd" stroke="none"/>}
      {i===0?<g transform="rotate(12 23 -31)">
        <rect x="10" y="-68" width="24" height="54" rx="12"/>
        <rect x="17" y="-60" width="10" height="38" rx="5" fill="#ec6e93" stroke="none"/>
      </g>:i===3||i===4?<g>
        <path d="M7 -26Q28 -54 36 -47Q42 -43 37 -9Z"/>
        <path d="M17 -27L32 -40L32 -19Z" fill="#ffb0ba" stroke="none"/>
      </g>:!penguin&&<g>
        <circle cx={frog?23:28} cy={frog?-28:-25} r="15" fill={dark}/>
        {!frog&&!panda&&<circle cx="28" cy="-25" r="8" fill="#f39b77" stroke="none"/>}
      </g>}
    </g>)}
    <path d="M-42 0Q-41 -36 0 -36Q41 -36 42 0Q44 29 0 29Q-44 29 -42 0Z"/>
    {(penguin||i===4)&&<path d={penguin?'M-36 4Q-33 -31 0 -14Q33 -31 36 4Q35 25 0 26Q-35 25 -36 4':'M-38 0Q-16 -2 0 12Q16 -2 38 0Q36 25 0 26Q-36 25 -38 0'} fill="#fff7e5" stroke="none"/>}
    {i===1&&<ellipse cy="10" rx="17" ry="13" fill="#fff3d8" stroke="none"/>}
    {i===3&&<path d="M-10 -31l2 9M0 -32v12M10 -31l-2 9" stroke="#906ac4" strokeWidth="4"/>}
    {sides.map(d=><g key={d} transform={'scale('+d+' 1)'} stroke="none">
      {panda&&<ellipse cx="18" cy="-3" rx="12" ry="14" fill={ink} transform="rotate(-26 18 -3)"/>}
      <ellipse cx="27" cy="9" rx="8" ry="4.5" fill="#fa7b91" opacity=".78"/>
      {frog&&<circle cx="21" cy="-26" r="11" fill="white"/>}
      <g transform={frog?'translate(21 -26)':'translate(17 -4)'}>
        <ellipse rx="5.4" ry="6.8" fill="#241d3d"/>
        <circle cx="-1.6" cy="-2.6" r="2.3" fill="white"/>
      </g>
      {i===3&&<path d="M31 2l13 -3M31 7l12 3" stroke={ink} strokeWidth="2"/>}
    </g>)}
    {penguin?<path d="M-8 5Q0 0 8 5L0 12Z" fill="#ffc04e"/>:frog?
      <path d="M-13 2Q0 18 13 2" fill="none"/>:
      <><path d="M-4 4Q0 2 4 4L0 8Z" fill={ink}/><path d="M-8 11Q-4 15 0 9Q4 15 8 11" fill="none" strokeWidth="2"/></>}
    <path d="M-31 -15Q-28 -21 -21 -23" fill="none" stroke="#fff9" strokeWidth="4"/>
    <path d="M0 30Q-19 16 -15 38L0 34Q19 43 15 24Z" fill={trim[i]} strokeWidth="2"/>
    <circle cy="31" r="4.5" fill="#fff1a1" strokeWidth="2"/>
  </g>
})

export const Cabinet=memo(function Cabinet(){
  return <>
    <defs>
      {fur.map((c,i)=><radialGradient id={'fur'+i} key={i} cx=".38" cy=".25" r=".8">
        <stop stopColor={c}/><stop offset=".68" stopColor={c}/><stop offset="1" stopColor={shade[i]}/>
      </radialGradient>)}
      {[
        ['case','#ffb5d4','#fa689e','#d63876'],
        ['window','#33255f','#7252af','#eba4ca'],
        ['rail','#fff','#bfe3ff','#8185ca'],
        ['floor','#a1fff0','#5ad3cd','#4993bc'],
        ['gold','#fff8be','#ffcd54','#ed8047']
      ].map(([id,a,b,c])=><linearGradient id={'claw-'+id} key={id} x2="0" y2="1">
        <stop stopColor={a}/><stop offset=".62" stopColor={b}/><stop offset="1" stopColor={c}/>
      </linearGradient>)}
      <clipPath id="claw-glass"><rect x="34" y="43" width="732" height="329" rx="32"/></clipPath>
    </defs>
    <rect x="10" y="13" width="780" height="421" rx="49" fill="#a33976" stroke="#5b285e" strokeWidth="6"/>
    <rect x="10" y="6" width="780" height="419" rx="49" fill="url(#claw-case)" stroke="#682659" strokeWidth="6"/>
    <rect x="20" y="15" width="760" height="396" rx="40" fill="none" stroke="#ffdae6" strokeWidth="4"/>
    <rect x="34" y="43" width="732" height="329" rx="32" fill="url(#claw-window)" stroke="#672c69" strokeWidth="8"/>
    <g clipPath="url(#claw-glass)">
      {Array.from({length:32},(_,i)=><path key={i} d="M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10" fill="#fff4cd" opacity={.35+i%4*.17} transform={'translate('+(62+i*137%671)+' '+(91+i*83%166)+') scale('+(i%3*.34+.42)+')'}/>)}
      <path d="M-10 269Q50 173 126 244Q170 224 207 264Q310 236 408 291Q492 215 559 262Q611 209 662 239Q749 155 823 256V375H-10Z" fill="#f1d1ff" opacity=".5"/>
      <path d="M60 40h85L-5 290v-140ZM165 40h22L24 314v-34ZM684 40h64L556 366h-64Z" fill="#fff" opacity=".09"/>
      <rect x="26" y="331" width="748" height="55" fill="url(#claw-floor)"/>
      <path d="M34 331H766" stroke="#e3ffed" strokeWidth="5"/>
      {fur.map((_,i)=><ellipse key={i} cx={100+i*100} cy="360" rx="43" ry="7" fill="#3e447f" opacity=".32"/>)}
    </g>
    {Array.from({length:19},(_,i)=><g key={i}>
      <circle cx={58+i*38} cy="29" r="9" fill="#d55580"/>
      <circle cx={58+i*38} cy="28" r="7" fill={i%2?'#fff8bf':'#e4ffff'}/>
    </g>)}
    <path d="M53 67H747" stroke="#252250" strokeWidth="17" strokeLinecap="round"/>
    <path d="M53 64H747" stroke="#bde6ff" strokeWidth="8" strokeLinecap="round"/>
  </>
})
