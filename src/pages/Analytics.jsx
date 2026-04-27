import { useEffect, useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Lightbulb, MessageCircleQuestion, Sparkles } from 'lucide-react'
import Card from '../components/ui/Card'
import AIBlock from '../components/ui/AIBlock'
import { useAppContext } from '../context/AppContext'
import { useClaudeAI } from '../hooks/useClaudeAI'
import { formatCurrency } from '../utils/formatters'

const heatmapColor = (value) => {
  if (value > 45) return 'bg-indigo-600'
  if (value > 32) return 'bg-indigo-500'
  if (value > 20) return 'bg-indigo-400'
  if (value > 12) return 'bg-indigo-300'
  return 'bg-indigo-100 dark:bg-indigo-800/40'
}

const Analytics = () => {
  const { analytics, settings, orders, customers, inventory, revenue, services, addToast } = useAppContext()

  const { callClaude } = useClaudeAI({
    settings,
    businessData: { analytics, orders, customers, inventory, revenue, services },
  })

  const [rangePreset, setRangePreset] = useState('This Week')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')

  const [nlQuery, setNlQuery] = useState('')
  const [nlResponse, setNlResponse] = useState('')
  const [loadingNL, setLoadingNL] = useState(false)

  const [weeklyReport, setWeeklyReport] = useState('')
  const [loadingReport, setLoadingReport] = useState(false)

  const [anomalyAlerts, setAnomalyAlerts] = useState('')
  const [loadingAlerts, setLoadingAlerts] = useState(false)

  const activeDateLabel = useMemo(() => {
    if (rangePreset !== 'Custom') return rangePreset
    if (customStart && customEnd) return `${customStart} to ${customEnd}`
    return 'Custom Range'
  }, [customEnd, customStart, rangePreset])

  useEffect(() => {
    let ignore = false

    const loadAlerts = async () => {
      setLoadingAlerts(true)
      setAnomalyAlerts('')

      const response = await callClaude({
        featureKey: 'anomalyAlerts',
        maxTokens: 1024,
        stream: true,
        systemPrompt: 'Provide 2-3 anomalies with likely reasons and operational implications.',
        prompt: `Analytics snapshot: revenue timeline ${JSON.stringify(analytics.revenueOverTime)}, orders by service ${JSON.stringify(
          analytics.ordersByService,
        )}`,
        onToken: (token) => {
          if (!ignore) setAnomalyAlerts(token)
        },
      })

      if (!ignore) {
        setAnomalyAlerts(response)
        setLoadingAlerts(false)
      }
    }

    loadAlerts()

    return () => {
      ignore = true
    }
  }, [analytics.ordersByService, analytics.revenueOverTime, callClaude])

  const askAnalytics = async () => {
    if (!nlQuery.trim()) {
      addToast('Ask a question about your data first', 'warning')
      return
    }

    setLoadingNL(true)
    setNlResponse('')

    const response = await callClaude({
      featureKey: 'naturalLanguageAnalytics',
      maxTokens: 1024,
      stream: true,
      systemPrompt: 'Answer with exact numbers, concise context, and one actionable interpretation.',
      prompt: `Question: ${nlQuery}. Data context: ${JSON.stringify(analytics)}`,
      onToken: setNlResponse,
    })

    setNlResponse(response)
    setLoadingNL(false)
  }

  const generateReport = async () => {
    setLoadingReport(true)
    setWeeklyReport('')

    const response = await callClaude({
      featureKey: 'weeklyReport',
      maxTokens: 2048,
      stream: true,
      systemPrompt:
        'Return markdown with sections: Performance Overview, Wins, Areas to Improve, Recommendations for Next Week.',
      prompt: `Weekly data for report: ${JSON.stringify(analytics)} and revenue summary ${JSON.stringify(revenue)}.`,
      onToken: setWeeklyReport,
    })

    setWeeklyReport(response)
    setLoadingReport(false)
    addToast('Weekly report generated', 'success')
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-[0.14em] text-slate-500">Date Range</label>
            <select
              value={rangePreset}
              onChange={(event) => setRangePreset(event.target.value)}
              className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            >
              <option>Today</option>
              <option>This Week</option>
              <option>This Month</option>
              <option>Custom</option>
            </select>
          </div>

          {rangePreset === 'Custom' ? (
            <>
              <input
                type="date"
                value={customStart}
                onChange={(event) => setCustomStart(event.target.value)}
                className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
              <input
                type="date"
                value={customEnd}
                onChange={(event) => setCustomEnd(event.target.value)}
                className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
            </>
          ) : null}

          <p className="ml-auto rounded-lg bg-indigo-500/10 px-3 py-2 text-sm text-indigo-500">Viewing: {activeDateLabel}</p>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">Revenue Over Time</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.revenueOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#33415533" />
                <XAxis dataKey="label" />
                <YAxis tickFormatter={(value) => formatCurrency(value)} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">Orders by Service Type</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.ordersByService}>
                <CartesianGrid strokeDasharray="3 3" stroke="#33415533" />
                <XAxis dataKey="service" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="orders" fill="#14b8a6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">Peak Hours Heatmap (7 days x 24 hours)</h3>
        <div className="overflow-auto">
          <div className="min-w-[900px] space-y-1">
            {analytics.peakHours.map((row) => (
              <div key={row.day} className="flex items-center gap-1">
                <div className="w-12 text-xs font-semibold text-slate-500">{row.day}</div>
                <div className="grid flex-1 grid-cols-24 gap-1">
                  {row.values.map((value, index) => (
                    <div
                      key={`${row.day}-${index}`}
                      className={`h-5 rounded-sm ${heatmapColor(value)}`}
                      title={`${row.day} ${index}:00 -> ${value} orders`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">Customer Acquisition vs Retention</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.acquisitionRetention}>
                <CartesianGrid strokeDasharray="3 3" stroke="#33415533" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="acquisition" stackId="1" stroke="#6366f1" fill="#6366f199" />
                <Area type="monotone" dataKey="retention" stackId="1" stroke="#14b8a6" fill="#14b8a699" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">Average Order Value Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.avgOrderValueTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#33415533" />
                <XAxis dataKey="period" />
                <YAxis tickFormatter={(value) => formatCurrency(value)} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Line type="monotone" dataKey="aov" stroke="#f97316" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <AIBlock title="Natural Language Analytics" loading={loadingNL}>
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <input
              value={nlQuery}
              onChange={(event) => setNlQuery(event.target.value)}
              placeholder="Ask anything about your data"
              className="min-w-[260px] flex-1 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            />
            <button
              type="button"
              onClick={askAnalytics}
              className="inline-flex items-center gap-2 rounded-lg border border-indigo-300 bg-indigo-500/10 px-3 py-2 text-sm font-medium text-indigo-500"
            >
              <MessageCircleQuestion className="h-4 w-4" />
              Ask Claude
            </button>
          </div>
          <p className="whitespace-pre-wrap">{nlResponse || 'Example: Which service made the most revenue last week?'}</p>
        </div>
      </AIBlock>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <AIBlock title="AI Weekly Report" loading={loadingReport}>
          <button
            type="button"
            onClick={generateReport}
            className="mb-2 inline-flex items-center gap-2 rounded-lg border border-indigo-300 bg-indigo-500/10 px-3 py-2 text-sm font-medium text-indigo-500"
          >
            <Sparkles className="h-4 w-4" />
            Generate Weekly Report
          </button>
          {weeklyReport ? (
            <article className="prose prose-sm max-w-none dark:prose-invert">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{weeklyReport}</ReactMarkdown>
            </article>
          ) : (
            <p>Generate a markdown business report with wins and next-week recommendations.</p>
          )}
        </AIBlock>

        <AIBlock title="Smart Anomaly Alerts" loading={loadingAlerts}>
          <p className="mb-2 inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-indigo-500">
            <Lightbulb className="h-3.5 w-3.5" />
            Auto Insight Feed
          </p>
          <p className="whitespace-pre-wrap">{anomalyAlerts || 'Anomaly scan in progress...'}</p>
        </AIBlock>
      </div>
    </div>
  )
}

export default Analytics
