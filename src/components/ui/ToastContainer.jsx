import { CheckCircle2, Info, OctagonAlert, X } from 'lucide-react'

const iconByType = {
  success: CheckCircle2,
  warning: OctagonAlert,
  error: OctagonAlert,
  info: Info,
}

const classByType = {
  success:
    'border-emerald-500/40 bg-emerald-50 text-emerald-900 dark:border-emerald-400/40 dark:bg-emerald-500/15 dark:text-emerald-100',
  warning:
    'border-amber-500/45 bg-amber-50 text-amber-900 dark:border-amber-400/45 dark:bg-amber-500/15 dark:text-amber-100',
  error:
    'border-red-500/40 bg-red-50 text-red-900 dark:border-red-400/40 dark:bg-red-500/15 dark:text-red-100',
  info:
    'border-indigo-500/40 bg-indigo-50 text-indigo-900 dark:border-indigo-400/40 dark:bg-indigo-500/15 dark:text-indigo-100',
}

const ToastContainer = ({ toasts, onDismiss }) => (
  <div className="pointer-events-none fixed right-4 top-4 z-[90] flex w-[92vw] max-w-sm flex-col gap-2">
    {toasts.map((toast) => {
      const Icon = iconByType[toast.type] || Info
      const styleClass = classByType[toast.type] || classByType.info

      return (
        <article
          key={toast.id}
          className={`pointer-events-auto flex items-start gap-3 rounded-lg border px-3 py-2 backdrop-blur ${styleClass}`}
          role="status"
        >
          <Icon className="mt-0.5 h-4 w-4" />
          <p className="flex-1 text-sm">{toast.message}</p>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="rounded p-1 text-current/80 hover:bg-black/20"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </article>
      )
    })}
  </div>
)

export default ToastContainer
