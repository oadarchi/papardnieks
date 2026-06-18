import { CheckCircle2, Square, Clock, ChevronRight } from 'lucide-react'

// status: 'done' | 'pending' | 'todo'
const STATUS = {
  done: { icon: CheckCircle2, cls: 'text-leaf2', label: 'Izpildīts' },
  pending: { icon: Clock, cls: 'text-fire', label: 'Gaida upload' },
  todo: { icon: Square, cls: 'text-mist', label: 'Nav sākts' },
}

export default function TaskCard({ task, status = 'todo', earned = 0, color = '#2a5a30', onClick }) {
  const s = STATUS[status]
  const Icon = s.icon
  const solved = status === 'done'
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ borderLeftColor: color }}
      className={`flex w-full items-center gap-3 rounded-md border border-l-4 border-[var(--border)] bg-parchment2 p-4 text-left shadow-parch transition hover:-translate-y-0.5 hover:shadow-parch-lg active:scale-[0.99] ${
        solved ? 'opacity-70' : ''
      }`}
    >
      <Icon className={`shrink-0 ${s.cls}`} size={24} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-lg font-medium leading-none text-fire">
            {task.order_index}
          </span>
          <span className="truncate font-display text-sm font-medium text-ink">{task.title}</span>
        </div>
        <div className="mt-0.5 font-fell text-xs italic text-mist">
          {solved ? `+${earned} punkti` : `${task.points} punkti · ${s.label}`}
        </div>
      </div>
      <ChevronRight className="shrink-0 text-gold/50" size={20} />
    </button>
  )
}
