import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  dicePath, games,
  empty,
  needsNames,
  normalize,
  pool,
  record,
  room,
  shuffle,
  validate,
  random,
} from '../src/core.ts'
import { detect, extract } from '../src/detect.ts'
function sample(n) {
  return {
    ...room('12A1'),
    students: Array.from({ length: n }, (_, i) => ({ name: 'Bạn ' + i, id: String(i) })),
  }
}
for (const [i, title] of games.entries())
  test(title + ' · 100 lượt không lặp', () => {
    let data = { ...empty, rooms: [sample(100)] }
    for (let j = 0; j < 100; j++) {
      const r = data.rooms[0],
        items = pool(r, false)
      assert.equal(items.length, 100 - j)
      const winner = [1, 3, 7].includes(i) ? shuffle(items)[0] : items[random(items.length)]
      data = record(data, r, winner, i, false)
    }
    assert.equal(new Set(data.history.map((h) => h.person)).size, 100)
    assert.equal(pool(data.rooms[0], false).length, 0)
    assert.equal(pool(data.rooms[0], true).length, 100)
  })
test('Vắng và đổi ngày', () => {
  const r = sample(35)
  r.absent = ['1', '2']
  r.called = ['3']
  assert.equal(pool(r, false).length, 32)
  assert.equal(pool(r, true).length, 33)
  r.day = '2020-01-01'
  assert.equal(pool(r, false).length, 34)
  assert.deepEqual(normalize(r).absent, [])
})
test('Trùng tên, Unicode và tên riêng', () => {
  const r = sample(3)
  r.students[0].name = 'Trần An'
  r.students[1].name = '  Trần   AN '.normalize('NFD')
  r.students[2].name = 'Trần Ân'
  assert.ok(needsNames(r.students))
  r.students.forEach((s) => (s.nickname = 'Bắp'))
  assert.ok(needsNames(r.students))
  r.students[0].nickname = 'Mít'
  assert.ok(!needsNames(r.students))
  assert.equal(normalize(r).students[2].nickname, undefined)
})
test('Nhập Excel lệch dòng và ghép cột', () => {
  const rows = [
    ['12A'],
    [],
    ['STT', 'Họ và tên đệm', 'Tên', 'Phụ huynh'],
    ['1', 'Vũ Hải', 'Anh', 'Lê Hải'],
    ['2', 'Mã', 'An'],
    ['Tổng cộng'],
  ]
  assert.deepEqual(extract(rows, detect(rows)), ['Vũ Hải Anh', 'Mã An'])
  const raw = [
    ['1', 'Nguyễn Thảo Vy'],
    ['2', 'Lý An'],
  ]
  assert.deepEqual(extract(raw, detect(raw)), ['Nguyễn Thảo Vy', 'Lý An'])
})
test('Sao lưu hợp lệ, từ chối ID trùng', () => {
  const data = { ...empty, rooms: [sample(4)] }
  assert.equal(validate(JSON.parse(JSON.stringify(data))).rooms.length, 1)
  data.rooms.push(data.rooms[0])
  assert.throws(() => validate(data))
})
test('STT theo danh sách gốc khi vắng, đã gọi, sửa lớp và khôi phục', () => {
  const r = normalize(sample(5))
  r.absent = ['1']
  assert.deepEqual(
    pool(r, true).map((s) => s.serial),
    [1, 3, 4, 5],
  )
  const third = pool(r, false)[1]
  const d = record({ ...empty, rooms: [r] }, r, third, 8, false)
  assert.equal(d.history[0].serial, 3)
  assert.deepEqual(
    pool(d.rooms[0], false).map((s) => s.serial),
    [1, 4, 5],
  )
  const edited = normalize({
    ...d.rooms[0],
    students: [...r.students.slice(1), { id: 'new', name: 'Bạn mới' }],
  })
  const restored = validate(JSON.parse(JSON.stringify({ ...d, rooms: [edited] })))
  assert.deepEqual(
    pool(restored.rooms[0], false).map((s) => s.serial),
    [4, 5, 6],
  )
  assert.deepEqual(
    pool({ ...restored.rooms[0], absent: [] }, true).map((s) => s.serial),
    [2, 3, 4, 5, 6],
  )
})

test('Dice walk counts from the next eligible player and wraps fairly',()=>{
 assert.deepEqual(dicePath(5,0,[3,5]),[0,1,2,3,4,0,1,2,3,4,0])
 for(const count of [1,5,35,100])for(let a=0;a<6;a++)for(let b=0;b<6;b++){
 const reached=new Set()
 for(let i=0;i<count;i++) reached.add(dicePath(count,i,[a,b]).at(-1))
 assert.equal(reached.size,count)
 }
})
