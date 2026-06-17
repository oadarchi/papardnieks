// IndexedDB palīgi offline atbalstam (caur idb).
import { openDB } from 'idb'

const DB_NAME = 'papaznieks'
const DB_VERSION = 1

const STORE_CACHE = 'cache' // spēles dati (tasks, team) pēc atslēgas
const STORE_PENDING = 'pending_submissions' // gaidošie iesniegumi

const dbPromise = openDB(DB_NAME, DB_VERSION, {
  upgrade(db) {
    if (!db.objectStoreNames.contains(STORE_CACHE)) {
      db.createObjectStore(STORE_CACHE)
    }
    if (!db.objectStoreNames.contains(STORE_PENDING)) {
      db.createObjectStore(STORE_PENDING, { keyPath: 'id' })
    }
  },
})

// ─── Ģenerisks key/value cache (spēles dati) ───
export async function cacheSet(key, value) {
  const db = await dbPromise
  await db.put(STORE_CACHE, value, key)
}

export async function cacheGet(key) {
  const db = await dbPromise
  return db.get(STORE_CACHE, key)
}

// ─── Gaidošie iesniegumi ───
// record: { id, team_id, task_id, value_text, value_number, fileBlob, fileName, taskType, createdAt }
export async function addPending(record) {
  const db = await dbPromise
  const id = record.id || `${record.team_id}_${record.task_id}`
  await db.put(STORE_PENDING, { ...record, id })
  return id
}

export async function getPending() {
  const db = await dbPromise
  return db.getAll(STORE_PENDING)
}

export async function removePending(id) {
  const db = await dbPromise
  await db.delete(STORE_PENDING, id)
}

export async function countPending() {
  const db = await dbPromise
  return db.count(STORE_PENDING)
}
