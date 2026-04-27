import { clsx } from 'clsx'

export const cn = (...args) => clsx(args)

export const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value || 0)

export const formatCompactCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value || 0)

export const formatDate = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
  }).format(new Date(value))

export const formatDateTime = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

export const formatTime = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    timeStyle: 'short',
  }).format(new Date(value))

export const timeAgo = (value) => {
  const input = new Date(value)
  const diffMs = Date.now() - input.getTime()
  const minutes = Math.floor(diffMs / (1000 * 60))

  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export const startCaseStatus = (value) => value?.replace(/-/g, ' ') ?? ''

export const getOrderUrgency = (dueAt) => {
  const due = new Date(dueAt).getTime()
  const diffMinutes = (due - Date.now()) / (1000 * 60)

  if (diffMinutes < 0) return 'overdue'
  if (diffMinutes <= 120) return 'at-risk'
  return 'on-time'
}

export const parseNumber = (value) => {
  const parsed = Number.parseFloat(value)
  return Number.isNaN(parsed) ? 0 : parsed
}

export const calculateCartTotals = (items, discount = 0) => {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const gst = subtotal * 0.18
  const discountValue = Math.max(0, parseNumber(discount))
  const grandTotal = Math.max(0, subtotal + gst - discountValue)

  return { subtotal, gst, discountValue, grandTotal }
}

export const getBusinessDataSummary = ({ orders, customers, inventory, revenue, services }) => {
  const topService = [...services]
    .sort((a, b) => b.price - a.price)
    .slice(0, 3)
    .map((service) => `${service.name}: Rs ${service.price}/${service.unit}`)
    .join(', ')

  const lowStock = inventory
    .filter((item) => item.currentStock <= item.threshold)
    .map((item) => `${item.item} (${item.currentStock}${item.unit})`)
    .join(', ')

  return [
    `Revenue today Rs ${revenue.today}, week Rs ${revenue.week}, month Rs ${revenue.month}.`,
    `Active orders ${orders.filter((order) => !['Delivered'].includes(order.status)).length}, customer base ${customers.length}.`,
    `Top priced services: ${topService}.`,
    `Low stock watch: ${lowStock || 'None'}.`,
  ].join(' ')
}

export const safeJSONParse = (value, fallback) => {
  try {
    return JSON.parse(value)
  } catch {
    return fallback
  }
}
