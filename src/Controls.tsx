import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Check, ChevronDown, Repeat, ListChecks } from 'lucide-react'

type Choice = { value: string; name: string; hint?: string }

export function Picker({
  label,
  options,
  value,
  onPick,
  children,
}: {
  label: string
  options: Choice[]
  value: string
  onPick: (value: string) => void
  children?: ReactNode
}) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const active = options.findIndex((o) => o.value === value)

  function dismiss() {
    setOpen(false)
    button.current?.focus({ preventScroll: true })
  }

  useLayoutEffect(() => {
    if (!open) return
    const el = menu.current!
    const anchor = button.current!
    function position() {
      const rect = anchor.getBoundingClientRect()
      const below = innerHeight - rect.bottom - 14
      const up = below < Math.min(240, el.scrollHeight) && rect.top > below
      const width = Math.min(innerWidth - 24, Math.max(235, rect.width))
      Object.assign(el.style, {
        width: width + 'px',
        left: Math.min(innerWidth - width - 12, Math.max(12, rect.left)) + 'px',
        top: up ? 'auto' : rect.bottom + 7 + 'px',
        bottom: up ? innerHeight - rect.top + 7 + 'px' : 'auto',
        maxHeight: Math.min(272, up ? rect.top - 14 : below) + 'px',
      })
    }
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    position()
    const item = el.querySelector<HTMLButtonElement>('[aria-selected="true"]')
    item?.focus({ preventScroll: true })
    if (item) el.scrollTop = item.offsetTop - 12
    window.addEventListener('resize', position)
    document.addEventListener('scroll', position, true)
    document.addEventListener('pointerdown', outside)
    return () => {
      window.removeEventListener('resize', position)
      document.removeEventListener('scroll', position, true)
      document.removeEventListener('pointerdown', outside)
    }
  }, [open])

  return (
    <div
      ref={root}
      className="picker"
      onBlur={(e) => {
        if (e.relatedTarget && !root.current?.contains(e.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.preventDefault()
          e.stopPropagation()
          dismiss()
        }
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
        e.preventDefault()
        if (!open) return setOpen(true)
        const targets = Array.from(menu.current!.querySelectorAll('button'))
        const idx = targets.indexOf(document.activeElement as HTMLButtonElement)
        const next =
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? targets.length - 1
              : (idx + (e.key === 'ArrowDown' ? 1 : -1) + targets.length) % targets.length
        targets[next]?.focus()
      }}
    >
      <button
        className={children ? 'selectClass' : 'field'}
        ref={button}
        aria-label={label + ' · ' + options[active]?.name}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
      >
        {children ?? <strong>{options[active]?.name}</strong>}
        <ChevronDown />
      </button>
      {open && (
        <div ref={menu} role="listbox" id={id} aria-label={label} className="optionList">
          {options.map((o) => (
            <button
              key={o.value}
              role="option"
              tabIndex={-1}
              aria-selected={value === o.value}
              onClick={() => {
                onPick(o.value)
                dismiss()
              }}
            >
              <strong>{o.name}</strong>
              {o.hint && <small>{o.hint}</small>}
              {value === o.value && <Check />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function Mode({
  repeat,
  change,
  disabled,
}: {
  repeat: boolean
  change: (repeat: boolean) => void
  disabled?: boolean
}) {
  return (
    <div className="modeSwitch" role="group" aria-label="Chế độ gọi">
      <button disabled={disabled} aria-pressed={!repeat} onClick={() => change(false)}>
        <ListChecks />
        Không lặp
      </button>
      <button disabled={disabled} aria-pressed={repeat} onClick={() => change(true)}>
        <Repeat />
        Có lặp
      </button>
    </div>
  )
}
