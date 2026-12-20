import { Picker } from './Controls'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { X, Trash2, FileSpreadsheet, Plus, ClipboardList } from 'lucide-react'
import {
  uid,
  duplicates,
  numberRoster,
  normalize,
  key,
  needsNames,
  clean,
  type Room,
  type Student,
} from './core'
import { detect, extract, type Sheet } from './detect'

export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      aria-label={title}
    >
      <div className="line">
        <h2>{title}</h2>
        <button aria-label="Đóng" className="icon" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  )
}
export function Nicknames({ r, save, close }: { r: Room; save: (r: Room) => void; close: () => void }) {
  const [students, set] = useState(r.students)
  const dup = duplicates(students)
  return (
    <Modal title="Có học sinh trùng họ tên" close={close}>
      <p>Nhập biệt danh khác nhau cho từng bạn trùng tên. Số thứ tự theo danh sách lớp.</p>
      {students.map(
        (s, i) =>
          dup.has(key(s.name)) && (
            <label className="line" key={s.id}>
              {s.serial ?? i + 1}. {s.name}
              <input
                style={{ width: '44%' }}
                placeholder="Biệt danh"
                maxLength={35}
                value={s.nickname || ''}
                onChange={(e) =>
                  set(students.map((t) => (s === t ? { ...s, nickname: e.target.value } : t)))
                }
              />
            </label>
          ),
      )}
      {needsNames(students) && <small>Điền đủ biệt danh và kiểm tra các tên còn trùng nhau.</small>}
      <button
        className="primary wide"
        disabled={needsNames(students)}
        onClick={() => save(normalize({ ...r, students }))}
      >
        Lưu và tiếp tục
      </button>
    </Modal>
  )
}

function Preview({
  sheets,
  accept,
  close,
}: {
  sheets: Sheet[]
  accept: (names: string[], replace: boolean) => void
  close: () => void
}) {
  const [idx, pick] = useState(0),
    rows = sheets[idx].rows
  const [range, change] = useState(() => detect(rows)),
    [edit, set] = useState<string | null>(null)
  const [replace, replaceAll] = useState(false)
  const raw = edit ?? extract(rows, range).join('\n')
  const names = raw.split('\n').map(clean).filter(Boolean)
  const width = Math.max(...rows.map((r) => r.length))
  function update(value: typeof range) {
    change(value)
    set(null)
  }
  return (
    <>
      <p>Trang tính</p>
      <Picker
        value={String(idx)}
        label="Trang tính"
        options={sheets.map((s, j) => ({ value: String(j), name: s.name }))}
        onPick={(v) => {
          pick(+v)
          update(detect(sheets[+v].rows))
        }}
      />
      <p>Chọn cột theo thứ tự ghép họ tên</p>
      <div className="columns">
        {Array.from({ length: width }, (_, i) => (
          <button
            key={i}
            className={range.cols.includes(i) ? 'selected' : ''}
            onClick={() =>
              update({
                ...range,
                cols: range.cols.includes(i) ? range.cols.filter((c) => c !== i) : [...range.cols, i],
              })
            }
          >
            {i < 26 ? String.fromCharCode(65 + i) : i + 1} ·{' '}
            {rows[range.start - 1]?.[i]?.slice(0, 20) || '—'}
          </button>
        ))}
      </div>
      <div className="line">
        {(['start', 'end'] as const).map((k, i) => (
          <label key={k}>
            {i ? 'Đến dòng' : 'Từ dòng'}
            <input
              type="number"
              min="1"
              max={rows.length}
              value={range[k] || ''}
              onChange={(e) => update({ ...range, [k]: +e.target.value })}
            />
          </label>
        ))}
      </div>
      <label>
        Xem và sửa · {names.length} học sinh
        <textarea rows={7} value={raw} onChange={(e) => set(e.target.value)} />
      </label>
      <Picker
        label="Cách nhập"
        value={String(+replace)}
        options={[
          { value: '0', name: 'Thêm vào danh sách' },
          { value: '1', name: 'Thay thế danh sách' },
        ]}
        onPick={(v) => replaceAll(v === '1')}
      />
      <div className="line">
        <button onClick={close}>Quay lại</button>
        <button
          className="primary"
          disabled={!names.length}
          onClick={() => {
            if (!replace || confirm('Thay thế toàn bộ danh sách và đặt lại lượt gọi?'))
              accept(names, replace)
          }}
        >
          Xác nhận danh sách
        </button>
      </div>
    </>
  )
}

export function Editor({
  initial,
  save,
  close,
}: {
  initial: Room
  save: (r: Room) => void
  close: () => void
}) {
  const [name, setName] = useState(initial.name)
  const [list, setList] = useState<Student[]>(() => numberRoster(initial.students))
  const [paste, setPaste] = useState(''),
    [sheets, load] = useState<Sheet[]>([]),
    [busy, wait] = useState(false)
  const dup = duplicates(list),
    file = useRef<HTMLInputElement>(null)
  const pasted = paste.split(/\r?\n/).map(clean).filter(Boolean)
  const parsed = () => pasted.map((name) => ({ id: uid(), name }))
  function update(s: Student, data: Partial<Student>) {
    setList(list.map((t) => (s === t ? { ...t, ...data } : t)))
  }
  function commit() {
    const r = normalize({ ...initial, name, students: [...list, ...parsed()] })
    if (!r.name) return
    save(r)
  }
  return (
    <Modal
      title={sheets.length ? 'Kiểm tra danh sách' : initial.name ? 'Chỉnh sửa lớp' : 'Tạo lớp mới'}
      close={close}
    >
      {sheets.length ? (
        <Preview
          sheets={sheets}
          close={() => load([])}
          accept={(names, replace) => {
            setList(
              numberRoster([...(replace ? [] : list), ...names.map((name) => ({ id: uid(), name }))]),
            )
            if (replace) setPaste('')
            load([])
          }}
        />
      ) : (
        <>
          <label>
            Tên lớp
            <input
              maxLength={80}
              value={name}
              placeholder="Ví dụ: 12A1"
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <div className="line">
            <strong>Danh sách học sinh</strong>
            <input
              ref={file}
              type="file"
              hidden
              accept=".xlsx,.xls"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                e.target.value = ''
                if (!f) return
                wait(true)
                try {
                  load(await (await import('./excel')).readExcel(f))
                } catch (err) {
                  alert((err as Error).message)
                } finally {
                  wait(false)
                }
              }}
            />
            <button disabled={busy} onClick={() => file.current?.click()}>
              <FileSpreadsheet />
              {busy ? 'Đang đọc…' : 'Nhập Excel'}
            </button>
          </div>
          <textarea
            aria-label="Danh sách học sinh"
            placeholder="Nhập hoặc dán họ tên, mỗi bạn một dòng"
            value={paste}
            rows={list.length ? 2 : 6}
            onPaste={(e) => {
              const data = e.clipboardData.getData('text')
              if (data.includes('\t')) {
                e.preventDefault()
                load([
                  {
                    name: 'Dữ liệu đã dán',
                    rows: data
                      .split(/\r?\n/)
                      .slice(0, 5000)
                      .map((s) => s.split('\t').slice(0, 256)),
                  },
                ])
              }
            }}
            onChange={(e) => setPaste(e.target.value)}
          />
          <div className="line">
            <small>{list.filter((s) => clean(s.name)).length + pasted.length} học sinh</small>
            <button
              onClick={() => {
                setList(
                  numberRoster([...list, ...(paste.trim() ? parsed() : [{ id: uid(), name: '' }])]),
                )
                setPaste('')
              }}
            >
              {paste.trim() ? <ClipboardList /> : <Plus />}
              {paste.trim() ? 'Đưa vào danh sách' : 'Thêm học sinh'}
            </button>
          </div>
          <div className="rows">
            {list.map((s, i) => (
              <div className="line" key={s.id}>
                <small>{s.serial}</small>
                <input
                  placeholder="Họ và tên"
                  aria-label={'Tên ' + s.serial}
                  value={s.name}
                  onChange={(e) => update(s, { name: e.target.value, nickname: undefined })}
                />
                {dup.has(key(s.name)) && !!key(s.name) && (
                  <input
                    placeholder="Biệt danh"
                    maxLength={35}
                    value={s.nickname || ''}
                    onChange={(e) => update(s, { nickname: e.target.value })}
                  />
                )}
                <button
                  className="icon danger"
                  aria-label={'Xóa ' + s.name}
                  onClick={() => setList(list.filter((t) => s !== t))}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </div>
          <small>Dữ liệu chỉ được lưu trên trình duyệt này.</small>
          <button className="primary wide" disabled={!name.trim() || busy} onClick={commit}>
            Lưu lớp
          </button>
        </>
      )}
    </Modal>
  )
}
