import { label, type Student } from './core'

const clamp = (x: number) => Math.max(0, Math.min(1, x))

// Short acceleration, sustained motion, then braking to the selected sector.
export function travel(t: number, seed=0):number {
  if(seed%3===1 && t>.62){
    const p=clamp((t-.62)/.35)
    return travel(.62)+(1-travel(.62))*(1-(1-p)**2)+.112*Math.sin(Math.PI*p)**2
  }
  if(seed%3===2) return .7*travel(Math.min(1,t/.67))+.3*travel(clamp((t-.67)/.33))
  const x = clamp(t / 0.975)
  if (x < 0.14) return (x * x) / (0.28 * 0.59)
  if (x < 0.32) return (x - 0.07) / 0.59
  return 1 - (1 - x) ** 2 / (1.36 * 0.59)
}

export function Reel({ t, index, items }: { t: number; index: number; items: Student[] }) {
  const n = items.length
  const distance = index < 0 ? 0 : n * Math.ceil(32 / n) + index
  const pos = distance * travel(t)
  const width=Math.max(2,...items.map(s=>String(s.serial).length))
  const digits=String(items[Math.max(index,0)].serial).padStart(width,'0')
  const nearest = Math.round(pos)
  return (
    <div className="slotBody">
      <div className="marquee" aria-hidden>
        {Array.from({ length: 13 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="lottery">
        <small>XỔ SỐ HỌC ĐƯỜNG</small>
        <div style={{fontSize:Math.min(13,69/width)+'cqw'}}>{[...digits].map((v,i)=>{
          const fixed=t>=.44+.46*i/(width-1)
          return <b key={i} className={fixed?'fixed':''}>{fixed?v:t===0?'?':(Math.floor(t*95)+i*7)%10}</b>
        })}</div>
      </div>
      <div className="reel" style={{visibility:t>.42&&t<.975?'hidden':'visible'}}>
        {[-2, -1, 0, 1, 2].map((d) => {
          const row = nearest + d
          const person = items[((row % n) + n) % n]
          const name = '#' + person.serial + ' · ' + label(person)
          return (
            <div key={row} style={{ transform: 'translateY(' + 100 * (row - pos) + '%)' }}>
              {name}
            </div>
          )
        })}
        <i />
      </div>
      <div className="marquee" aria-hidden>
        {Array.from({ length: 13 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
    </div>
  )
}
