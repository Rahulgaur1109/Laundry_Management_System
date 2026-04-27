import { Bell, ChevronDown, Moon, Sun } from 'lucide-react'
import { useMemo, useState } from 'react'

const Topbar = ({ businessName, notificationCount, theme, onToggleTheme }) => {
  const [openProfileMenu, setOpenProfileMenu] = useState(false)

  const todayLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('en-IN', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date()),
    [],
  )

  return (
    <header className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 bg-white/80 px-4 py-3 backdrop-blur dark:border-slate-700/80 dark:bg-slate-950/80 md:px-6">
      <div className="pl-12 md:pl-0">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{businessName}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{todayLabel}</p>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          className="relative rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {notificationCount > 0 ? (
            <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
              {notificationCount}
            </span>
          ) : null}
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <div className="relative">
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            onClick={() => setOpenProfileMenu((current) => !current)}
            aria-label="User menu"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-teal-500 text-xs font-semibold text-white">
              RG
            </span>
            <ChevronDown className="h-4 w-4" />
          </button>

          {openProfileMenu ? (
            <div className="absolute right-0 top-11 w-44 rounded-lg border border-slate-200 bg-white p-2 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900">
              <button
                type="button"
                className="w-full rounded-md px-2 py-1.5 text-left text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Profile
              </button>
              <button
                type="button"
                className="w-full rounded-md px-2 py-1.5 text-left text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Help Center
              </button>
              <button
                type="button"
                className="w-full rounded-md px-2 py-1.5 text-left text-red-500 hover:bg-red-500/10"
              >
                Sign Out
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}

export default Topbar
