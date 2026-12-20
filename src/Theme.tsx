import { useLayoutEffect, useRef, useState } from 'react'
import { Check, Monitor, Moon, Sun } from 'lucide-react'
import './theme.css'

const options = [
  { id: 'light', name: 'Sáng', Icon: Sun },
  { id: 'dark', name: 'Tối', Icon: Moon },
  { id: 'system', name: 'Theo hệ thống', Icon: Monitor },
] as const

export type Theme = (typeof options)[number]['id']

export function themeValue(value: unknown): Theme {
  return value === 'light' || value === 'dark' ? value : 'system'
}

export function useTheme(theme: Theme) {
  useLayoutEffect(() => {
    const system = window.matchMedia('(prefers-color-scheme: dark)')
    function apply() {
      const dark = theme === 'system' ? system.matches : theme === 'dark'
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', dark ? '#111a30' : '#f4f8ff')
    }
    apply()
    if (theme === 'system') {
      system.addEventListener('change', apply)
      return () => system.removeEventListener('change', apply)
    }
  }, [theme])
}

type Props = { value: Theme; onChange: (value: Theme) => void }

export function ThemeButton({ value, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const current = options.find((option) => option.id === value)!
  const title = 'Giao diện · ' + current.name

  useLayoutEffect(() => {
    if (!open) return
    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  function close() {
    setOpen(false)
    trigger.current?.focus()
  }

  return (
    <div
      className="theme-picker"
      ref={root}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close()
      }}
    >
      <button
        ref={trigger}
        className="icon"
        title={title}
        aria-label={title}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <current.Icon />
      </button>
      {open && (
        <div className="theme-options" role="group" aria-label="Giao diện">
          {options.map(({ id, name, Icon }) => (
            <button
              key={id}
              aria-pressed={value === id}
              onClick={() => {
                onChange(id)
                close()
              }}
            >
              <Icon />
              {name}
              {value === id && <Check />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
