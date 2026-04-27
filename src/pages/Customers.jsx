import { useEffect, useMemo, useState } from 'react'
import { BadgePercent, CalendarDays, UserRoundSearch } from 'lucide-react'
import Card from '../components/ui/Card'
import AIBlock from '../components/ui/AIBlock'
import { useAppContext } from '../context/AppContext'
import { useClaudeAI } from '../hooks/useClaudeAI'
import { formatCurrency, formatDate } from '../utils/formatters'

const tierClass = {
  Bronze: 'bg-amber-500/10 text-amber-500',
  Silver: 'bg-slate-400/20 text-slate-500',
  Gold: 'bg-yellow-500/15 text-yellow-500',
}

const riskClass = {
  Low: 'bg-emerald-500/15 text-emerald-500',
  Medium: 'bg-amber-500/15 text-amber-500',
  High: 'bg-red-500/15 text-red-500',
}

const monthStrengthClass = (value) => {
  if (value > 3000) return 'bg-indigo-500/90 text-white'
  if (value > 1500) return 'bg-indigo-500/60 text-white'
  if (value > 700) return 'bg-indigo-500/30 text-indigo-900 dark:text-indigo-100'
  return 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-200'
}

const Customers = () => {
  const { customers, orders, settings, inventory, services, revenue, addToast, isBooting } = useAppContext()

  const { callClaude } = useClaudeAI({
    settings,
    businessData: { customers, orders, inventory, services, revenue },
  })

  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '')
  const [summary, setSummary] = useState('')
  const [loadingSummary, setLoadingSummary] = useState(false)
  const [churnResponse, setChurnResponse] = useState('')
  const [loadingChurn, setLoadingChurn] = useState(false)
  const [offerResponse, setOfferResponse] = useState('')
  const [loadingOffer, setLoadingOffer] = useState(false)

  const selectedCustomer = customers.find((customer) => customer.id === selectedCustomerId)

  const customerOrders = useMemo(
    () =>
      orders
        .filter((order) => order.customerId === selectedCustomerId)
        .sort((left, right) => new Date(right.receivedAt) - new Date(left.receivedAt)),
    [orders, selectedCustomerId],
  )

  const riskBadge = useMemo(() => {
    if (!selectedCustomer) return 'Low'
    const daysSinceVisit = Math.floor(
      (new Date().getTime() - new Date(selectedCustomer.lastVisit).getTime()) / (1000 * 60 * 60 * 24),
    )

    if (daysSinceVisit > 60) return 'High'
    if (daysSinceVisit > 30) return 'Medium'
    return 'Low'
  }, [selectedCustomer])

  useEffect(() => {
    if (!selectedCustomer) return

    let ignore = false

    const loadSummary = async () => {
      setLoadingSummary(true)
      setSummary('')
      setOfferResponse('')
      setChurnResponse('')

      const response = await callClaude({
        featureKey: 'customerSummary',
        maxTokens: 1024,
        stream: true,
        systemPrompt:
          'Generate one compact profile paragraph with spending behavior, visit frequency, service preferences, and upsell potential.',
        prompt: `Customer ${selectedCustomer.name} (${selectedCustomer.loyaltyTier}) total spend ${selectedCustomer.totalSpend}. Last visit ${selectedCustomer.lastVisit}. Orders: ${customerOrders
          .map((order) => `${order.id} ${order.status} ${order.amount}`)
          .join('; ')}`,
        onToken: (token) => {
          if (!ignore) setSummary(token)
        },
      })

      if (!ignore) {
        setSummary(response)
        setLoadingSummary(false)
      }
    }

    loadSummary()

    return () => {
      ignore = true
    }
  }, [callClaude, customerOrders, selectedCustomer])

  const runChurnPredictor = async () => {
    if (!selectedCustomer) return

    setLoadingChurn(true)
    setChurnResponse('')

    const response = await callClaude({
      featureKey: 'churnPredictor',
      maxTokens: 1024,
      stream: true,
      systemPrompt: 'Classify churn risk as Low, Medium, or High and explain with concrete behavior signals.',
      prompt: `Customer ${selectedCustomer.name}, last visit ${selectedCustomer.lastVisit}, complaints ${selectedCustomer.complaints.join(
        ', ',
      ) || 'none'}, average interval ${selectedCustomer.averageVisitIntervalDays} days.`,
      onToken: setChurnResponse,
    })

    setChurnResponse(response)
    setLoadingChurn(false)
    addToast('Churn predictor updated', 'info')
  }

  const generateOffer = async () => {
    if (!selectedCustomer) return

    setLoadingOffer(true)
    setOfferResponse('')

    const response = await callClaude({
      featureKey: 'personalizedOffer',
      maxTokens: 1024,
      stream: true,
      systemPrompt: 'Write a personalized WhatsApp-ready offer with discount, urgency, and CTA.',
      prompt: `Customer ${selectedCustomer.name}, tier ${selectedCustomer.loyaltyTier}, total spend ${selectedCustomer.totalSpend}, preferences ${selectedCustomer.preferences.join(
        ', ',
      )}.`,
      onToken: setOfferResponse,
    })

    setOfferResponse(response)
    setLoadingOffer(false)
    addToast('Personalized offer generated', 'success')
  }

  if (isBooting) {
    return <div className="h-72 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-700" />
  }

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <Card className="xl:col-span-7">
        <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">Customer CRM</h3>
        <div className="overflow-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.14em] text-slate-500">
              <tr>
                <th className="px-2 py-2">Name</th>
                <th className="px-2 py-2">Phone</th>
                <th className="px-2 py-2">Email</th>
                <th className="px-2 py-2">Tier</th>
                <th className="px-2 py-2">Total Spend</th>
                <th className="px-2 py-2">Last Visit</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr
                  key={customer.id}
                  onClick={() => setSelectedCustomerId(customer.id)}
                  className={`cursor-pointer border-t border-slate-200 dark:border-slate-700 ${
                    selectedCustomerId === customer.id ? 'bg-indigo-500/10' : ''
                  }`}
                >
                  <td className="px-2 py-2 font-medium text-slate-900 dark:text-slate-100">{customer.name}</td>
                  <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{customer.phone}</td>
                  <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{customer.email}</td>
                  <td className="px-2 py-2">
                    <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${tierClass[customer.loyaltyTier]}`}>
                      {customer.loyaltyTier}
                    </span>
                  </td>
                  <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{formatCurrency(customer.totalSpend)}</td>
                  <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{formatDate(customer.lastVisit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="xl:col-span-5">
        {selectedCustomer ? (
          <div className="space-y-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{selectedCustomer.name}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{selectedCustomer.notes}</p>
            </div>

            <AIBlock title="AI Customer Summary" loading={loadingSummary}>
              <p>{summary || 'Generating customer profile...'}</p>
            </AIBlock>

            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
              <div className="mb-2 flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Churn Risk</h4>
                <button
                  type="button"
                  onClick={runChurnPredictor}
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${riskClass[riskBadge]}`}
                >
                  {riskBadge}
                </button>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">{loadingChurn ? 'Analyzing churn...' : churnResponse}</p>
            </div>

            <AIBlock title="Personalized Offer Generator" loading={loadingOffer}>
              <button
                type="button"
                onClick={generateOffer}
                className="mb-2 inline-flex items-center gap-2 rounded-lg border border-indigo-300 bg-indigo-500/10 px-3 py-2 text-sm font-medium text-indigo-500"
              >
                <BadgePercent className="h-4 w-4" />
                Generate Offer
              </button>
              <p className="whitespace-pre-wrap">{offerResponse || 'Generate a tailored WhatsApp message for this customer.'}</p>
            </AIBlock>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Select a customer to view details.</p>
        )}
      </Card>

      <Card className="xl:col-span-6">
        <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">Order History Timeline</h3>
        <ul className="space-y-2">
          {customerOrders.length ? (
            customerOrders.map((order) => (
              <li key={order.id} className="rounded-lg border border-slate-200 p-2 text-sm dark:border-slate-700">
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  {order.id} · {order.status}
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  {order.services.map((service) => `${service.name} x${service.quantity}`).join(', ')} · {formatCurrency(order.amount)}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                  <CalendarDays className="h-3 w-3" />
                  {formatDate(order.receivedAt)}
                </p>
              </li>
            ))
          ) : (
            <li className="rounded-lg border border-dashed border-slate-300 p-3 text-sm text-slate-500 dark:border-slate-700">
              No orders yet for this customer.
            </li>
          )}
        </ul>
      </Card>

      <Card className="xl:col-span-6">
        <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">Spend Heatmap by Month</h3>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {selectedCustomer
            ? Object.entries(selectedCustomer.monthlySpend).map(([month, amount]) => (
                <div key={month} className={`rounded-lg p-2 text-center text-xs font-semibold ${monthStrengthClass(amount)}`}>
                  <p>{month}</p>
                  <p className="mt-1">{formatCurrency(amount)}</p>
                </div>
              ))
            : null}
        </div>

        <div className="mt-4 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
          <h4 className="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-100">Inferred Preferences</h4>
          {selectedCustomer?.preferences?.length ? (
            <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
              {selectedCustomer.preferences.map((preference) => (
                <li key={preference} className="flex items-center gap-2">
                  <UserRoundSearch className="h-3.5 w-3.5 text-indigo-500" />
                  {preference}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No preference data available.</p>
          )}
        </div>
      </Card>
    </div>
  )
}

export default Customers
