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
          className="w-full rounded border border-[var(--border)] bg-parchment2 px-4 py-3 font-body text-lg text-ink placeholder-mist outline-none focus:border-fire focus:ring-1 focus:ring-fire"
        />
      )}

      {needsText && (
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ievadi atbildi"
          className="w-full rounded border border-[var(--border)] bg-parchment2 px-4 py-3 font-body text-lg text-ink placeholder-mist outline-none focus:border-fire focus:ring-1 focus:ring-fire"
        />
      )}

      {needsFile && (
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded border-2 border-dashed border-[var(--border)] bg-parchment2 px-4 py-8 text-center font-fell italic text-mist transition hover:border-fire hover:text-fire">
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
        className="flex w-full items-center justify-center gap-2 rounded bg-fire px-4 py-3 font-display text-sm font-medium uppercase tracking-widest text-parchment transition hover:bg-[#d4601e] disabled:opacity-40 active:scale-[0.99]"
      >
        <Send size={18} />
        {submitting ? 'Sūta…' : 'Iesniegt'}
      </button>
    </form>
  )
}
