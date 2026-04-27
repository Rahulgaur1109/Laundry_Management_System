import {
  BarChart3,
  Bot,
  Boxes,
  KanbanSquare,
  LayoutDashboard,
  Menu,
  Settings2,
  ShoppingCart,
  Users,
  X,
} from 'lucide-react'
import { appTabs } from '../../data/mockData'
import AIBadge from '../ui/AIBadge'

const icons = {
  LayoutDashboard,
  ShoppingCart,
  KanbanSquare,
  Users,
  Boxes,
  BarChart3,
  Bot,
  Settings2,
}

const Sidebar = ({ activeTab, onTabChange, mobileOpen, onToggle }) => (
  <>
    <button
      type="button"
      onClick={onToggle}
      className="fixed left-4 top-4 z-[60] rounded-lg border border-slate-200 bg-white p-2 text-slate-700 shadow dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 md:hidden"
      aria-label="Open navigation"
    >
      <Menu className="h-5 w-5" />
    </button>

    <aside
      className={`fixed inset-y-0 left-0 z-50 w-[270px] border-r border-slate-200/80 bg-white/95 p-4 backdrop-blur transition-transform dark:border-slate-700 dark:bg-slate-950/90 md:translate-x-0 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <header className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-indigo-500">LaundryOS</p>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Command Center</h1>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </header>

      <nav className="space-y-2">
        {appTabs.map((tab) => {
          const Icon = icons[tab.icon]
          const isActive = activeTab === tab.id

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                onTabChange(tab.id)
                if (window.innerWidth < 768) onToggle()
              }}
              className={`group flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition ${
                isActive
                  ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4" />
                <span className="text-sm font-medium">{tab.label}</span>
              </span>
              {tab.id.includes('ai') ? <AIBadge className="border-white/30 bg-white/20 text-white" /> : null}
            </button>
          )
        })}
      </nav>

      <div className="mt-8 rounded-xl border border-indigo-300/20 bg-indigo-500/10 p-3 dark:border-indigo-300/10">
        <AIBadge />
        <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">
          12+ AI workflows are active across operations, CRM, analytics, and queue management.
        </p>
      </div>
    </aside>
  </>
)

export default Sidebar
