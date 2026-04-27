import { useEffect, useState } from 'react'
import { FileText, Warehouse } from 'lucide-react'
import Card from '../components/ui/Card'
import AIBlock from '../components/ui/AIBlock'
import { useAppContext } from '../context/AppContext'
import { useClaudeAI } from '../hooks/useClaudeAI'
import { formatCurrency } from '../utils/formatters'

const Inventory = () => {
  const { inventory, settings, orders, customers, revenue, services, addToast } = useAppContext()

  const { callClaude } = useClaudeAI({
    settings,
    businessData: { inventory, orders, customers, revenue, services },
  })

  const [purchaseOrder, setPurchaseOrder] = useState('')
  const [loadingPO, setLoadingPO] = useState(false)
  const [anomalyInsight, setAnomalyInsight] = useState('')
  const [loadingAnomaly, setLoadingAnomaly] = useState(false)

  useEffect(() => {
    let ignore = false

    const scanAnomalies = async () => {
      setLoadingAnomaly(true)
      setAnomalyInsight('')

      const response = await callClaude({
        featureKey: 'anomalyDetection',
        maxTokens: 1024,
        stream: true,
        systemPrompt: 'Flag unusual consumption patterns and probable root causes.',
        prompt: `Inventory snapshot: ${inventory
          .map((item) => `${item.item}=${item.currentStock}${item.unit}`)
          .join(', ')}.`,
        onToken: (token) => {
          if (!ignore) setAnomalyInsight(token)
        },
      })

      if (!ignore) {
        setAnomalyInsight(response)
        setLoadingAnomaly(false)
      }
    }

    scanAnomalies()

    return () => {
      ignore = true
    }
  }, [callClaude, inventory])

  const generatePurchaseOrder = async () => {
    setLoadingPO(true)
    setPurchaseOrder('')

    const response = await callClaude({
      featureKey: 'reorderAssistant',
      maxTokens: 2048,
      stream: true,
      systemPrompt:
        'Generate a formatted purchase order with projected run-out days, suggested quantities, and estimated cost.',
      prompt: `Inventory details: ${inventory
        .map(
          (item) =>
            `${item.item} current ${item.currentStock}${item.unit}, threshold ${item.threshold}${item.unit}, reorder ${item.reorderQuantity}${item.unit}`,
        )
        .join('; ')}`,
      onToken: setPurchaseOrder,
    })

    setPurchaseOrder(response)
    setLoadingPO(false)
    addToast('Purchase order generated', 'success')
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Inventory Overview</h3>
          <Warehouse className="h-5 w-5 text-indigo-500" />
        </div>

        <div className="overflow-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.14em] text-slate-500">
              <tr>
                <th className="px-2 py-2">Item</th>
                <th className="px-2 py-2">Current Stock</th>
                <th className="px-2 py-2">Threshold</th>
                <th className="px-2 py-2">Reorder Qty</th>
                <th className="px-2 py-2">Cost / Unit</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => {
                const isLow = item.currentStock <= item.threshold

                return (
                  <tr key={item.id} className={`border-t border-slate-200 dark:border-slate-700 ${isLow ? 'bg-red-500/10' : ''}`}>
                    <td className="px-2 py-2 font-medium text-slate-900 dark:text-slate-100">{item.item}</td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      {item.currentStock} {item.unit}
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      {item.threshold} {item.unit}
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      {item.reorderQuantity} {item.unit}
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{formatCurrency(item.costPerUnit)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <AIBlock title="AI Reorder Assistant" loading={loadingPO}>
          <button
            type="button"
            onClick={generatePurchaseOrder}
            className="mb-2 inline-flex items-center gap-2 rounded-lg border border-indigo-300 bg-indigo-500/10 px-3 py-2 text-sm font-medium text-indigo-500"
          >
            <FileText className="h-4 w-4" />
            Generate Purchase Order
          </button>
          <p className="whitespace-pre-wrap">{purchaseOrder || 'Generate a supplier-ready purchase order from current stock and consumption trends.'}</p>
        </AIBlock>

        <AIBlock title="Consumption Anomaly Detection" loading={loadingAnomaly}>
          <p className="whitespace-pre-wrap">{anomalyInsight || 'AI anomaly scan will highlight unusual usage spikes and probable causes.'}</p>
        </AIBlock>
      </div>
    </div>
  )
}

export default Inventory
