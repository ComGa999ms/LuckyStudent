import {random,shuffle} from './core'
import { memo, useId, useState, type CSSProperties } from 'react'
import { Art } from './Art'

const hues = ['#ed4761', '#09ae9b', '#965cda', '#f58128', '#3184e8', '#d4509b']
const ease = (x: number) => {
  const v = Math.min(1, Math.max(0, x))
  return v * v * (3 - 2 * v)
}
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const Balloon = memo(function Balloon({ slot }: { slot: number }) {
  const id = useId().replaceAll(':', '')
  return (
    <svg viewBox="0 0 120 144" className="balloon" aria-hidden>
      <defs>
        <radialGradient id={id} cx=".32" cy=".27" r=".82">
          <stop stopColor="#fff" stopOpacity=".5" />
          <stop offset=".5" stopColor="white" stopOpacity=".02" />
          <stop offset="1" stopColor="#420334" stopOpacity=".45" />
        </radialGradient>
      </defs>
      <path d="M60 108q-15 7 0 18t-1 17" stroke="#48577b" strokeWidth="2" fill="none" />
      <path d="M60 106l-8 8h16Z" fill={hues[slot % 6]} />
      <ellipse cx="60" cy="55" rx="46" ry="52" fill={hues[slot % 6]} />
      <ellipse cx="60" cy="55" rx="46" ry="52" fill={'url(#' + id + ')'} />
      <path
        d="M28 37Q32 21 48 17"
        fill="none"
        stroke="#ffffffb8"
        strokeLinecap="round"
        strokeWidth="8"
      />
      <text x="60" y="76" textAnchor="middle" fill="#fff" fontSize="50" fontWeight="900">
        ?
      </text>
    </svg>
  )
})

const Island = memo(function Island() {
  return (
    <svg viewBox="0 0 200 140" className="islet" aria-hidden>
      <ellipse cx="99" cy="104" rx="96" ry="30" fill="#86f1d9" stroke="#dcffff" strokeWidth="4" />
      <path d="M10 99Q28 63 76 70Q133 48 186 99Q166 128 100 125Q36 125 10 99" fill="#f3aa49" />
      <ellipse cx="98" cy="90" rx="83" ry="26" fill="#ffe099" />
      <path d="M60 94Q71 63 46 30" fill="none" stroke="#8c4b32" strokeWidth="11" />
      <path
        d="M48 36Q12 28 7 57Q9 27 30 23L10 15Q31 3 51 24Q83 -1 95 25Q82 19 62 30Q90 30 85 54Q68 35 51 36Q28 48 27 64Q15 41 48 36"
        fill="#198f60"
      />
      <circle cx="48" cy="36" r="8" fill="#955233" />
      <circle cx="59" cy="38" r="7" fill="#6e402b" />
      <path
        d="M103 76L139 100M105 100L138 73"
        stroke="#d74b32"
        strokeWidth="10"
        strokeLinecap="round"
      />
    </svg>
  )
})

export const Token = memo(function Token({ game, slot }: { game: number; slot: number }) {
  return (
    <div className="token" style={{ animationDelay: -(slot % 7) * 0.47 + 's' }}>
      {game === 3 ? (
        <Balloon slot={slot} />
      ) : game === 7 ? (
        <Island />
      ) : (
        <div className="giftWrap" style={{ filter: 'hue-rotate(' + (slot % 6) * 58 + 'deg)' }}>
          <Art i={1} />
        </div>
      )}
    </div>
  )
})

function Shower({ progress, coins = false }: { progress: number; coins?: boolean }) {
  if (progress <= 0 || progress >= 1) return null
  return (
    <>
      {Array.from({ length: 48 }, (_, i) => {
        const a = i * 2.39996
        const x = Math.cos(a) * (18 + (i % 12) * 4) * progress
        const y = (-70 + 50 * Math.sin(a)) * progress + 105 * progress ** 2
        return (
          <i
            key={i}
            className={coins ? 'shard coin' : 'shard'}
            style={{
              transform:
                'translate(' +
                x +
                'cqh,' +
                y +
                'cqh) rotate(' +
                i * progress * 83 +
                'deg) scaleX(' +
                (0.45 + Math.abs(Math.sin(i + 11 * progress))) +
                ')',
              background: coins ? '#ffcb37' : hues[i % 6],
              opacity: clamp((1 - progress) * 4),
            }}
          />
        )
      })}
    </>
  )
}
function Ticket({ progress, serial }: { progress: number; serial: number }) {
  return (
    <div
      className="prizeTicket"
      style={{
        transform:
          'translateY(' +
          24 * (1 - progress) +
          'cqh) rotate(' +
          -15 * (1 - progress) +
          'deg) scale(' +
          (0.52 + 0.48 * progress) +
          ')',
        opacity: progress,
      }}
    >
      <small>STT</small>
      <strong>{serial}</strong>
    </div>
  )
}

function tier(seed:number){
  return [55,80,95,99].filter(v=>seed%100>=v).length
}
function Present({ seed,slot, serial, t }: Props) {
  const open = ease((t - 0.666) / 0.113)
  const windup = Math.sin(Math.PI * clamp((t - 0.47) / 0.2))
  const shake = (Math.sin(t * 76) * 5 + Math.cos(t * 91) * 4) * windup
  const hop = Math.abs(Math.sin(t * Math.PI * 6)) * (1 - ease((t - 0.35) / 0.19))
  return (
    <div className="revealScene present">
      <div className="spotlight" />
      <div className="rarity" style={{color:['#fff','#6dffdc','#dfadff','#ffe279','#ff9db5'][tier(seed)]}}>
        {['★ Túi mù','★★ Hiếm','★★★ Sử thi','★★★★ Huyền thoại','★★★★★ Bí mật'][tier(seed)]}
      </div>
      <div className="plinth" />
      <div
        className="stageShadow"
        style={{ opacity: 0.4 - hop * 0.25, transform: 'scale(' + (1 - hop * 0.4) + ')' }}
      />
      <div
        className="unwrap"
        style={{
          transform:
            'translateY(' +
            (-19 * hop + 9 * open) +
            'cqh) rotate(' +
            shake +
            'deg) scale(' +
            (1 + 0.05 * windup - 0.2 * open) +
            ')',
        }}
      >
        <Token game={1} slot={slot+seed} />
      </div>
      <Shower progress={clamp((t - 0.675) / 0.325)} />
      <Ticket progress={ease((t - 0.719) / 0.166)} serial={serial} />
    </div>
  )
}
function Pop({ seed,t, slot, serial }: Props) {
  const burst = 0.655
  const drift = Math.sin(t * 15) * 16 * (1 - ease((t - 0.38) / 0.25))
  const size = 0.74 - (seed%2?.45:0)*Math.sin(Math.PI*clamp((t-.28)/.24))**2 + 0.45 * ease(t / 0.6) + 0.23 * ease((t - 0.56) / 0.095)
  const descent = ease((t - burst) / 0.258)
  return (
    <div className="revealScene carnival">
      <div className="clouds" />
      {t < burst && (
        <div
          className="targetBall"
          style={{
            transform:
              'translate(' + drift + 'cqw,' + Math.sin(t * 28) * 3 + 'cqh) scale(' + size + ')',
          }}
        >
          <Balloon slot={slot} />
        </div>
      )}
      {[0.13, 0.34, 0.55].map((start, j) => {
        const v = (t - start) / 0.21
        if (v < 0 || v > 1 || t >= burst) return null
        return (
          <svg
            className="dart"
            key={j}
            viewBox="0 0 145 46"
            style={{
              left: (j === 1 ? 110 - 130 * v : -10 + 107 * v) + '%',
              top:
                (j === 0
                  ? 27 - 14 * Math.sin(v * Math.PI)
                  : j === 1
                    ? 87 - 9 * Math.sin(v * Math.PI)
                    : 80 - v * 58) + '%',
              transform: 'translate(-50%,-50%) rotate(' + (j === 1 ? 180 : j === 2 ? -17 : 0) + 'deg)',
            }}
          >
            <path fill="#fff" stroke="#353760" strokeWidth="3" d="M10 18H112V8L143 22L112 36V27H10Z" />
            <path fill="#ff565e" stroke="#9c2f53" strokeWidth="2" d="M3 3H30L52 22 30 42H3L19 22Z" />
          </svg>
        )
      })}
      <div
        className="falling"
        style={{
          opacity: ease((t - burst) / 0.055),
          transform:
            'translateY(' +
            (-33 + 38 * descent) +
            'cqh) rotate(' +
            12 * Math.sin(t * 44) * (1 - descent) +
            'deg)',
        }}
      >
        <svg viewBox="0 0 200 122" aria-hidden>
          <path
            d="M12 58L84 121M59 53L90 122M141 54L110 122M188 58L116 122"
            stroke="#353857"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M8 65C13 -18 187 -18 192 65Q163 47 144 65Q120 47 100 65Q80 47 56 65Q39 47 8 65"
            fill="#ed4253"
          />
          <path
            d="M55 65Q51 23 100 3Q84 24 100 65Q80 47 55 65M144 65Q149 23 100 3Q154 9 192 65Q163 47 144 65"
            fill="#fff2dc"
          />
        </svg>
        <Ticket progress={ease((t - burst) / 0.099)} serial={serial} />
      </div>
      <Shower progress={clamp((t - burst) / 0.32)} />
    </div>
  )
}
function Voyage({ t, serial }: Props) {
  const p = ease(t / 0.57)
  const x = 10 + p * 65
  const y = 57 - 22 * Math.sin(p * Math.PI * 2) - 7 * p
  const found = ease((t - 0.55) / 0.15)
  return (
    <div className="revealScene voyage">
      <div
        className="chart"
        style={{ transform: 'scale(' + (1 + found * 1.4) + ')', opacity: 1 - found * 0.62 }}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline
            points={Array.from({ length: 81 }, (_, i) => {
              const u = i / 80
              return 10 + 65 * u + ',' + (57 - 22 * Math.sin(2 * u * Math.PI) - 7 * u)
            }).join(' ')}
            stroke="#fff1c3"
            strokeWidth=".7"
            strokeDasharray="1.8 1"
            fill="none"
          />
        </svg>
        <div className="islandA">
          <Island />
        </div>
        <div className="islandB">
          <Island />
        </div>
        <div className="islandC">
          <Island />
        </div>
        <div
          className="pirate"
          style={{
            left: x + '%',
            top: y + '%',
            transform:
              'translate(-50%,-75%) rotate(' +
              (10 * Math.sin(53 * t) - 9 * Math.cos(2 * p * Math.PI)) +
              'deg)',
            opacity: 1 - found,
          }}
        >
          <svg viewBox="0 0 156 128" stroke="#482630" strokeWidth="4" strokeLinejoin="round">
            <path d="M8 86L147 82 115 119H40Z" fill="#ab5732" />
            <path d="M10 92H140M83 7V90" stroke="#813b29" strokeWidth="7" />
            <path d="M75 16L12 72H74ZM90 15Q130 44 143 70H90Z" fill="#fff5db" />
            <path d="M57 32L57 74H42V47ZM100 25L115 40V69H100Z" fill="#e14b45" stroke="none" />
            <circle cx="54" cy="102" r="6" fill="#ffca48" />
            <circle cx="84" cy="102" r="6" fill="#ffca48" />
            <path d="M22 121q12 -8 24 0t24 0t24 0t24 0t24 0" stroke="white" fill="none" />
          </svg>
        </div>
      </div>
      <div
        className="chest"
        style={{
          opacity: found,
          transform:
            'translateY(' +
            (42 - found * 28) +
            'cqh) scale(' +
            found +
            ') rotate(' +
            Math.sin(t * 101) * 5 * Math.sin(Math.PI * clamp((t - 0.61) / 0.17)) +
            'deg)',
        }}
      >
        <Art i={7} />
      </div>
      <Shower coins progress={clamp((t - 0.773) / 0.227)} />
      <Ticket progress={ease((t - 0.784) / 0.105)} serial={serial} />
    </div>
  )
}

type Props = { seed:number; speed:number; game: number; t: number; serial: number; slot: number }
function Challenge({game,t,round,rounds}:{rounds:number;game:number;t:number;round:number}){
 const sea=game===7
 const n=3+round
 const [guess,pick]=useState(-1)
 const [target]=useState(()=>random(n))
 const [nums]=useState(()=>shuffle(Array.from({length:n},(_,i)=>i+5+round*4)))
 const [moves]=useState(()=>{
 const seq=[Array.from({length:n},(_,i)=>i)]
 for(let i=0;i<4+round*2;i++){
 const next=[...seq[i]],a=next[target],b=(a+1+random(n-1))%n
 seq.push(next.map(v=>v===a?b:v===b?a:v))
 }
 return seq
 })
 const show=t>.81
 const ready=sea||t>.55
 const tick=clamp((t-.16)/.38)*(moves.length-1)
 const k=Math.min(moves.length-2,Math.floor(tick)),u=ease(tick-k)
 const x=(i:number)=>12+76*i/(n-1)
 const goal=nums[target]
 const hint=[(goal-3)+' + 3', (goal+7)+' − 7', '2 × '+Math.floor(goal/2)+' + '+goal%2][round]
 return <div className={'quest '+(sea?'sea leg'+round:'')}>
 <small>{sea?['RỪNG DỪA','HANG NGỌC','ĐẢO NÚI LỬA'][round]:'THỬ TÀI GHI NHỚ'} · {round+1} / {rounds}</small>
 <p>{show?(guess===target?'Đúng rồi!':guess<0?'Đáp án đây!':'Suýt trúng rồi!'):guess>=0?'Cả lớp chốt chưa?':sea?'Đảo nào mang số '+hint+' ?':t<.16?'Nhớ hộp có chìa khóa nhé!':ready?'Chìa khóa ở đâu rồi?':'Nhìn kỹ, đừng chớp mắt!'}</p>
 {nums.map((num,i)=>{
 const a=moves[k][i],b=moves[k+1][i]
 const gold=i===target&&(show||(!sea&&t<.16))
 return <button key={i} disabled={!ready||show} onClick={()=>pick(i)} className={gold?'gold':''}
 style={{width:86/n+'%',left:x(sea?i:a+(b-a)*u)+'%',top:32+(sea?Math.sin(i*4+t*10)*3:Math.sign(b-a)*10*Math.sin(Math.PI*u))+'%'}}>
 <Token game={game} slot={sea?i:0}/>
 <b>{gold&&!sea?'Chìa khóa':(guess===i?'✓ ':'')+(sea?num:String.fromCharCode(65+Math.round(a+(b-a)*u)))}</b>
 </button>})}
 {sea&&<svg className="boat" viewBox="0 0 100 60" style={{left:(show?x(target):guess>=0?x(guess):50)+'%'}}><path d="M6 41H94L77 57H23Z" fill="#85402d" stroke="#ffca6e" strokeWidth="4"/><path d="M48 0V38H10Z" fill="white"/><path d="M53 5V38H83Z" fill="#ff715a"/></svg>}
 <footer><meter min={0} max={1} value={t}/>{show?(round===rounds-1?'Sẵn sàng lộ diện!':'Qua chặng tiếp theo!'):sea?'Tổ '+(round+1)+' chọn đảo nhé!':'Cùng tìm chìa khóa nhé!'}</footer>
 </div>
}
export function Mystery(props: Props) {
 if(props.game===3)return <Pop {...props}/>
 const rounds=props.game===1?[0,1,3][props.speed]:[1,3,3][props.speed]
 const limit=rounds===0?0:rounds===1?.58:.82
 const phase=limit?props.t*rounds/limit:0,round=Math.floor(phase)
 if(round<rounds)return <Challenge rounds={rounds} key={round} game={props.game} t={phase-round} round={round}/>
 const t=(props.t-limit)/(1-limit)
 return <div style={{'--seek':-10.8*t+'s'} as CSSProperties}>{props.game===1?<Present {...props} t={t}/>:<Voyage {...props} t={t}/>}</div>
}

