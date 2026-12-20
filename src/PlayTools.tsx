import { useEffect, useRef, useState } from 'react'
import { Modal } from './Editor'
import { label, normalize, type Room } from './core'

export function Attendance({
  room,
  close,
  apply,
}: {
  room: Room
  close: () => void
  apply: (next: Room) => Promise<void>
}) {
  const [draft, mark] = useState(() => normalize(room))
  const [busy, setBusy] = useState(false)
  return (
    <Modal title="Điểm danh vắng" close={close}>
      <div className="attendanceSummary">
        <strong>{room.name}</strong>
        <span>
          Có mặt {draft.students.length - draft.absent.length}/{draft.students.length}
        </span>
        <b>Vắng {draft.absent.length}</b>
      </div>
      <div className="rows attendanceRows">
        {draft.students.map((s) => {
          const away = draft.absent.includes(s.id)
          return (
            <label key={s.id} className={'line ' + (away ? 'away' : '')}>
              <b>{s.serial}</b>
              <strong>{label(s)}</strong>
              <span>
                <input
                  type="checkbox"
                  checked={away}
                  onChange={() =>
                    mark({
                      ...draft,
                      absent: away ? draft.absent.filter((id) => id !== s.id) : [...draft.absent, s.id],
                    })
                  }
                />{' '}
                Vắng
              </span>
            </label>
          )
        })}
      </div>
      <button
        className="primary wide"
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          try {
            await apply(draft)
          } finally {
            setBusy(false)
          }
        }}
      >
        Áp dụng
      </button>
    </Modal>
  )
}

// A short trail of translucent bubbles. No event interception or permanent animation loop.
export function PointerTrail() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const container = ref.current!
    const colors = ['#6acfff', '#ffa3b9', '#86e5d3', '#f7c650', '#b2a6ff']
    let x = 0,
      y = 0,
      time = 0,
      i = 0
    const move = (e: PointerEvent) => {
      if (
        e.pointerType !== 'mouse' ||
        motion.matches ||
        e.buttons ||
        document.querySelector('dialog[open]')
      )
        return
      if (e.timeStamp - time < 23 || Math.hypot(e.clientX - x, e.clientY - y) < 9) return
      time = e.timeStamp
      x = e.clientX
      y = e.clientY
      const dot = document.createElement('i')
      const size = 6 + (i % 5) * 2
      Object.assign(dot.style, {
        left: x + 'px',
        top: y + 'px',
        width: size + 'px',
        color: colors[i++ % colors.length],
      })
      container.appendChild(dot)
      const anim = dot.animate(
        [
          { transform: 'translate(-50%,-50%) scale(.45)', opacity: 0.92 },
          { transform: 'translate(' + ((i % 7) - 3) * 5 + 'px,-35px) scale(1.1)', opacity: 0 },
        ],
        { duration: 540, easing: 'ease-out' },
      )
      anim.onfinish = () => dot.remove()
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])
  return <div ref={ref} className="cursorBubbles" aria-hidden />
}
