import { useEffect, useRef, useState, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Settings,
  History,
  UsersRound,
  Plus,
  Play,
  Trash2,
  Pencil,
  Download,
  Upload,
  GraduationCap,
  ClipboardCheck,
  Check,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { Attendance, PointerTrail } from './PlayTools'
import './play.css'
import { Art, Star } from './Art'
import { Modal, Editor, Nicknames } from './Editor'
import {
  empty,
  games,
  room,
  normalize,
  today,
  needsNames,
  validate,
  type Data,
  type Room,
} from './core'
import { load, store } from './storage'
import './style.css'
import { Mode, Picker } from './Controls'
import { Winter } from './Winter'
import './winter.css'
import { ThemeButton, useTheme, themeValue } from './Theme'
import lotteryMusic from '../nhac-xo-so.mp3?url&inline'
const Game = lazy(() => import('./Game'))
const oldTitles:Record<number,string>={1:'Hộp quà bí ẩn',3:'Nổ bóng bay',7:'Truy tìm kho báu'}
const lines = [
  ['Vòng quay', 'may mắn'],
  ['Bấm răng', 'cá sấu'],
  ['Đua vịt'],
  ['Gắp thú'],
  ['Câu cá', 'may mắn'],
  ['Đua ngựa'],
  ['Máy quay', 'tên'],
  ['Thả bi', 'mê cung'],
  ['Xúc xắc'],
]
const defaults = { selected: '', sound: true, volume: 0.55, repeat: false, theme: themeValue('system') }
function preferences() {
  try {
    const saved = JSON.parse(localStorage.getItem('lucky-settings') || '{}')
    return {
      ...defaults,
      ...saved,
      theme: themeValue(saved.theme),
    } as typeof defaults
  } catch {
    return defaults
  }
}
function App() {
  const [data, show] = useState<Data>(empty),
    [ready, setReady] = useState(false),
    [prefs, setPrefs] = useState(preferences)
  useTheme(prefs.theme)
  const music = useRef<HTMLAudioElement>(null)
  useEffect(() => {
    const track = music.current!
    track.volume = prefs.volume
    if (!prefs.sound || !prefs.volume) {
      track.pause()
      return
    }
    // Some browsers require a user gesture before starting audible playback.
    const events = ['pointerdown', 'click', 'keydown'] as const
    function detach() {
      events.forEach(event => document.removeEventListener(event, playTrack, true))
    }
    function playTrack() {
      void track.play().then(detach, () => {})
    }
    events.forEach(event => document.addEventListener(event, playTrack, true))
    playTrack()
    return detach
  }, [prefs.sound, prefs.volume])
  const [modal, open] = useState(''),
    [draft, edit] = useState<Room>(room),
    [game, play] = useState(-1),
    [pending, queue] = useState(-1)
  const r = data.rooms.find((c) => c.id === prefs.selected) ?? data.rooms[0]
  const settings = (patch: Partial<typeof defaults>) => setPrefs((old) => ({ ...old, ...patch }))
  useEffect(() => {
    load()
      .then((d) => {
        show({ ...d, rooms: d.rooms.map(normalize) })
        setReady(true)
      })
      .catch(() => alert('Không mở được IndexedDB. Hãy cho phép lưu dữ liệu trang web rồi tải lại.'))
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem('lucky-settings', JSON.stringify(prefs))
    } catch {}
  }, [prefs])
  async function save(next: Data) {
    try {
      await store(next)
      show(next)
      return true
    } catch (e) {
      alert((e as Error).message)
      return false
    }
  }
  const put = (c: Room) =>
    save({
      ...data,
      rooms: data.rooms.some((t) => t.id === c.id)
        ? data.rooms.map((t) => (t.id === c.id ? c : t))
        : [...data.rooms, c],
    })
  function close() {
    open('')
    queue(-1)
  }
  function editor(c = room()) {
    edit(c)
    open('edit')
  }
  function enter(i: number, c = r) {
    queue(i)
    if (!c?.students.length) {
      editor(c)
      return
    }
    if (needsNames(c.students)) {
      open('nick')
      return
    }
    close()
    play(i)
  }
  async function submit(c: Room) {
    if (!(await put(c))) return
    settings({ selected: c.id })
    if (pending >= 0 && c.students.length) enter(pending, c)
    else close()
  }
  function backup() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ ...data, settings: prefs })], { type: 'application/json' }),
    )
    a.download = 'LuckyStudent_Backup.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
  async function restore(f: File) {
    try {
      const raw = JSON.parse(await f.text()),
        next = validate(raw),
        s = raw.settings
      if (
        s &&
        (typeof s.selected !== 'string' ||
          typeof s.repeat !== 'boolean' ||
          typeof s.sound !== 'boolean' ||
          typeof s.volume !== 'number' ||
          s.volume < 0 ||
          s.volume > 1)
      )
        throw Error()
      if (
        confirm(
          'Thay toàn bộ dữ liệu trên máy bằng ' +
            next.rooms.length +
            ' lớp và ' +
            next.history.length +
            ' lượt gọi?',
        ) &&
        (await save({ schemaVersion: 1, rooms: next.rooms, history: next.history }))
      ) {
        if (s)
          setPrefs({
            selected: s.selected,
            repeat: s.repeat,
            volume: s.volume,
            sound: s.sound,
            theme: themeValue(s.theme ?? prefs.theme),
          })
        close()
      }
    } catch {
      alert('Bản sao lưu không hợp lệ. Dữ liệu hiện tại được giữ nguyên.')
    }
  }
  return (
    <>
      <audio ref={music} src={lotteryMusic} loop preload="auto" />
      {!ready ? <p className="center">Đang mở lớp học…</p> : game >= 0 && r ? (
        <Suspense fallback={<p className="center">Đang mở trò chơi…</p>}>
          <Game {...{ r, data, save, game, prefs, settings }} back={() => play(-1)} />
        </Suspense>
      ) : (
      <>
      <Winter />
      <header>
        <nav>
          <div className="logo">
            <Star />
            Lucky<span>Student</span>
          </div>
          <button onClick={() => open('classes')} aria-label="Quản lý lớp">
            <UsersRound />
            <span>Quản lý lớp</span>
          </button>
          <button onClick={() => open('history')} aria-label="Lịch sử">
            <History />
            <span>Lịch sử</span>
          </button>
          <button onClick={() => open('settings')} aria-label="Cài đặt">
            <Settings />
            <span>Cài đặt</span>
          </button>
          <ThemeButton value={prefs.theme} onChange={(theme) => settings({ theme })} />
        </nav>
      </header>
      <main className="home">
        <div className="heading">
          <i />
          Chọn trò chơi
          <i />
        </div>
        <div className="chooser">
          {r && (
            <Picker
              label="Chọn lớp"
              value={r.id}
              onPick={(selected) => settings({ selected })}
              options={data.rooms.map((c) => ({
                value: c.id,
                name: c.name,
                hint: c.students.length + ' học sinh',
              }))}
            >
              <GraduationCap />
              <strong>{r.name}</strong>
              <span>{r.students.length} học sinh</span>
            </Picker>
          )}
          {r && r.students.length > 0 && (
            <button className="rollCall" onClick={() => open('attendance')}>
              <ClipboardCheck />
              Điểm danh vắng{r.day === today() && !!r.absent.length && <b>{r.absent.length}</b>}
            </button>
          )}
          <button className="primary" onClick={() => editor()}>
            <Plus />
            {r ? 'Tạo lớp' : 'Tạo lớp đầu tiên'}
          </button>
        </div>
        <section className="cards">
          {games.map((g, i) => (
            <button key={i} aria-label={g} className={'card g' + i} onClick={() => enter(i)}>
              <Art i={i} />
              <div className="copy">
                <strong>
                  {lines[i].map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </strong>
                <span className="play">
                  <Play fill="currentColor" />
                  Chơi
                </span>
              </div>
            </button>
          ))}
        </section>
      </main>
      {modal === 'attendance' && (
        <Attendance
          room={r}
          close={close}
          apply={async (c) => {
            if (await put(c)) close()
          }}
        />
      )}
      {modal === 'edit' && <Editor initial={draft} save={submit} close={close} />}
      {modal === 'nick' && <Nicknames r={r} save={submit} close={close} />}
      {modal === 'classes' && (
        <Modal title="Quản lý lớp" close={close}>
          {!r && <p>Tạo lớp để lưu danh sách và bắt đầu gọi tên.</p>}
          <div className="rows">
            {data.rooms.map((c) => (
              <div className="line" key={c.id}>
                <button
                  className={'classrow ' + (c === r ? 'selected' : '')}
                  onClick={() => {
                    settings({ selected: c.id })
                    close()
                  }}
                >
                  {c === r && <Check />}
                  {c.name} · {c.students.length} HS
                </button>
                <button className="icon" aria-label={'Sửa ' + c.name} onClick={() => editor(c)}>
                  <Pencil />
                </button>
                <button
                  className="icon danger"
                  aria-label={'Xóa ' + c.name}
                  onClick={async () => {
                    if (confirm('Xóa lớp ' + c.name + ' và toàn bộ lịch sử của lớp?'))
                      await save({
                        ...data,
                        rooms: data.rooms.filter((t) => t !== c),
                        history: data.history.filter((h) => h.classId !== c.id),
                      })
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </div>
          <button className="primary wide" onClick={() => editor()}>
            <Plus />
            Tạo lớp mới
          </button>
        </Modal>
      )}
      {modal === 'history' && (
        <Modal title="Lịch sử gọi tên" close={close}>
          {r && (
            <Picker
              label="Lớp học"
              value={r.id}
              onPick={(selected) => settings({ selected })}
              options={data.rooms.map((c) => ({ value: c.id, name: c.name }))}
            />
          )}
          {!data.history.some((h) => h.classId === r?.id) && <p>Chưa có lượt gọi nào.</p>}
          {data.history
            .filter((h) => h.classId === r?.id)
            .map((h) => (
              <div className="history" key={h.id}>
                <strong>
                  {h.serial ? 'STT ' + h.serial + ' · ' : ''}
                  {h.label}
                </strong>
                <small>
                  {h.gameTitle===games[h.game]?h.gameTitle:oldTitles[h.game]??games[h.game]} · {new Date(h.when).toLocaleString('vi-VN')}
                </small>
              </div>
            ))}
        </Modal>
      )}
      {modal === 'settings' && (
        <Modal title="Cài đặt" close={close}>
          <div className="volumeBox">
            <div className="line">
              <button aria-pressed={prefs.sound} onClick={() => settings({ sound: !prefs.sound })}>
                {prefs.sound ? <Volume2 /> : <VolumeX />}Âm thanh
              </button>
              <output>{prefs.sound ? Math.round(prefs.volume * 100) + '%' : 'Đã tắt'}</output>
            </div>
            <input
              aria-label="Âm lượng"
              type="range"
              min="0"
              max="1"
              step=".01"
              value={prefs.volume}
              style={{ backgroundSize: prefs.volume * 100 + '% 100%' }}
              onChange={(e) => settings({ volume: +e.target.value, sound: true })}
            />
          </div>
          <h3>Chế độ gọi</h3>
          <Mode repeat={prefs.repeat} change={(repeat) => settings({ repeat })} />
          <h3>Sao lưu và khôi phục</h3>
          <p>
            Lớp và lịch sử chỉ lưu trên trình duyệt này. Tệp sao lưu chứa tên học sinh, hãy giữ ở nơi
            riêng tư.
          </p>
          <div className="line">
            <button onClick={backup}>
              <Download />
              Sao lưu
            </button>
            <button onClick={() => document.getElementById('restore')?.click()}>
              <Upload />
              Khôi phục
            </button>
          </div>
          <input
            id="restore"
            hidden
            type="file"
            accept=".json"
            onChange={(e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (f) restore(f)
            }}
          />
        </Modal>
      )}
      </>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  <>
    <App />
    <PointerTrail />
  </>,
)
