import { useEffect, useState, useRef, useMemo, type CSSProperties } from 'react'
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Maximize,
  ClipboardCheck,
  RotateCcw,
  Play,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { Star } from './Art'
import { ThemeButton, type Theme } from './Theme'
import { Modal } from './Editor'
import {
  games,
  pool,
  normalize,
  label,
  shuffle,
  random,
  record,
  today,
  dicePath,
  type Room,
  type Data,
  type Student,
} from './core'
import './game.css'
import './scenes.css'

import { Race } from './Race'
import { Dice } from './Dice'
import { Reel, travel } from './Effects'
import { Pond } from './Pond'
import { Mystery, Token } from './Mystery'
import { Attendance } from './PlayTools'
import './adventure.css'
import './festival.css'
import './show.css'
import {ShowOptions,Bonus,Pass,loadOptions,speeds,seconds} from './Show'
import { soundtrack } from './sound'
import { Mode } from './Controls'
import { Winter } from './Winter'

type Player = Student & { serial: number }
type Props = {
  r: Room
  data: Data
  save: (data: Data) => Promise<boolean>
  game: number
  back: () => void
  prefs: { sound: boolean; volume: number; repeat: boolean; theme: Theme }
  settings: (p: Partial<Props['prefs']>) => void
}

const palette = ['#fc8182', '#ffce54', '#72dfbb', '#8fc9ff', '#cba8fa', '#ffb581']
function Wheel({ items, t, index, seed }: { seed:number; items: Student[]; t: number; index: number }) {
  const n = items.length
  const sector = 360 / n,
    turn = (360 * 6 - index * sector) * travel(t,seed)
  const pie =
    'conic-gradient(from ' +
    -sector / 2 +
    'deg,' +
    Array.from(
      { length: n },
      (_, j) => palette[j % 6] + ' ' + j * sector + 'deg ' + (j + 1) * sector + 'deg',
    ).join(',') +
    ')'
  return (
    <div className="wheelWrap">
      <div className="wheel" style={{ background: pie, transform: 'rotate(' + turn + 'deg)' }}>
        {Array.from({ length: n }, (_, j) => (
          <div
            key={j}
            style={{
              transform: 'rotate(' + sector * j + 'deg)',
              fontSize: Math.min(5, 213 / n) + 'cqw',
            }}
          >
            {n > 40 ? (
              items[j].serial
            ) : (
              <span className="sectorName" style={{ fontSize: Math.min(4.3, 115 / n) + 'cqw' }}>
                {items[j].serial} · {items[j].nickname || items[j].name.split(' ').at(-1)}
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="hub">
        <Star size={50} />
      </div>
      <b className="needle" />
      {seed%3!==0&&t>.63&&t<.87&&<b className="twist">{seed%3===1?'Khoan… quay ngược!':'Tăng tốc lần hai!'}</b>}
      <output>{items[((Math.round(-turn / sector) % n) + n) % n].serial}</output>
    </div>
  )
}
function AutoScene({
  items,
  index,
  t,
  game,
  rolls, path,
  miss, seed, pass, extra,
}: { seed:number; pass:boolean; extra:string;
  path:number[]; rolls: number[]
  miss: number[]
  items: Player[]
  index: number
  t: number
  game: number
}) {
  if(pass)return <Pass items={items} index={index} t={t} seed={seed}/>
  if (game === 0) return <Wheel seed={seed} items={items} t={t} index={index} />
  if (game === 2 || game === 5) return <Race seed={seed} items={items} winner={index} t={t} game={game} />
  if (game === 6) return <Reel t={t} index={index} items={items} />
  if (game === 4) return <Pond seed={seed} t={t} items={items} index={index} miss={miss} />
  return <Dice extra={extra} path={path} t={t} rolls={rolls} />
}
const choices = ['', 'hộp quà', '', 'quả bóng', '', '', '', 'hòn đảo', '']
export default function Game({ r, data, save, game, back, prefs, settings }: Props) {
  const [attendance, mark] = useState(false),
    [page, go] = useState(0),
    [round, renew] = useState(0)
  const [chosen, choose] = useState<Player | null>(null),
    [result, reveal] = useState<Player | null>(null)
  const [time, tick] = useState(0),
    [day, date] = useState(today),
    [names, list] = useState(false)
  const [path,setPath]=useState<number[]>([])
  const skip=useRef(false)
  const [opts,configure]=useState(loadOptions)
  const [panel,openPanel]=useState(false)
  const [seed,setSeed]=useState(0)
  const [extra,setExtra]=useState('')
  const pass=game===3&&opts.pass
  const length=seconds[opts.speed][game]
  const speedUp=useRef(0)
  useEffect(()=>{
    if(game!==4||!chosen||result)return
    const pull=(e:KeyboardEvent)=>{
      if(e.code==='Space'&&!e.repeat){e.preventDefault();speedUp.current=450}
    }
    window.addEventListener('keydown',pull)
    return ()=>window.removeEventListener('keydown',pull)
  },[chosen,result,game])
  const [rolls, setRolls] = useState([4, 2])
  const [miss, setMiss] = useState<number[]>([])
  const [locked, lock] = useState(false)
  useEffect(() => {
    if (chosen) return
    const timer = setInterval(() => {
      if (today() !== day) {
        date(today())
        go(0)
      }
    }, 10000)
    return () => clearInterval(timer)
  }, [chosen, day])
  const audio = useRef<AudioContext | null>(null),
    audible = useRef(prefs.sound),
    frame = useRef(0),
    running = useRef(false)
  audible.current = prefs.sound
  const items = useMemo(() => pool(r, prefs.repeat), [r, prefs.repeat, day])
  const mapped = useMemo(() => shuffle(items), [items, round])
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const count = items.length,
    per = count <= 35 ? 35 : 20,
    interactive = !!choices[game]&&!pass
  const disabled = !!chosen || locked
  function reset() {
    running.current = false
    cancelAnimationFrame(frame.current)
    choose(null)
    setExtra('')
    setMiss([])
    setPath([])
    tick(0)
    reveal(null)
    go(0)
    renew((n) => n + 1)
    date(today())
  }
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current)
      void audio.current?.close()
    },
    [],
  )
  async function update(c: Room) {
    lock(true)
    if (await save({ ...data, rooms: data.rooms.map((t) => (t.id === c.id ? normalize(c) : t)) })) {
      mark(false)
      reset()
    }
    lock(false)
  }
  function start(who: Player) {
    if (running.current || disabled || !who) return
    if (day !== today()) {
      date(today())
      go(0)
      return
    }
    running.current = true
    skip.current=false
    const variation=random(10000)
    setSeed(variation)
    speedUp.current=0
    const misses = game===4 ? (opts.speed===0?0:1+random(opts.speed)) : 0
    if(game===4){
      const others=shuffle(items.map((_,i)=>i).filter(i=>items[i]!==who))
      setMiss(Array.from({length:misses},(_,i)=>others[i%others.length]??items.indexOf(who)))
    }
    choose(who)
    if (prefs.sound && window.AudioContext) {
      try {
        audio.current ??= new AudioContext()
        void audio.current.resume().catch(() => {})
      } catch {
        audio.current = null
      }
    }
    const duration = reduced ? 3000 : length*1000
    let previous = performance.now(),
      elapsed = 0
    const sound = soundtrack(
      audio.current,
      prefs.sound ? prefs.volume : 0,
      game,
      count,
      items.indexOf(who), misses, variation,opts.sound,pass,
    )
    async function step(now: number) {
      if (!running.current) return
      // Never skip the landing or the pause after a tab resumes.
      if (!document.hidden) elapsed += Math.min(100, Math.max(0, now - previous))
      if(speedUp.current && !document.hidden){
        const boost=Math.min(speedUp.current,Math.max(0,now-previous)*2)
        elapsed+=boost
        speedUp.current-=boost
      }
      previous = now
      if(skip.current) elapsed=Math.max(elapsed,duration-300)
      const t = Math.min(1, elapsed / duration)
      tick(t)
      if (!reduced && audible.current) sound.play(t)
      if (t < 1) {
        frame.current = requestAnimationFrame(step)
        return
      }
      running.current = false
      lock(true)
      if (await save(record(data, r, who, game, prefs.repeat))) {
        reveal(who)
        if (audible.current) sound.win()
      } else reset()
      lock(false)
    }
    frame.current = requestAnimationFrame(step)
  }
  function change(next:typeof opts){
    configure(next)
    try{localStorage.setItem('lucky-show',JSON.stringify(next))}catch{}
  }
  const idx = chosen ? items.indexOf(chosen) : -1
  const absent = r.day === day ? r.absent.length : 0
  return (
    <div className={'game g' + game}>
      <Winter />
      <header>
        <nav>
          <button
            disabled={locked}
            className="icon"
            aria-label="Về trang chủ"
            onClick={() => {
              if (!chosen || result || confirm('Hủy lượt này và về trang chủ?')) back()
            }}
          >
            <ArrowLeft />
          </button>
          <h2>{games[game]}</h2>
          <button className="rollCall" disabled={disabled} onClick={() => mark(true)}>
            <ClipboardCheck />
            Điểm danh vắng{absent > 0 && <b>{absent}</b>}
          </button>
          <button
            className="icon"
            aria-label="Âm thanh"
            aria-pressed={prefs.sound}
            onClick={() => settings({ sound: !prefs.sound })}
          >
            {prefs.sound ? <Volume2 /> : <VolumeX />}
          </button>
          <ThemeButton value={prefs.theme} onChange={(theme) => settings({ theme })} />
          <button
            className="icon"
            aria-label="Toàn màn hình"
            onClick={() => {
              if (document.fullscreenElement) void document.exitFullscreen()
              else
                document.documentElement
                  .requestFullscreen?.()
                  .catch(() => alert('Trình duyệt chưa hỗ trợ toàn màn hình.'))
            }}
          >
            <Maximize />
          </button>
        </nav>
      </header>
      <div className="status">
        <strong>{r.name}</strong>{!reduced&&!result&&<b>{Math.ceil((1-time)*length)} giây</b>}
        <span>
          Có mặt {r.students.length - absent}/{r.students.length}
        </span>
        <button disabled={disabled} onClick={() => list(true)}>
          {prefs.repeat ? 'Tham gia' : 'Còn lượt'} · {count}
        </button>
      </div>
      <section className={'stage ' + (chosen ? 'active' : '')}>
        {result ? (
          <>
            {game === 8 && <Dice extra={extra} path={path} t={1} rolls={rolls} />}
            <div className={'winner ' + (game === 8 ? 'diceWinner' : '')} role="status">
              <div className="confetti" aria-hidden>
                {Array.from({ length: 42 }, (_, k) => (
                  <i
                    key={k}
                    style={{
                      left: (k % 2 ? 83 : 1) + ((k * 13) % 16) + '%',
                      background: palette[k % 6],
                      animationDelay: -(k % 12) * 0.13 + 's',
                    }}
                  />
                ))}
              </div>
              {game !== 8 && <Star size={62} />}
              <h2>STT {result.serial}</h2>
              <strong>{label(result)}</strong>
              <Bonus deck={opts.cards}/>
              <button className="primary" onClick={reset}>
                Chơi tiếp
              </button>
              <button onClick={back}>Về trang chủ</button>
            </div>
          </>
        ) : !count ? (
          <h2>
            {absent === r.students.length ? 'Không có học sinh có mặt' : 'Đã gọi hết các bạn có mặt'}
          </h2>
        ) : reduced && chosen && game === 8 ? (
          <Dice extra={extra} path={path} t={1} rolls={rolls} />
        ) : reduced && chosen ? (
          <h1>{Math.max(1, Math.ceil(3 * (1 - time)))}</h1>
        ) : interactive ? (
          <div className="objects">
            {chosen ? (
              <Mystery seed={seed} speed={opts.speed} game={game} t={time} slot={mapped.indexOf(chosen)} serial={chosen.serial} />
            ) : (
              <>
                <h3>Chọn một {choices[game]}</h3>
                <div
                  className="tiles"
                  style={{ '--cols': Math.min(count, per === 35 ? 7 : 5) } as CSSProperties}
                >
                  {mapped.slice(page * per, (page + 1) * per).map((s, j) => (
                    <button
                      key={s.id}
                      aria-label={'Chọn ' + (page * per + j + 1)}
                      onClick={() => start(s)}
                    >
                      <Token game={game} slot={page * per + j} />
                    </button>
                  ))}
                </div>
                {count > per && (
                  <div className="pager">
                    <button className="icon" disabled={!page} onClick={() => go(page - 1)}>
                      <ChevronLeft />
                    </button>
                    {page + 1} / {Math.ceil(count / per)}
                    <button
                      className="icon"
                      disabled={(page + 1) * per >= count}
                      onClick={() => go(page + 1)}
                    >
                      <ChevronRight />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <AutoScene seed={seed} extra={extra} pass={pass} path={path} items={items} index={idx} game={game} t={time} rolls={rolls} miss={miss} />
        )}
        {chosen && !result && <div className="progress" style={{ width: time * 100 + '%' }} />}
      </section>
      <footer>
        {!result &&
          (chosen ? (
            <> {!reduced && time<.95 && <button className="primary" onClick={()=>skip.current=true}>Tua tới kết quả</button>}<button disabled={locked} onClick={reset}>
              Hủy lượt
            </button></>
          ) : (
            <>
              <button disabled={locked} onClick={()=>openPanel(true)} aria-label="Tùy chỉnh trò chơi">{speeds[opts.speed]} ▾</button>
              {game===3&&<button onClick={()=>change({...opts,pass:!pass})}>{pass?'Chọn bóng':'Chuyền bom'}</button>}
              <Mode
                disabled={locked}
                repeat={prefs.repeat}
                change={(repeat) => {
                  settings({ repeat })
                  go(0)
                }}
              />
              {!interactive && (
                <button
                  className="primary"
                  disabled={!count || locked}
                  onClick={() => {
 if(game!==8)return start(items[random(count)])
 const faces=[random(6),random(6)]
 const route=dicePath(count,random(count),faces)
 if(opts.special&&count>1){
   const delta=[0,3,-2,-1,random(count-1)+1][random(5)]
   if(delta){
     route.push((route[route.length-1]+delta+count*2)%count)
     setExtra(delta===3?'Tên lửa +3':delta===-2?'Lùi 2 ô':delta===-1?'Đảo chiều −1':'Dịch chuyển +'+delta)
   }
 }
 setPath(route.map(i=>items[i].serial))
 setRolls(faces)
 start(items[route[route.length-1]])
}}
                >
                  <Play fill="currentColor" />
                  Bắt đầu
                </button>
              )}
              <button
                disabled={locked || !r.called.length}
                onClick={() => {
                  if (confirm('Bắt đầu vòng mới và giữ lại lịch sử?')) void update({ ...r, called: [] })
                }}
              >
                <RotateCcw />
                Đặt lại vòng
              </button>
            </>
          ))}
      </footer>
      {panel&&<ShowOptions game={game} options={opts} change={change} close={()=>openPanel(false)}/>}
      {attendance && <Attendance room={r} apply={update} close={() => mark(false)} />}
      {names && (
        <Modal title="Danh sách tham gia" close={() => list(false)}>
          {items.map((s) => (
            <p key={s.id}>
              {s.serial}. {label(s)}
            </p>
          ))}
        </Modal>
      )}
    </div>
  )
}



