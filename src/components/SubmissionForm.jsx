import { useState } from 'react'
import { Camera, Video, Send } from 'lucide-react'

// Renderē atbilstošu ievades formu pēc task.type un izsauc onSubmit.
export default function SubmissionForm({ task, submitting, onSubmit }) {
  const [text, setText] = useState('')
  const [number, setNumber] = useState('')
  const [file, setFile] = useState(null)

  const needsFile = ['photo', 'video', 'combined'].includes(task.type)
  const needsNumber = task.type === 'number'
  const needsText = task.type === 'text' || task.type === 'combined'

  const canSubmit =
    (needsNumber && number !== '') ||
    (task.type === 'text' && text.trim() !== '') ||
    (needsFile && file) ||
    (task.type === 'combined' && (file || text.trim() !== ''))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!canSubmit || submitting) return
    onSubmit({
      value_text: needsText && text.trim() !== '' ? text.trim() : null,
      value_number: needsNumber && number !== '' ? Number(number) : null,
      fileBlob: file || null,
      fileName: file?.name || null,
    })
  }

  const accept = task.type === 'video' ? 'video/*' : 'image/*'
  const FileIcon = task.type === 'video' ? Video : Camera

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {needsNumber && (
        <input
          type="number"
          inputMode="decimal"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="Ievadi skaitli"
          className="w-full rounded-xl bg-white/10 px-4 py-3 text-lg text-white placeholder-white/30 outline-none focus:ring-2 focus:ring-grass"
        />
      )}

      {needsText && (
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ievadi atbildi"
          className="w-full rounded-xl bg-white/10 px-4 py-3 text-lg text-white placeholder-white/30 outline-none focus:ring-2 focus:ring-grass"
        />
      )}

      {needsFile && (
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-white/20 bg-white/5 px-4 py-8 text-center text-white/60 transition hover:border-grass hover:text-white">
          <FileIcon size={32} />
          <span>{file ? file.name : task.type === 'video' ? 'Ierakstīt / izvēlēties video' : 'Uzņemt / izvēlēties foto'}</span>
          <input
            type="file"
            accept={accept}
            capture="environment"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </label>
      )}

      <button
        type="submit"
        disabled={!canSubmit || submitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-grass px-4 py-3 font-display text-lg font-bold text-night transition disabled:opacity-40 active:scale-[0.99]"
      >
        <Send size={20} />
        {submitting ? 'Sūta…' : 'Iesniegt'}
      </button>
    </form>
  )
}
