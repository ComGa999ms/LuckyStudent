import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readExcel } from '../src/excel.ts'
import { detect, extract } from '../src/detect.ts'

// Minimal synthetic compound file with a single Workbook stream and two sheets.
function sample() {
  const buf = Buffer.alloc(512 * 11)
  buf.set([208, 207, 17, 224, 161, 177, 26, 225])
  buf.writeUInt16LE(9, 30)
  buf.writeInt32LE(1, 44)
  buf.writeInt32LE(1, 48)
  buf.writeInt32LE(-3, 512)
  buf.writeInt32LE(-2, 516)
  for (let i = 2; i <= 9; i++) buf.writeInt32LE(i === 9 ? -2 : i + 1, 512 + i * 4)
  buf.write('Workbook', 1152, 'utf16le')
  buf.writeInt32LE(2, 1152 + 116)
  buf.writeInt32LE(4096, 1152 + 120)
  const book = buf.subarray(1536)
  function record(pos, id, n) {
    book.writeUInt16LE(id, pos)
    book.writeUInt16LE(n, pos + 2)
    return book.subarray(pos + 4, pos + 4 + n)
  }
  for (const [i, name] of ['A', 'B'].entries()) {
    const sheet = record(i * 13, 133, 9)
    sheet.writeUInt32LE(512 + i * 512, 0)
    sheet[6] = 1
    sheet[8] = name.charCodeAt(0)
  }
  const labels = ['Họ và tên', 'Lê Hoài An', 'Đặng Thúy Bình']
  const sst = record(26, 252, 8 + labels.reduce((n, l) => n + 3 + l.length * 2, 0))
  sst.writeUInt32LE(4)
  sst.writeUInt32LE(3, 4)
  let offset = 8
  for (const name of labels) {
    sst.writeUInt16LE(name.length, offset)
    sst[offset + 2] = 1
    sst.write(name, offset + 3, 'utf16le')
    offset += 3 + 2 * name.length
  }
  record(30 + offset, 10, 0)
  for (const i of [0, 1]) {
    const start = 512 * (i + 1)
    for (const j of [0, 1]) {
      const cell = record(start + 14 * j, 253, 10)
      cell.writeUInt16LE(j + 3)
      cell.writeUInt16LE(2, 2)
      cell.writeUInt32LE(j ? i + 1 : 0, 6)
    }
    record(start + 28, 10, 0)
  }
  return new File([buf], 'sample.xls')
}
test('BIFF8 với hai sheet và chuỗi Unicode', async () => {
  const sheets = await readExcel(sample())
  assert.deepEqual(
    sheets.map((s) => s.name),
    ['A', 'B'],
  )
  assert.deepEqual(
    sheets.flatMap((s) => extract(s.rows, detect(s.rows))),
    ['Lê Hoài An', 'Đặng Thúy Bình'],
  )
})
test('Không đọc file sai định dạng', async () => {
  await assert.rejects(readExcel(new File(['invalid'], 'test.xlsx')))
  await assert.rejects(readExcel(new File(['text'], 'test.csv')))
})
