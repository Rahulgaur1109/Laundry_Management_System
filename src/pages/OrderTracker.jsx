import { useMemo, useState } from 'react'
import { AlertTriangle, ArrowUpDown, MessageSquareText, Timer } from 'lucide-react'
import Card from '../components/ui/Card'
import AIBlock from '../components/ui/AIBlock'
import Modal from '../components/ui/Modal'
import { useAppContext } from '../context/AppContext'
import { useClaudeAI } from '../hooks/useClaudeAI'
import { kanbanStatuses } from '../data/mockData'
import { formatDateTime, getOrderUrgency, timeAgo } from '../utils/formatters'

const urgencyStyle = {
  'on-time': 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  'at-risk': 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  overdue: 'bg-red-500/10 text-red-500 border-red-500/20',
}

const loyaltyWeight = {
  Bronze: 1,
  Silver: 2,
  Gold: 3,
}

const OrderTracker = () => {
  const {
    orders,
    customers,
    updateOrderStatus,
    reorderOrders,
    addToast,
    settings,
    inventory,
    services,
    revenue,
  } = useAppContext()

  const { callClaude } = useClaudeAI({
    settings,
    businessData: { orders, customers, inventory, services, revenue },
  })

  const [draggingOrderId, setDraggingOrderId] = useState('')
  const [delayPrediction, setDelayPrediction] = useState('')
  const [loadingDelay, setLoadingDelay] = useState(false)
  const [queueInsight, setQueueInsight] = useState('')
  const [loadingQueueAI, setLoadingQueueAI] = useState(false)
  const [messageDraft, setMessageDraft] = useState('')
  const [loadingMessage, setLoadingMessage] = useState(false)
  const [messageModalOpen, setMessageModalOpen] = useState(false)

  const ordersByStatus = useMemo(
    () =>
      kanbanStatuses.reduce((acc, status) => {
        acc[status] = orders.filter((order) => order.status === status)
        return acc
      }, {}),
    [orders],
  )

  const runDelayPredictor = async () => {
    setLoadingDelay(true)
    setDelayPrediction('')

    const activeSummary = orders
      .filter((order) => order.status !== 'Delivered')
      .map((order) => `${order.id}: ${order.status}, due ${order.dueAt}`)
      .join('; ')

    const response = await callClaude({
      featureKey: 'delayPredictor',
      maxTokens: 1024,
      stream: true,
      systemPrompt:
        'Predict orders at deadline risk based on queue stage, time remaining, and workload. Return concise operations actions.',
      prompt: `Current queue: ${activeSummary}`,
      onToken: setDelayPrediction,
    })

    setDelayPrediction(response)
    setLoadingDelay(false)
    addToast('AI delay predictor updated', 'info')
  }

  const runQueuePrioritization = async () => {
    setLoadingQueueAI(true)
    setQueueInsight('')

    const customerTier = customers.reduce((acc, customer) => {
      acc[customer.id] = customer.loyaltyTier
      return acc
    }, {})

    const reprioritized = [...orders].sort((left, right) => {
      const leftScore =
        (new Date(left.dueAt).getTime() - Date.now()) / (1000 * 60) -
        left.amount / 25 -
        loyaltyWeight[customerTier[left.customerId] || 'Bronze'] * 60
      const rightScore =
        (new Date(right.dueAt).getTime() - Date.now()) / (1000 * 60) -
        right.amount / 25 -
        loyaltyWeight[customerTier[right.customerId] || 'Bronze'] * 60
      return leftScore - rightScore
    })

    reorderOrders(reprioritized)

    const response = await callClaude({
      featureKey: 'queuePrioritization',
      maxTokens: 1024,
      stream: true,
      systemPrompt: 'Explain the reprioritized queue using deadline, value, and loyalty tier context.',
      prompt: `Queue order after reprioritization: ${reprioritized.map((order) => order.id).join(', ')}`,
      onToken: setQueueInsight,
    })

    setQueueInsight(response)
    setLoadingQueueAI(false)
    addToast('Queue reprioritized with AI guidance', 'success')
  }

  const createStatusMessage = async (order) => {
    setLoadingMessage(true)
    setMessageDraft('')
    setMessageModalOpen(true)

    const response = await callClaude({
      featureKey: 'autoStatusMessages',
      maxTokens: 1024,
      stream: true,
      systemPrompt: 'Write a concise customer-friendly SMS with status and ETA. Sign as LaundryOS.',
      prompt: `Customer ${order.customerName}, order ${order.id}, stage ${order.status}, due ${formatDateTime(order.dueAt)}.`,
      onToken: setMessageDraft,
    })

    setMessageDraft(response)
    setLoadingMessage(false)
  }

  const handleDrop = (status) => {
    if (!draggingOrderId) return
    updateOrderStatus(draggingOrderId, status)
    setDraggingOrderId('')
    addToast(`Order moved to ${status}`, 'success')
  }

  return (
    <div className="space-y-4">
      <AIBlock title="AI Delay Predictor" loading={loadingDelay}>
        <div className="space-y-2">
          <button
            type="button"
            onClick={runDelayPredictor}
            className="inline-flex items-center gap-2 rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-sm font-medium text-amber-500"
          >
            <AlertTriangle className="h-4 w-4" />
            Analyze Deadline Risk
          </button>
          <p className="whitespace-pre-wrap">{delayPrediction || 'Click to identify orders likely to miss today\'s promised timeline.'}</p>
        </div>
      </AIBlock>

      <div className="overflow-x-auto pb-2">
        <div className="grid min-w-[1180px] grid-cols-8 gap-3">
          {kanbanStatuses.map((status) => (
            <Card
              key={status}
              className="min-h-[420px]"
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => handleDrop(status)}
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{status}</h3>
                <span className="rounded-md bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                  {ordersByStatus[status].length}
                </span>
              </div>

              <div className="space-y-2">
                {ordersByStatus[status].map((order) => {
                  const urgency = getOrderUrgency(order.dueAt)

                  return (
                    <article
                      key={order.id}
                      draggable
                      onDragStart={() => setDraggingOrderId(order.id)}
                      className="rounded-lg border border-slate-200 bg-white p-2 text-xs shadow-sm dark:border-slate-700 dark:bg-slate-950"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{order.id}</p>
                        <span className={`rounded-full border px-2 py-0.5 font-medium ${urgencyStyle[urgency]}`}>
                          {urgency}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-700 dark:text-slate-200">{order.customerName}</p>
                      <p className="mt-1 text-slate-500 dark:text-slate-400">
                        {order.services.map((service) => `${service.name} x${service.quantity}`).join(', ')}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-slate-500 dark:text-slate-400">
                        <Timer className="h-3 w-3" />
                        {timeAgo(order.receivedAt)} · Due {formatDateTime(order.dueAt)}
                      </p>

                      <button
                        type="button"
                        onClick={() => createStatusMessage(order)}
                        className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-md border border-indigo-300 bg-indigo-500/10 px-2 py-1 text-[11px] font-medium text-indigo-500"
                      >
                        <MessageSquareText className="h-3.5 w-3.5" />
                        Generate Status SMS
                      </button>
                    </article>
                  )
                })}
              </div>
            </Card>
          ))}
        </div>
      </div>

      <AIBlock title="Priority AI" loading={loadingQueueAI}>
        <div className="space-y-2">
          <button
            type="button"
            onClick={runQueuePrioritization}
            className="inline-flex items-center gap-2 rounded-lg border border-indigo-300 bg-indigo-500/10 px-3 py-2 text-sm font-medium text-indigo-500"
          >
            <ArrowUpDown className="h-4 w-4" />
            Re-prioritize Queue
          </button>
          <p className="whitespace-pre-wrap">{queueInsight || 'Reorder queue using deadline, order value, and loyalty tier.'}</p>
        </div>
      </AIBlock>

      <Modal
        open={messageModalOpen}
        onClose={() => setMessageModalOpen(false)}
        title="Auto-Status Message Preview"
      >
        <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
          {loadingMessage ? 'Generating message...' : messageDraft}
        </p>
        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setMessageModalOpen(false)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              addToast('SMS queued for delivery (mock)', 'success')
              setMessageModalOpen(false)
            }}
            className="rounded-lg bg-teal-500 px-3 py-2 text-sm font-medium text-white"
          >
            Send SMS
          </button>
        </div>
      </Modal>
    </div>
  )
}

export default OrderTracker
