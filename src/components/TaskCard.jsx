import { CheckCircle2, Square, Clock, ChevronRight } from 'lucide-react'

// status: 'done' | 'pending' | 'todo'
const STATUS = {
  done: { icon: CheckCircle2, cls: 'text-grass', label: 'Izpildīts' },
  pending: { icon: Clock, cls: 'text-fire', label: 'Gaida upload' },
  todo: { icon: Square, cls: 'text-white/40', label: 'Nav sākts' },
}

export default function TaskCard({ task, status = 'todo', earned = 0, color = '#22c55e', onClick }) {
  const s = STATUS[status]
  const Icon = s.icon
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ borderLeftColor: color }}
      className="flex w-full items-center gap-3 rounded-xl border-l-4 bg-white/5 p-4 text-left transition hover:bg-white/10 active:scale-[0.99]"
    >
      <Icon className={`shrink-0 ${s.cls}`} size={24} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-xs text-white/40">#{task.order_index}</span>
          <span className="truncate font-display font-semibold text-white">{task.title}</span>
        </div>
        <div className="mt-0.5 text-xs text-white/50">
          {status === 'done' ? `+${earned} punkti` : `${task.points} punkti · ${s.label}`}
        </div>
      </div>
      <ChevronRight className="shrink-0 text-white/30" size={20} />
    </button>
  )
}
