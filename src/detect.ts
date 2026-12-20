import { clean, key } from './core.ts'
export type Sheet = { name: string; rows: string[][] }
const header = (s: string) =>
  key(s)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('đ', 'd')
    .replace(/[.:_*]/g, '')
    .trim()
const full = [
  'ho va ten',
  'ho ten',
  'ho ten hoc sinh',
  'ho va ten hoc sinh',
  'ten hoc sinh',
  'student name',
  'full name',
  'name',
]
export const looksName = (s: string) =>
  /^[\p{L}\p{M} '’.-]+$/u.test(s) &&
  !/^(nam$|nu$|tong cong|ghi chu|ngay sinh|hoc sinh|giao vien|ky ten|lop|phu huynh|hieu truong|gvcn)\b/.test(
    header(s),
  )
export function detect(rows: string[][]) {
  const width = Math.max(1, ...rows.map((r) => r.length))
  const indices = Array.from({ length: width }, (_, i) => i)
  const scores = indices.map((i) =>
    rows.slice(0, 150).reduce((n, r) => {
      const s = r[i]?.trim()
      if (!s) return n
      if (!looksName(s)) return n - 2
      return n + (s.includes(' ') ? 3 : 1) + Number(/^(nguyen|le|pham|tran|vu|hoang) /.test(header(s)))
    }, 0),
  )
  let cols = [scores.indexOf(Math.max(...scores))],
    start = 0,
    rank = 0
  rows.slice(0, 80).forEach((r, k) => {
    const h = r.map((s) => header(s || ''))
    const first = h.findIndex((v) => ['ho', 'ho va ten dem', 'ho dem', 'ho va chu lot'].includes(v))
    const last = h.indexOf('ten')
    if (first >= 0 && last >= 0 && rank < 9) {
      cols = [first, h.indexOf('ten dem'), last].filter((i) => i >= 0)
      rank = 9
      start = k + 1
    }
    h.forEach((v, i) => {
      const weight = full.includes(v) ? (v === 'name' ? 6 : 10) : v === 'ten' ? 3 : 0
      if (weight > rank) {
        cols = [i]
        start = k + 1
        rank = weight
      }
    })
  })
  while (start < rows.length && !cols.some((c) => rows[start][c]?.trim())) start++
  let end = rows.length
  while (end > start && !cols.some((c) => rows[end - 1][c]?.trim())) end--
  for (let i = start + 1; i < end; i++)
    if (
      rows[i].some((v) => /^(tong cong|gvcn|giao vien chu nhiem|hieu truong|ky ten)\b/.test(header(v)))
    ) {
      end = i
      break
    }
  return { cols, start: Math.min(rows.length, start + 1), end }
}
export function extract(rows: string[][], p: ReturnType<typeof detect>) {
  return rows
    .slice(Math.max(0, p.start - 1), p.end)
    .map((r) => clean(p.cols.map((i) => r[i]).join(' ')))
    .filter(Boolean)
}
