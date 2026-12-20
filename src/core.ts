export const games = [
  'Vòng quay may mắn',
  'Hộp quà bí ẩn',
  'Đua vịt',
  'Nổ bóng bay',
  'Câu cá may mắn',
  'Đua ngựa',
  'Máy quay tên',
  'Truy tìm kho báu',
  'Xúc xắc',
]
// Durations include the hold on the final frame before showing the name.
export const durations = [5600, 60000, 60000, 7200, 12400, 60000, 5500, 60000, 10200]
export function numberRoster(students: Student[]) {
  const used = new Set<number>()
  let next = students.reduce((n, s) => Math.max(n, validSerial(s.serial) ? s.serial + 1 : 1), 1)
  return students.map((s) => {
    const serial = validSerial(s.serial) && !used.has(s.serial) ? s.serial : next++
    used.add(serial)
    return { ...s, serial }
  })
}
function validSerial(n: unknown): n is number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n > 0 && n < 1000000000
}
export type Student = { id: string; name: string; nickname?: string; serial?: number }
export type Room = {
  id: string
  name: string
  students: Student[]
  called: string[]
  absent: string[]
  day: string
}
export type RecordItem = {
  id: string
  classId: string
  game: number
  when: number
  serial?: number
  person: string
  label: string
  repeat: boolean
}
export type Data = { schemaVersion: 1; rooms: Room[]; history: RecordItem[] }
export const empty: Data = { schemaVersion: 1, rooms: [], history: [] }
export const uid = () => crypto.randomUUID()
export const clean = (s: string) => s.normalize('NFC').trim().replace(/\s+/g, ' ')
export const key = (s: string) => clean(s).toLowerCase()
export const label = (s: Student) => s.name + (s.nickname ? ' (' + s.nickname + ')' : '')
export const today = () => new Date().toLocaleDateString('sv-SE')
export const room = (name = ''): Room => ({
  id: uid(),
  name,
  students: [],
  called: [],
  absent: [],
  day: today(),
})
export function duplicates(students: Student[]) {
  const seen = new Set<string>(),
    dup = new Set<string>()
  for (const s of students) {
    const k = key(s.name)
    if (seen.has(k)) dup.add(k)
    seen.add(k)
  }
  return dup
}
export function needsNames(students: Student[]) {
  const dup = duplicates(students),
    pairs = new Set<string>()
  return students.some((s) => {
    const k = key(s.name)
    if (!dup.has(k)) return false
    const pair = JSON.stringify([k, key(s.nickname || '')])
    if (!key(s.nickname || '') || pairs.has(pair)) return true
    pairs.add(pair)
    return false
  })
}
export function normalize(r: Room): Room {
  const students = r.students.filter((s) => clean(s.name))
  const dup = duplicates(students),
    ids = new Set(students.map((s) => s.id))
  return {
    ...r,
    name: clean(r.name),
    day: today(),
    students: numberRoster(students).map((s) => ({
      serial: s.serial,
      id: s.id,
      name: clean(s.name),
      nickname: dup.has(key(s.name)) ? clean(s.nickname || '') : undefined,
    })),
    called: r.called.filter((id) => ids.has(id)),
    absent: r.day === today() ? r.absent.filter((id) => ids.has(id)) : [],
  }
}
export function pool(r: Room, repeat: boolean) {
  const skip = new Set([...(r.day === today() ? r.absent : []), ...(repeat ? [] : r.called)])
  return numberRoster(r.students).filter((s) => !skip.has(s.id))
}
export function random(n: number) {
  if (!Number.isInteger(n) || n < 1 || n > 2 ** 32) throw Error('Tập chọn không hợp lệ')
  const max = 2 ** 32 - (2 ** 32 % n),
    buffer = new Uint32Array(1)
  do {
    crypto.getRandomValues(buffer)
  } while (buffer[0] >= max)
  return buffer[0] % n
}
export function shuffle<T>(items: T[]) {
  const a = items.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = random(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export function record(data: Data, r: Room, person: Student, game: number, repeat: boolean): Data {
  if (!pool(r, repeat).some((s) => s.id === person.id)) throw Error('Lượt gọi đã thay đổi')
  const entry = {
    id: uid(),
    classId: r.id,
    game,
    when: Date.now(),
    serial: numberRoster(r.students).find((s) => s.id === person.id)?.serial,
    person: person.id,
    label: label(person),
    repeat,
  }
  return {
    ...data,
    rooms: data.rooms.map((c) =>
      c.id !== r.id || repeat ? c : { ...c, called: [...c.called, person.id] },
    ),
    history: [entry, ...data.history],
  }
}
export function validate(data: Data) {
  const str = (s: string) => typeof s === 'string' && !!clean(s)
  const validIds = (a: string[]) => Array.isArray(a) && a.every(str) && new Set(a).size === a.length
  if (
    data?.schemaVersion !== 1 ||
    !Array.isArray(data.rooms) ||
    !Array.isArray(data.history) ||
    !validIds(data.rooms.map((r) => r.id)) ||
    !validIds(data.history.map((h) => h.id)) ||
    !data.rooms.every(
      (r) =>
        str(r.name) &&
        typeof r.day === 'string' &&
        validIds(r.absent) &&
        validIds(r.called) &&
        Array.isArray(r.students) &&
        validIds(r.students.map((s) => s.id)) &&
        r.students.every(
          (s) => str(s.name) && (s.nickname === undefined || typeof s.nickname === 'string'),
        ),
    ) ||
    !data.history.every(
      (h) =>
        data.rooms.some((r) => r.id === h.classId) &&
        str(h.label) &&
        (h.serial === undefined || validSerial(h.serial)) &&
        str(h.person) &&
        Number.isInteger(h.game) &&
        !!games[h.game] &&
        typeof h.repeat === 'boolean' &&
        Number.isFinite(h.when),
    )
  )
    throw Error('Bản sao lưu không hợp lệ')
  return { ...data, rooms: data.rooms.map(normalize) }
}
export function dicePath(count:number,start:number,rolls:number[]){
  return Array.from({length:rolls[0]+rolls[1]+3},(_,i)=>(start+i)%count)
}

