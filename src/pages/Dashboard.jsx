import { useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Clock3, Package, Shirt, UserPlus, Wallet } from 'lucide-react'
import Card from '../components/ui/Card'
import AIBlock from '../components/ui/AIBlock'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useAppContext } from '../context/AppContext'
import { useClaudeAI } from '../hooks/useClaudeAI'
import { formatCompactCurrency, formatCurrency, timeAgo } from '../utils/formatters'

const statusPalette = {
  Received: '#3b82f6',
  Sorting: '#f59e0b',
  Washing: '#14b8a6',
  Drying: '#6366f1',
  Ironing: '#f97316',
  'Quality Check': '#a855f7',
  Ready: '#22c55e',
  Delivered: '#10b981',
}

const Dashboard = () => {
  const {
    orders,
    customers,
    revenue,
    activities,
    metrics,
    isBooting,
    addToast,
    settings,
    services,
    inventory,
  } = useAppContext()

  const { callClaude } = useClaudeAI({
    settings,
    businessData: { orders, customers, revenue, services, inventory },
  })

  const [briefing, setBriefing] = useState('')
  const [loadingBriefing, setLoadingBriefing] = useState(false)

  const statusData = useMemo(() => {
    const grouped = orders.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1
      return acc
    }, {})

    return Object.entries(grouped).map(([name, value]) => ({ name, value }))
  }, [orders])

  useEffect(() => {
    let ignore = false

    const loadBriefing = async () => {
      setLoadingBriefing(true)
      setBriefing('')

      const response = await callClaude({
        featureKey: 'dashboardBriefing',
        maxTokens: 1024,
        stream: true,
        systemPrompt:
          'Provide exactly 3 concise bullets for daily operations briefing. Mention overdue risk, revenue trend, and customer action.',
        prompt: `Dashboard data snapshot: Today revenue Rs ${revenue.today}, active orders ${metrics.activeOrders}, waiting garments ${metrics.clothesWaiting}, customers ${customers.length}.`,
        onToken: (token) => {
          if (!ignore) setBriefing(token)
        },
      })

      if (!ignore) {
        setBriefing(response)
        setLoadingBriefing(false)
        addToast('AI daily briefing loaded', 'success')
      }
    }

    loadBriefing()

    return () => {
      ignore = true
    }
  }, [addToast, callClaude, customers.length, metrics.activeOrders, metrics.clothesWaiting, revenue.today])

  if (isBooting) return <PageSkeleton />

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="bg-gradient-to-br from-indigo-500/10 to-indigo-500/0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.15em] text-slate-500">Today's Revenue</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
                {formatCurrency(revenue.today)}
              </p>
            </div>
            <Wallet className="h-9 w-9 text-indigo-500" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-teal-500/10 to-teal-500/0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.15em] text-slate-500">Active Orders</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">{metrics.activeOrders}</p>
            </div>
            <Package className="h-9 w-9 text-teal-500" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500/10 to-amber-500/0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.15em] text-slate-500">Clothes Waiting</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">{metrics.clothesWaiting}</p>
            </div>
            <Shirt className="h-9 w-9 text-amber-500" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-fuchsia-500/10 to-fuchsia-500/0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.15em] text-slate-500">New Customers</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">{metrics.newCustomers}</p>
            </div>
            <UserPlus className="h-9 w-9 text-fuchsia-500" />
          </div>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Revenue Trend (Last 7 Days)</h3>
          <div className="mt-3 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenue.trend7Days}>
                <CartesianGrid strokeDasharray="3 3" stroke="#33415533" />
                <XAxis dataKey="day" />
                <YAxis tickFormatter={(value) => formatCompactCurrency(value)} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#6366f1"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#6366f1' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Live Order Status Mix</h3>
          <div className="mt-3 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={56} outerRadius={90} paddingAngle={2}>
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={statusPalette[entry.name] || '#64748b'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {statusData.map((entry) => (
              <span key={entry.name} className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: statusPalette[entry.name] || '#64748b' }}
                />
                {entry.name} ({entry.value})
              </span>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <AIBlock title="Daily Business Briefing" loading={loadingBriefing} className="xl:col-span-2">
          <div className="whitespace-pre-wrap">{briefing}</div>
        </AIBlock>

        <Card>
          <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">Recent Activity</h3>
          <ul className="space-y-3">
            {activities.slice(0, 5).map((activity) => (
              <li key={activity.id} className="rounded-lg border border-slate-200/70 px-3 py-2 dark:border-slate-700">
                <p className="text-sm text-slate-700 dark:text-slate-200">{activity.text}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <Clock3 className="h-3 w-3" />
                  {timeAgo(activity.timestamp)}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <Card>
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Top 5 Services by Revenue</h3>
        <div className="mt-3 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenue.serviceMix} layout="vertical" margin={{ left: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#33415533" />
              <XAxis type="number" tickFormatter={(value) => formatCompactCurrency(value)} />
              <YAxis type="category" dataKey="service" width={140} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Bar dataKey="revenue" fill="#14b8a6" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}

export default Dashboard
