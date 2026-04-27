import { Sparkles } from 'lucide-react'

const AIBadge = ({ className = '', label = 'AI' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-md border border-indigo-400/40 bg-indigo-500/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-400 ${className}`}
  >
    <Sparkles className="h-3 w-3" />
    {label}
  </span>
)

export default AIBadge
