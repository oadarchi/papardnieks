// Iesniegumu sūtīšana uz Supabase + offline rindas sync.
import { supabase, STORAGE_BUCKET } from './supabase'
import { addPending, getPending, removePending } from './offline'

// Augšupielādē failu Supabase Storage un atgriež publisko URL.
async function uploadFile(teamId, taskId, blob, fileName) {
  const ext = (fileName?.split('.').pop() || 'bin').toLowerCase()
  const path = `${teamId}/${taskId}-${Date.now()}.${ext}`
  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, blob, { upsert: true, contentType: blob.type || undefined })
  if (error) throw error
  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path)
  return data.publicUrl
}

// Nosūta vienu iesniegumu tiešsaistē. Atgriež score_submission rezultātu.
async function sendSubmission({
  team_id,
  task_id,
  value_text = null,
  value_number = null,
  fileBlob = null,
  fileName = null,
}) {
  let file_url = null
  if (fileBlob) {
    file_url = await uploadFile(team_id, task_id, fileBlob, fileName)
  }
  const { data, error } = await supabase.rpc('score_submission', {
    p_team_id: team_id,
    p_task_id: task_id,
    p_value_text: value_text,
    p_value_number: value_number,
    p_file_url: file_url,
  })
  if (error) throw error
  return data
}

// Galvenā submit funkcija: mēģina tiešsaistē, citādi liek rindā.
// Atgriež { online: bool, result?: submission }.
export async function submit(record) {
  if (navigator.onLine) {
    try {
      const result = await sendSubmission(record)
      return { online: true, result }
    } catch (e) {
      console.warn('[sync] tiešsaistes submit neizdevās, liek rindā', e)
    }
  }
  await addPending(record)
  window.dispatchEvent(new CustomEvent('papaznieks:queued'))
  return { online: false }
}

// Iztukšo gaidošo iesniegumu rindu. Atgriež veiksmīgi nosūtīto skaitu.
export async function flushPending() {
  if (!navigator.onLine) return 0
  const pending = await getPending()
  let sent = 0
  for (const rec of pending) {
    try {
      await sendSubmission({ ...rec, fileBlob: rec.fileBlob })
      await removePending(rec.id)
      sent += 1
    } catch (e) {
      console.warn('[sync] flush kļūda, atstāj rindā', e)
    }
  }
  if (sent > 0) {
    window.dispatchEvent(new CustomEvent('papaznieks:synced', { detail: { sent } }))
  }
  return sent
}
