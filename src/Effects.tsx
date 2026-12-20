import { label, type Student } from './core'

const clamp = (x: number) => Math.max(0, Math.min(1, x))

// Short acceleration, sustained motion, then braking to the selected sector.
export function travel(t: number) {
  const x = clamp(t / 0.975)
  if (x < 0.14) return (x * x) / (0.28 * 0.59)
  if (x < 0.32) return (x - 0.07) / 0.59
  return 1 - (1 - x) ** 2 / (1.36 * 0.59)
}

export function Reel({ t, index, items }: { t: number; index: number; items: Student[] }) {
  const n = items.length
  const distance = index < 0 ? 0 : n * Math.ceil(32 / n) + index
  const pos = distance * travel(t)
  const nearest = Math.round(pos)
  return (
    <div className="slotBody">
      <div className="marquee" aria-hidden>
        {Array.from({ length: 13 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="reel">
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
