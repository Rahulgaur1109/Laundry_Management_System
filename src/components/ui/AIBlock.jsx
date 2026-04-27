import { Loader2 } from 'lucide-react'
import AIBadge from './AIBadge'

const AIBlock = ({ title, loading, children, className = '' }) => (
  <div
    className={`rounded-xl border border-indigo-400/25 bg-white/80 p-4 shadow-sm dark:bg-slate-900/60 ${className}`}
    style={{ borderLeftWidth: '3px' }}
  >
    <div className="mb-2 flex items-center justify-between gap-2">
      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h4>
      <AIBadge />
    </div>

    {loading ? (
      <div className="flex items-center gap-2 text-sm text-indigo-500">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="animate-pulse">Claude is thinking...</span>
      </div>
    ) : (
      <div className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">{children}</div>
    )}
  </div>
)

export default AIBlock
