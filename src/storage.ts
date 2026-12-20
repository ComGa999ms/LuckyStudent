import { empty, type Data } from './core'
const connect = new Promise<IDBDatabase>((resolve, reject) => {
  const request = indexedDB.open('LuckyStudent', 1)
  request.onupgradeneeded = () => request.result.createObjectStore('workspace')
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
})
let version = 0
export async function load(): Promise<Data> {
  const db = await connect
  return new Promise((resolve, reject) => {
    const q = db.transaction('workspace').objectStore('workspace').get('current')
    q.onsuccess = () => {
      version = q.result?.version ?? 0
      resolve(q.result?.data ?? empty)
    }
    q.onerror = () => reject(q.error)
  })
}
// One snapshot keeps history and the class round atomic across tabs.
export async function store(data: Data) {
  const db = await connect
  return new Promise<void>((resolve, reject) => {
    const t = db.transaction('workspace', 'readwrite'),
      s = t.objectStore('workspace'),
      q = s.get('current')
    const next = version + 1
    q.onsuccess = () => {
      if ((q.result?.version ?? 0) !== version) {
        t.abort()
        return
      }
      s.put({ version: next, data }, 'current')
    }
    t.oncomplete = () => {
      version = next
      resolve()
    }
    t.onabort = () =>
      reject(Error('Không lưu được. Kiểm tra dung lượng hoặc tải lại nếu đã sửa ở tab khác.'))
  })
}
