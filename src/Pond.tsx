import { memo, useEffect, useState, useRef } from 'react'
import type { Student } from './core'

const colors = ['#ff8855', '#62e5c2', '#ffe05a', '#ff90b9', '#b4a0ff', '#6dd9ff']
const ease = (p: number) => {
  const u = Math.max(0, Math.min(1, p))
  return u * u * (3 - 2 * u)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t

const Boat = memo(function Boat() {
  return (
    <svg className="skiff" viewBox="0 0 300 205" preserveAspectRatio="none" aria-hidden>
      <ellipse cx="145" cy="189" rx="141" ry="10" fill="#115a78" opacity=".35" />
      <g fill="none" stroke="#483449" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M66 156L71 114H115L120 154" fill="#d89543" />
        <path d="M76 119V147M90 119V147M105 119V147M72 127H116M69 139H117" stroke="#ffcc7d" />
        <path d="M117 141L153 101Q201 98 214 116L232 153H200L179 128L164 151Z" fill="#264760" />
        <path d="M116 141Q102 99 134 74L166 79L183 132Q148 151 116 141" fill="#328574" />
        <path d="M125 92L171 134M123 138L166 102" stroke="#f7cc7b" strokeWidth="7" />
        <path
          d="M142 84C97 78 122 24 162 31Q196 32 194 67L205 76L190 81Q182 101 144 86"
          fill="#ffbc81"
        />
        <path
          d="M125 47Q108 56 119 86Q125 132 174 112Q188 111 206 125Q202 91 186 79Q172 71 160 83L149 60Z"
          fill="#fff9e8"
        />
        <path d="M147 85Q151 79 165 82M173 91Q181 97 192 94" stroke="#c7bbc1" />
        <path d="M160 66Q166 58 174 64M182 63L187 64" />
        <path d="M157 56L172 53" stroke="#fff9e8" strokeWidth="7" />
        <circle cx="158" cy="73" r="4" stroke="none" fill="#ee8462" />
        <path d="M84 51L145 6L219 45Q152 60 84 51Z" fill="#ffbc42" />
        <path d="M104 43L145 9L191 39M132 42L145 9L162 39" stroke="#d38e2c" strokeWidth="3" />
        <path d="M92 51Q148 45 211 45" stroke="#ffe297" strokeWidth="6" />
        <path d="M142 106Q155 136 211 118" stroke="#483449" strokeWidth="26" />
        <path d="M142 106Q155 136 211 118" stroke="#42a795" strokeWidth="18" />
        <circle cx="217" cy="116" r="10" fill="#ffbf89" />
        <path d="M7 128Q155 167 289 125L253 182Q145 201 47 179Z" fill="#b76136" />
        <path d="M28 153Q147 181 271 151" />
        <path d="M9 128Q155 167 288 125" stroke="#ffba64" strokeWidth="10" />
        <path d="M55 188q21 -8 47 0T163 189M196 188q25 -7 50 -2" stroke="#ccffff" strokeWidth="5" />
      </g>
    </svg>
  )
})

const Fish = memo(function Fish({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 144 78" className="koi" style={{ color }} aria-hidden>
      <g stroke="#153755" strokeWidth="3.2" strokeLinejoin="round">
        <path d="M56 23Q38 -3 78 4L100 18M65 59Q94 84 108 54" fill="#ff8355" />
        <path className="fin" d="M46 41Q32 17 6 11L13 39L5 66Q32 63 46 41Z" fill="currentColor" />
        <path d="M28 39C54 10 100 -8 139 38Q136 68 91 68Q55 68 28 39Z" fill="currentColor" />
        <path d="M34 43Q88 66 131 48Q95 88 34 43" fill="#fff6ce" stroke="none" />
        <path d="M49 25L38 30M52 34L34 37" stroke="#fff9e8" opacity=".6" />
        <circle cx="113" cy="33" r="10" fill="white" />
        <circle cx="116" cy="34" r="5" fill="#14243c" />
        <circle cx="118" cy="32" r="2" fill="white" stroke="none" />
        <path d="M123 47Q130 53 137 43" fill="none" />
      </g>
    </svg>
  )
})

const Shore=memo(function Shore(){return (
      <svg className="shore" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id="water" x2="0" y2="1">
            <stop stopColor="#53e2d6" />
            <stop offset=".35" stopColor="#14abce" />
            <stop offset="1" stopColor="#124684" />
          </linearGradient>
          <linearGradient id="sky" x2="0" y2="1">
            <stop stopColor="#86d4ff" />
            <stop offset="1" stopColor="#fff2c5" />
          </linearGradient>
        </defs>
        <path d="M0 0H1000V182H0Z" fill="url(#sky)" />
        <path
          d="M0 170L128 86 205 136 315 63 486 163 723 57 874 163 970 102 1000 125V187H0"
          fill="#7cbcb4"
        />
        <path d="M0 93Q184 86 303 164Q440 117 574 174Q779 82 1000 126V180H0" fill="#4f9980" />
        <path d="M0 149Q194 169 370 174L614 180Q835 131 1000 110V181H0" fill="#246e61" />
        <path d="M0 174Q500 181 1000 172V500H0" fill="url(#water)" />
        <path d="M0 174Q500 181 1000 172" fill="none" stroke="#c8ffef" strokeWidth="4" />
        {[70, 315, 630, 850].map((i) => (
          <path key={i} d={'M' + i + ' 178l65 0 -161 322h-80Z'} fill="#d0ffff" opacity=".085" />
        ))}
        {Array.from({ length: 45 }, (_, i) => (
          <path
            key={i}
            d={'M' + ((i * 157) % 1000) + ' ' + (181 + ((i * 19) % 113)) + 'h' + ((i % 5) * 9 + 9)}
            stroke="#cdffff"
            strokeWidth="3"
            strokeLinecap="round"
            opacity=".35"
          />
        ))}
        {Array.from({ length: 30 }, (_, i) => (
          <path
            key={i}
            d={'M' + ((i * 71) % 1000) + ' 510q-40 -50 0 -' + (35 + ((i * 23) % 65)) + 'q-5 53 26 90'}
            fill={i % 2 ? '#137679' : '#12506a'}
          />
        ))}
      </svg>
)})

type Swimmer = Student & { serial: number }
export function Pond({
  t,
  items,
  index,
  miss,seed,
}: {
  t: number
  items: Swimmer[]
  index: number
  seed:number; miss: number[]
}) {
  const idle = useRef(0)
  const [, refresh] = useState(0)
  useEffect(() => {
    if (index >= 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let last=performance.now()
    function swim(now:number){
      idle.current+=Math.max(0,Math.min(.08,(now-last)/1000))
      last=now
      refresh(idle.current)
      frame=requestAnimationFrame(swim)
    }
    let frame=requestAnimationFrame(swim)
    return ()=>cancelAnimationFrame(frame)
  }, [index])
  const elapsed=t*(7+4.8*miss.length)
  const seconds=idle.current+elapsed
  const n = items.length
  const rows = Math.min(8, Math.ceil(Math.sqrt(n * 0.58)))
  const cols = Math.ceil(n / rows)
  const attempt=Math.min(miss.length,Math.floor(elapsed/4.8))
  const retry=attempt<miss.length
  const p=(elapsed-attempt*4.8)/(retry?4.8:7)
  const target=retry?miss[attempt]:index
  const range=(start:number,end:number)=>ease((p-start)/(end-start))
  const reset=retry?range(.67,1):0
  const cast=range(0,.25)*(1-reset)
  const pull=range(.45,.67)*(1-reset)
  const strike=range(.31,.42)*(1-range(.45,.53))
  const proximity=range(.18,.45)
  const reach=attempt%2?29:39
  const recoil=retry?Math.sin(Math.max(0,p-.67)*32)*7*(1-reset):0
  const x=32+reach*cast-15*pull+Math.sin(seconds*15)*strike-recoil*.45
  const y=19+49*cast-46*pull-13*Math.sin(Math.PI*cast)*(1-range(.45,.67))+Math.sin(seconds*18)*strike*2-recoil
  const tipX=32+10*cast-6*pull+strike*.6*Math.sin(seconds*15)
  const tipY=9+7*cast-10*pull+strike*2-recoil*.45
  const tension=range(.32,.51)*(1-range(.66,.74)*(retry?1:0))
  const fall=retry?Math.max(0,Math.min(1,(p-.67)/.17)):0
  const lift=range(.45,.67)*(1-ease(fall))
  const caption=!t?'':p<.25?(attempt?'Thả câu lần nữa…':'Thả câu…'):p<.45?'Phao động rồi!':p<.67?'Kéo lên nào!':retry?'Tuột mất rồi!':'Bắt được rồi!'
  return (
    <div className="fishingLake">
      <Shore />
      <Boat />
      <svg className="rig" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden>
        <path
          d={'M195 121Q285 ' + (tipY * 5 - 41 + 28*tension) + ' ' + tipX * 10 + ' ' + tipY * 5}
          fill="none"
          stroke="#5d3930"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d={
            'M' +
            tipX * 10 +
            ' ' +
            tipY * 5 +
            'Q' +
            mix(x*10,(tipX+x)*5,tension) +
            ' ' +
            mix(tipY*5,(tipY+y)*2.5,tension) +
            ' ' +
            x * 10 +
            ' ' +
            y * 5
          }
          fill="none"
          stroke="#fffded"
          strokeWidth="2"
        />
      </svg>
      <div className="bobber" style={{ left: x + '%', top: y + '%' }} />
      {items.map((s, j) => {
        const row = j % rows
        const phase = seconds * (0.55 + (row % 3) * 0.092) + row * 1.9
        const across = Math.floor(j / rows)
        const rowCount = Math.ceil((n - row) / rows)
        const swing = cols === 1 ? 30 : Math.min(17, 4 + 36 / cols)
        const baseX =
          50 +
          (rowCount > 1
            ? (across / (rowCount - 1) - 0.5) * (100 - 2 * swing - Math.min(18, 89 / cols))
            : 0)
        const swimX = baseX + Math.sin(phase) * swing
        const swimY = 41 + ((row + 0.5) * 54) / rows + Math.sin(seconds * 2 + j) * 0.55
        const tracking = target === j && index >= 0
        const approach = tracking ? proximity : 0
        const dropped=tracking&&retry&&p>=.67
        const glide=dropped?range(.82,1):0
        const px=mix(swimX,dropped?32+reach-15+9*ease(fall):x,(1-glide)*approach)
        const py=mix(swimY,dropped?22+59*fall*fall-12*fall:y,(1-glide)*approach)
        const enlargement = tracking ? lift : 0
        const turn = mix(Math.tanh(10*Math.cos(phase)),1,ease(approach*(1-glide)*2))
        return (
          <div
            className="swimmer"
            key={s.id}
            data-stt={s.serial}
            style={{
              left: 0, top: 0,
              zIndex: approach > 0.02 ? 6 : 2,
              width: 'min(' + Math.min(17, 88 / cols) + 'cqw,' + Math.min(24, 93 / rows) + 'cqh)',
              transform:
                'translate('+px+'cqw,'+py+'cqh) translate(' +
                (-50 - 45 * approach * (1 - glide)) +
                '%,-50%) scale(' +
                (1 + enlargement * 1.18) +
                ') rotate(' +
                (-43 * enlargement + Math.sin(seconds * 4 + j) * 4) +
                'deg)',
              opacity: !tracking ? 1 - strike * 0.35 : 1,
            }}
          >
            <div style={{ transform: 'scaleX(' + turn + ')' }}>
              <Fish color={colors[j % 6]} />
            </div>
            <b>{s.serial}</b>
          </div>
        )
      })}
      {[[.17,32+reach],[.6,32+reach-11],[retry?.765:2,32+reach-10]].map(([start,at])=>
        p>start&&p<start+.12&&<div key={start} className="splashRing" style={{left:at+'%'}}/>)}
      {retry&&p>.67&&<div className="junk" style={{left:x+'%',top:y+'%',transform:'translate(-50%,-10%) rotate('+recoil*4+'deg)'}}>{['🩴','🥫','🧱','🎒','🥾'][(seed+attempt)%5]}</div>}
      {t>0&&p<.67&&<div className="commentary">Nhấn Space để kéo nhanh</div>}
      {caption && <div className="catchCall">{caption}</div>}
    </div>
  )
}
