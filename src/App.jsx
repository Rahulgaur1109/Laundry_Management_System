import { useEffect, useMemo, useState } from 'react'
import Sidebar from './components/layout/Sidebar'
import Topbar from './components/layout/Topbar'
import ToastContainer from './components/ui/ToastContainer'
import { PageSkeleton } from './components/ui/Skeleton'
import Dashboard from './pages/Dashboard'
import NewOrder from './pages/NewOrder'
import OrderTracker from './pages/OrderTracker'
import Customers from './pages/Customers'
import Inventory from './pages/Inventory'
import Analytics from './pages/Analytics'
import AIAssistant from './pages/AIAssistant'
import Settings from './pages/Settings'
import { useAppContext } from './context/AppContext'

const pageMap = {
  dashboard: Dashboard,
  'new-order': NewOrder,
  'order-tracker': OrderTracker,
  customers: Customers,
  inventory: Inventory,
  analytics: Analytics,
  'ai-assistant': AIAssistant,
  settings: Settings,
}

function App() {
  const {
    activeTab,
    setActiveTab,
    settings,
    theme,
    toggleTheme,
    orders,
    isBooting,
    toasts,
    dismissToast,
  } = useAppContext()

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [nowTimestamp, setNowTimestamp] = useState(() => new Date().getTime())

  useEffect(() => {
    const timer = setInterval(() => {
      setNowTimestamp(new Date().getTime())
    }, 60_000)

    return () => clearInterval(timer)
  }, [])

  const ActivePage = pageMap[activeTab] || Dashboard

  const notificationCount = useMemo(
    () =>
      orders.filter(
        (order) => new Date(order.dueAt).getTime() < nowTimestamp && order.status !== 'Delivered',
      ).length,
    [nowTimestamp, orders],
  )

  return (
    <div className="relative min-h-screen bg-[var(--app-bg)] text-slate-900 transition-colors dark:text-slate-100">
      <div className="pointer-events-none fixed inset-0 -z-10 opacity-[0.06] [background-image:radial-gradient(circle_at_1px_1px,_#64748b_1px,_transparent_0)] [background-size:12px_12px]" />

      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        mobileOpen={mobileSidebarOpen}
        onToggle={() => setMobileSidebarOpen((current) => !current)}
      />

      <div className="md:pl-[270px]">
        <Topbar
          businessName={settings.businessProfile.name}
          notificationCount={notificationCount}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <main key={activeTab} className="animate-page-in p-4 md:p-6">
          {isBooting ? <PageSkeleton /> : <ActivePage />}
        </main>
      </div>

      {mobileSidebarOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
          aria-label="Close mobile navigation overlay"
        />
      ) : null}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}

export default App
