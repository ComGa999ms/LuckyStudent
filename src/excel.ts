import JSZip from 'jszip'
import type { Sheet } from './detect'

function put(rows: string[][], r: number, c: number, v: string) {
  if (r < 0 || c < 0 || r >= 5000 || c >= 256 || v.length > 1000) throw Error('Ngoài giới hạn')
  while (rows.length <= r) rows.push([])
  rows[r][c] = v
}
const tags = (root: Document | Element, name: string) =>
  Array.from(root.getElementsByTagNameNS('*', name))
const text = (el: Element) =>
  tags(el, 't')
    .map((t) => t.textContent)
    .join('')
export async function readExcel(file: File): Promise<Sheet[]> {
  if (!/\.xlsx?$/i.test(file.name) || file.size > 5_000_000)
    throw Error('Chỉ nhận .xls hoặc .xlsx tối đa 5 MB.')
  try {
    const bytes = await file.arrayBuffer()
    if (new Uint8Array(bytes)[0] === 208) return legacy(bytes)
    const zip = await JSZip.loadAsync(bytes)
    let remaining = 25_000_000
    async function xml(path: string) {
      const entry = zip.file(path)
      if (!entry) throw Error()
      const size = (entry as unknown as { _data: { uncompressedSize: number } })._data.uncompressedSize
      remaining -= size
      if (!(remaining >= 0)) throw Error()
      const doc = new DOMParser().parseFromString(await entry.async('string'), 'application/xml')
      if (doc.querySelector('parsererror')) throw Error()
      return doc
    }
    const book = await xml('xl/workbook.xml'),
      rel = tags(await xml('xl/_rels/workbook.xml.rels'), 'Relationship')
    const shared = zip.file('xl/sharedStrings.xml')
      ? tags(await xml('xl/sharedStrings.xml'), 'si').map(text)
      : []
    const result: Sheet[] = []
    let count = 0
    for (const sheet of tags(book, 'sheet')) {
      const target = rel
        .find((r) => r.getAttribute('Id') === sheet.getAttribute('r:id'))
        ?.getAttribute('Target')
      if (!target || !target.includes('worksheets/')) continue
      const doc = await xml(target.startsWith('/') ? target.slice(1) : 'xl/' + target)
      const rows: string[][] = []
      for (const cell of tags(doc, 'c')) {
        if (++count > 100000) throw Error()
        const m = cell.getAttribute('r')?.match(/^([A-Z]+)(\d+)$/)
        if (!m || tags(cell, 'f').length) continue
        const col = Array.from(m[1]).reduce((n, c) => 26 * n + c.charCodeAt(0) - 64, 0) - 1
        const v = tags(cell, 'v')[0]?.textContent || '',
          type = cell.getAttribute('t')
        const value = type === 's' ? shared[+v] : type === 'inlineStr' ? text(cell) : v
        if (value) put(rows, +m[2] - 1, col, value)
      }
      if (rows.length) result.push({ name: sheet.getAttribute('name') || 'Sheet', rows })
    }
    if (!result.length) throw Error()
    return result
  } catch {
    throw Error('Không đọc được bảng tính. Hãy lưu lại dưới dạng .xlsx hoặc dán cột họ tên.')
  }
}

// Read the Workbook stream from a BIFF8 compound document.
function legacy(file: ArrayBuffer): Sheet[] {
  const view = new DataView(file),
    word = (p: number) => view.getUint16(p, true),
    num = (p: number) => view.getInt32(p, true)
  const sector = 2 ** word(30)
  if (num(0) !== -535703600 || ![512, 4096].includes(sector) || num(44) > 109) throw Error()
  const offset = (i: number) => (i + 1) * sector
  const fat = (i: number) =>
    num(offset(num(76 + 4 * Math.floor((i * 4) / sector))) + ((i * 4) % sector))
  function chain(
    i: number,
    next: (i: number) => number,
    unit: number,
    src: ArrayBuffer,
    bias: number,
    limit = file.byteLength,
  ) {
    const out = new Uint8Array(Math.min(file.byteLength, limit)),
      seen = new Set<number>()
    let n = 0
    while (i >= 0 && n < out.length) {
      if (seen.has(i)) throw Error()
      seen.add(i)
      const size = Math.min(unit, out.length - n)
      out.set(new Uint8Array(src, i * unit + bias, size), n)
      n += size
      i = next(i)
    }
    return out.buffer.slice(0, n)
  }
  const directory = chain(num(48), fat, sector, file, sector)
  const dir = new DataView(directory),
    field = (i: number, p: number) => dir.getInt32(i + p, true)
  const dec = new TextDecoder('utf-16le')
  let book = -1
  for (let i = 0; i < directory.byteLength; i += 128)
    if (/^(Workbook|Book)$/.test(dec.decode(directory.slice(i, i + 64)).split('\0')[0])) book = i
  if (book < 0) throw Error()
  const start = field(book, 116),
    length = field(book, 120)
  let stream: ArrayBuffer
  if (length >= 4096) stream = chain(start, fat, sector, file, sector, length)
  else {
    const mf = new DataView(chain(num(60), fat, sector, file, sector))
    stream = chain(
      start,
      (i) => mf.getInt32(i * 4, true),
      64,
      chain(field(0, 116), fat, sector, file, sector),
      0,
      length,
    )
  }
  const b = new DataView(stream),
    u = (p: number) => b.getUint16(p, true),
    d = (p: number) => b.getUint32(p, true)
  const str = (p: number, len: number, wide: number) =>
    wide
      ? dec.decode(stream.slice(p, p + len * 2))
      : String.fromCharCode(...new Uint8Array(stream, p, len))
  const sheets: { name: string; off: number }[] = [],
    strings: string[] = []
  for (let p = 0; p + 4 <= stream.byteLength; p += 4 + u(p + 2)) {
    const id = u(p),
      pos = p + 4
    if (id === 10) break
    if (id === 47) throw Error()
    if (id === 133 && b.getUint8(pos + 5) === 0)
      sheets.push({ off: d(pos), name: str(pos + 8, b.getUint8(pos + 6), b.getUint8(pos + 7) & 1) })
    if (id === 252) {
      let q = pos + 8,
        end = pos + u(p + 2)
      for (let k = 0; k < d(pos + 4); k++) {
        if (q === end && u(q) === 60) {
          end = q + 4 + u(q + 2)
          q += 4
        }
        const len = u(q),
          flag = b.getUint8(q + 2)
        q += 3
        const rich = flag & 8 ? u(q) : 0
        if (flag & 8) q += 2
        const ext = flag & 4 ? d(q) : 0
        if (flag & 4) q += 4
        if (len > 1000 || q + len * (1 + (flag & 1)) > end) throw Error()
        strings.push(str(q, len, flag & 1))
        q += len * (1 + (flag & 1)) + 4 * rich + ext
      }
    }
  }
  let budget = 100000
  const result = sheets
    .map(({ name, off }) => {
      const rows: string[][] = []
      for (let p = off; p + 4 <= stream.byteLength; p += 4 + u(p + 2)) {
        const id = u(p),
          q = p + 4
        if (--budget < 0) throw Error()
        if (id === 10) break
        if (id === 253) put(rows, u(q), u(q + 2), strings[d(q + 6)])
        if (id === 515) put(rows, u(q), u(q + 2), String(b.getFloat64(q + 6, true)))
        if (id === 516) put(rows, u(q), u(q + 2), str(q + 9, u(q + 6), b.getUint8(q + 8) & 1))
      }
      return { name, rows }
    })
    .filter((s) => s.rows.length)
  if (!result.length) throw Error()
  return result
}
