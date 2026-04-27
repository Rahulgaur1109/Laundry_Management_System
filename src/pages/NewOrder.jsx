import { useMemo, useState } from 'react'
import { CheckCircle2, Plus, Search, ShoppingBag, Trash2, WandSparkles } from 'lucide-react'
import Card from '../components/ui/Card'
import AIBlock from '../components/ui/AIBlock'
import { useAppContext } from '../context/AppContext'
import { useClaudeAI } from '../hooks/useClaudeAI'
import { serviceIconMap } from '../utils/iconMap'
import { calculateCartTotals, formatCurrency, parseNumber } from '../utils/formatters'

const NewOrder = () => {
  const {
    services,
    customers,
    createOrder,
    createCustomer,
    addToast,
    settings,
    orders,
    inventory,
    revenue,
  } = useAppContext()

  const { callClaude } = useClaudeAI({
    settings,
    businessData: { orders, customers, inventory, revenue, services },
  })

  const [cart, setCart] = useState([])
  const [discount, setDiscount] = useState(0)
  const [promoCode, setPromoCode] = useState('')
  const [customerQuery, setCustomerQuery] = useState('')
  const [selectedCustomerId, setSelectedCustomerId] = useState('')
  const [showNewCustomerForm, setShowNewCustomerForm] = useState(false)
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', email: '', loyaltyTier: 'Bronze' })
  const [pickupAt, setPickupAt] = useState(() => new Date().toISOString().slice(0, 16))
  const [deliveryAt, setDeliveryAt] = useState(() => {
    const date = new Date()
    date.setDate(date.getDate() + 1)
    return date.toISOString().slice(0, 16)
  })
  const [specialInstructions, setSpecialInstructions] = useState('')
  const [stainIssue, setStainIssue] = useState('')
  const [receiptLanguage, setReceiptLanguage] = useState('English')

  const [priceEstimate, setPriceEstimate] = useState('')
  const [stainAdvice, setStainAdvice] = useState('')
  const [customerInsight, setCustomerInsight] = useState('')
  const [receiptSummary, setReceiptSummary] = useState('')

  const [loading, setLoading] = useState({
    estimator: false,
    stain: false,
    customer: false,
    receipt: false,
  })

  const totals = useMemo(() => calculateCartTotals(cart, discount), [cart, discount])

  const filteredCustomers = useMemo(() => {
    if (!customerQuery.trim()) return customers

    const query = customerQuery.toLowerCase()
    return customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(query) || customer.phone.includes(query) || customer.email.toLowerCase().includes(query),
    )
  }, [customerQuery, customers])

  const selectedCustomer = customers.find((customer) => customer.id === selectedCustomerId)

  const addService = (service) => {
    setCart((current) => {
      const existing = current.find((item) => item.serviceId === service.id)
      if (existing) {
        return current.map((item) =>
          item.serviceId === service.id
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item,
        )
      }

      return [
        ...current,
        {
          serviceId: service.id,
          name: service.name,
          unit: service.unit,
          quantity: 1,
          unitPrice: service.price,
        },
      ]
    })

    addToast(`${service.name} added to cart`, 'success')
  }

  const updateQuantity = (serviceId, nextQuantity) => {
    if (nextQuantity <= 0) {
      setCart((current) => current.filter((item) => item.serviceId !== serviceId))
      return
    }

    setCart((current) =>
      current.map((item) =>
        item.serviceId === serviceId
          ? {
              ...item,
              quantity: nextQuantity,
            }
          : item,
      ),
    )
  }

  const applyPromo = () => {
    const code = promoCode.trim().toUpperCase()
    if (!code) {
      addToast('Enter a promo code first', 'warning')
      return
    }

    if (code === 'FRESH10') {
      setDiscount(Math.round(totals.subtotal * 0.1))
      addToast('Promo FRESH10 applied', 'success')
      return
    }

    if (code === 'GOLD199') {
      setDiscount(199)
      addToast('Promo GOLD199 applied', 'success')
      return
    }

    addToast('Invalid promo code', 'error')
  }

  const runPriceEstimator = async () => {
    if (!cart.length) {
      addToast('Add items before requesting AI estimate', 'warning')
      return
    }

    setLoading((current) => ({ ...current, estimator: true }))
    setPriceEstimate('')

    const cartSummary = cart.map((item) => `${item.name} x ${item.quantity}`).join(', ')

    const response = await callClaude({
      featureKey: 'priceEstimator',
      maxTokens: 1024,
      stream: true,
      systemPrompt:
        'Evaluate bundle discount opportunities, detect unusual weight/volume, and suggest upsell in concise actionable bullets.',
      prompt: `Order cart: ${cartSummary}. Subtotal ${totals.subtotal}. Customer: ${selectedCustomer?.name || 'walk-in customer'}.`,
      onToken: setPriceEstimate,
    })

    setPriceEstimate(response)
    setLoading((current) => ({ ...current, estimator: false }))
  }

  const runStainAdvisor = async () => {
    if (!stainIssue.trim()) {
      addToast('Describe the stain or fabric issue first', 'warning')
      return
    }

    setLoading((current) => ({ ...current, stain: true }))
    setStainAdvice('')

    const response = await callClaude({
      featureKey: 'stainAdvisor',
      maxTokens: 1024,
      stream: true,
      systemPrompt: 'Provide care instructions, risk flags, and pre-treatment guidance.',
      prompt: `Stain/fabric issue: ${stainIssue}. Current cart: ${cart
        .map((item) => `${item.name} (${item.quantity})`)
        .join(', ')}`,
      onToken: setStainAdvice,
    })

    setStainAdvice(response)
    setLoading((current) => ({ ...current, stain: false }))
  }

  const runCustomerLookup = async () => {
    if (!selectedCustomer) {
      addToast('Select a customer first', 'warning')
      return
    }

    setLoading((current) => ({ ...current, customer: true }))
    setCustomerInsight('')

    const recentOrders = orders
      .filter((order) => order.customerId === selectedCustomer.id)
      .slice(0, 3)
      .map((order) => `${order.id}: ${order.status} (${formatCurrency(order.amount)})`)
      .join('; ')

    const response = await callClaude({
      featureKey: 'customerLookup',
      maxTokens: 1024,
      stream: true,
      systemPrompt: 'Summarize purchase patterns, preferred pickup behavior, and complaint context if any.',
      prompt: `Customer profile: ${selectedCustomer.name}, tier ${selectedCustomer.loyaltyTier}, last visit ${selectedCustomer.lastVisit}. Recent orders: ${recentOrders}.`,
      onToken: setCustomerInsight,
    })

    setCustomerInsight(response)
    setLoading((current) => ({ ...current, customer: false }))
  }

  const runReceiptSummary = async () => {
    if (!cart.length) {
      addToast('Cart is empty', 'warning')
      return
    }

    setLoading((current) => ({ ...current, receipt: true }))
    setReceiptSummary('')

    const response = await callClaude({
      featureKey: 'receiptTranslation',
      maxTokens: 1024,
      stream: true,
      systemPrompt: `Generate polished receipt summary in ${receiptLanguage}. Mention subtotal, GST, discount, final amount, pickup, and delivery times.`,
      prompt: `Customer ${selectedCustomer?.name || 'Walk-in'} with services: ${cart
        .map((item) => `${item.name} x${item.quantity}`)
        .join(', ')}. Total ${formatCurrency(totals.grandTotal)}.`,
      onToken: setReceiptSummary,
    })

    setReceiptSummary(response)
    setLoading((current) => ({ ...current, receipt: false }))
  }

  const addNewCustomerInline = () => {
    if (!newCustomer.name || !newCustomer.phone) {
      addToast('Name and phone are required', 'warning')
      return
    }

    createCustomer(newCustomer)
    setCustomerQuery(newCustomer.name)
    setShowNewCustomerForm(false)
    setNewCustomer({ name: '', phone: '', email: '', loyaltyTier: 'Bronze' })
    addToast('Customer added successfully', 'success')
  }

  const placeOrder = () => {
    if (!cart.length) {
      addToast('Cannot create empty order', 'warning')
      return
    }

    if (!selectedCustomer) {
      addToast('Select an existing customer or create one', 'warning')
      return
    }

    createOrder({
      items: cart,
      customer: selectedCustomer,
      pickupAt,
      deliveryAt,
      specialInstructions,
      discount: parseNumber(discount),
    })

    setCart([])
    setDiscount(0)
    setPromoCode('')
    setSpecialInstructions('')
    setStainIssue('')
    setReceiptSummary('')
    setPriceEstimate('')
    setCustomerInsight('')
    setStainAdvice('')
    addToast('Order created successfully', 'success')
  }

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <Card className="xl:col-span-3">
        <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">Service Catalogue</h3>
        <div className="space-y-2">
          {services.map((service) => {
            const Icon = serviceIconMap[service.icon]
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => addService(service)}
                className="w-full rounded-lg border border-slate-200 p-3 text-left transition hover:border-indigo-400 hover:bg-indigo-500/5 dark:border-slate-700"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {Icon ? <Icon className="h-4 w-4 text-indigo-500" /> : null}
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{service.name}</span>
                  </div>
                  <Plus className="h-4 w-4 text-slate-400" />
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {formatCurrency(service.price)} / {service.unit}
                </p>
              </button>
            )
          })}
        </div>
      </Card>

      <Card className="xl:col-span-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Cart / Bill Builder</h3>
          <ShoppingBag className="h-5 w-5 text-indigo-500" />
        </div>

        <div className="space-y-2">
          {cart.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500 dark:border-slate-700">
              Select services from the catalogue to build the order.
            </p>
          ) : (
            cart.map((item) => (
              <div
                key={item.serviceId}
                className="flex items-center gap-2 rounded-lg border border-slate-200 p-2 dark:border-slate-700"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatCurrency(item.unitPrice)} / {item.unit}
                  </p>
                </div>

                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(event) => updateQuantity(item.serviceId, parseNumber(event.target.value))}
                  className="w-16 rounded-md border border-slate-300 bg-transparent px-2 py-1 text-sm dark:border-slate-700"
                />

                <p className="w-24 text-right text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {formatCurrency(item.quantity * item.unitPrice)}
                </p>

                <button
                  type="button"
                  onClick={() => updateQuantity(item.serviceId, 0)}
                  className="rounded-md p-1 text-slate-500 hover:bg-red-500/10 hover:text-red-500"
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <input
            value={promoCode}
            onChange={(event) => setPromoCode(event.target.value)}
            placeholder="Promo code"
            className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
          <button
            type="button"
            onClick={applyPromo}
            className="rounded-lg bg-indigo-500 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-600"
          >
            Apply Promo
          </button>
        </div>

        <div className="mt-4 space-y-1 rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <strong>{formatCurrency(totals.subtotal)}</strong>
          </div>
          <div className="flex justify-between">
            <span>GST (18%)</span>
            <strong>{formatCurrency(totals.gst)}</strong>
          </div>
          <div className="flex justify-between">
            <span>Discount</span>
            <input
              type="number"
              min="0"
              value={discount}
              onChange={(event) => setDiscount(parseNumber(event.target.value))}
              className="w-24 rounded-md border border-slate-300 bg-transparent px-2 py-1 text-right dark:border-slate-700"
            />
          </div>
          <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-base dark:border-slate-700">
            <span className="font-semibold">Grand Total</span>
            <strong>{formatCurrency(totals.grandTotal)}</strong>
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={runPriceEstimator}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-indigo-300 bg-indigo-500/10 px-3 py-2 text-sm font-medium text-indigo-500"
          >
            <WandSparkles className="h-4 w-4" />
            Estimate with AI
          </button>
          <button
            type="button"
            onClick={placeOrder}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-500 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-600"
          >
            <CheckCircle2 className="h-4 w-4" />
            Create Order
          </button>
        </div>

        <AIBlock title="AI Price Estimator" loading={loading.estimator} className="mt-3">
          <div className="whitespace-pre-wrap">{priceEstimate || 'Run AI estimate to detect bundles, anomalies, and upsells.'}</div>
        </AIBlock>
      </Card>

      <Card className="xl:col-span-4">
        <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">Customer and Pickup/Delivery</h3>

        <label className="mb-1 block text-xs uppercase tracking-[0.14em] text-slate-500">Customer Search</label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={customerQuery}
            onChange={(event) => setCustomerQuery(event.target.value)}
            placeholder="Search by name, phone, email"
            className="w-full rounded-lg border border-slate-300 bg-transparent py-2 pl-9 pr-3 text-sm dark:border-slate-700"
          />
        </div>

        <div className="mt-2 max-h-28 space-y-1 overflow-y-auto rounded-lg border border-slate-200 p-2 dark:border-slate-700">
          {filteredCustomers.map((customer) => (
            <button
              key={customer.id}
              type="button"
              onClick={() => {
                setSelectedCustomerId(customer.id)
                setCustomerQuery(customer.name)
              }}
              className={`w-full rounded-md px-2 py-1 text-left text-sm transition ${
                selectedCustomerId === customer.id
                  ? 'bg-indigo-500 text-white'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {customer.name} · {customer.phone}
            </button>
          ))}
        </div>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {selectedCustomer
            ? `Selected customer: ${selectedCustomer.name}`
            : 'Select a customer from the list to enable Smart Customer Lookup.'}
        </p>

        <button
          type="button"
          onClick={() => setShowNewCustomerForm((current) => !current)}
          className="mt-2 text-sm font-medium text-indigo-500"
        >
          {showNewCustomerForm ? 'Hide new customer form' : 'Add new customer'}
        </button>

        {showNewCustomerForm ? (
          <div className="mt-2 grid gap-2 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
            <input
              placeholder="Name"
              value={newCustomer.name}
              onChange={(event) => setNewCustomer((current) => ({ ...current, name: event.target.value }))}
              className="rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            />
            <input
              placeholder="Phone"
              value={newCustomer.phone}
              onChange={(event) => setNewCustomer((current) => ({ ...current, phone: event.target.value }))}
              className="rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            />
            <input
              placeholder="Email"
              value={newCustomer.email}
              onChange={(event) => setNewCustomer((current) => ({ ...current, email: event.target.value }))}
              className="rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            />
            <select
              value={newCustomer.loyaltyTier}
              onChange={(event) => setNewCustomer((current) => ({ ...current, loyaltyTier: event.target.value }))}
              className="rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            >
              <option>Bronze</option>
              <option>Silver</option>
              <option>Gold</option>
            </select>
            <button
              type="button"
              onClick={addNewCustomerInline}
              className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white dark:bg-slate-100 dark:text-slate-900"
            >
              Save Customer
            </button>
          </div>
        ) : null}

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-[0.14em] text-slate-500">Pickup</label>
            <input
              type="datetime-local"
              value={pickupAt}
              onChange={(event) => setPickupAt(event.target.value)}
              className="w-full rounded-md border border-slate-300 bg-transparent px-2 py-2 text-sm dark:border-slate-700"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-[0.14em] text-slate-500">Delivery</label>
            <input
              type="datetime-local"
              value={deliveryAt}
              onChange={(event) => setDeliveryAt(event.target.value)}
              className="w-full rounded-md border border-slate-300 bg-transparent px-2 py-2 text-sm dark:border-slate-700"
            />
          </div>
        </div>

        <label className="mb-1 mt-3 block text-xs uppercase tracking-[0.14em] text-slate-500">Special Instructions</label>
        <textarea
          value={specialInstructions}
          onChange={(event) => setSpecialInstructions(event.target.value)}
          placeholder="Fabric care notes, delivery instructions..."
          rows={3}
          className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
        />

        <label className="mb-1 mt-3 block text-xs uppercase tracking-[0.14em] text-slate-500">Describe Stain/Fabric Issue</label>
        <div className="flex gap-2">
          <input
            value={stainIssue}
            onChange={(event) => setStainIssue(event.target.value)}
            placeholder="Example: Oil stain on silk saree"
            className="flex-1 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
          <button
            type="button"
            onClick={runStainAdvisor}
            className="rounded-lg border border-indigo-300 bg-indigo-500/10 px-3 text-sm font-medium text-indigo-500"
          >
            Ask AI
          </button>
        </div>

        <AIBlock title="AI Stain Advisor" loading={loading.stain} className="mt-3">
          <div className="whitespace-pre-wrap">{stainAdvice || 'Claude will suggest fabric-safe treatment guidance.'}</div>
        </AIBlock>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={runCustomerLookup}
            disabled={!selectedCustomer}
            className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
              selectedCustomer
                ? 'border-indigo-300 bg-indigo-500/10 text-indigo-500'
                : 'cursor-not-allowed border-slate-300 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
            }`}
          >
            Smart Customer Lookup
          </button>

          <div className="flex gap-2">
            <select
              value={receiptLanguage}
              onChange={(event) => setReceiptLanguage(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-transparent px-2 py-2 text-sm dark:border-slate-700"
            >
              <option>English</option>
              <option>Hindi</option>
              <option>Tamil</option>
            </select>
            <button
              type="button"
              onClick={runReceiptSummary}
              className="rounded-lg border border-indigo-300 bg-indigo-500/10 px-3 py-2 text-sm font-medium text-indigo-500"
            >
              Receipt AI
            </button>
          </div>
        </div>

        <AIBlock title="Smart Customer Lookup" loading={loading.customer} className="mt-3">
          <div className="whitespace-pre-wrap">{customerInsight || 'Select a returning customer to get behavior and service insights.'}</div>
        </AIBlock>

        <AIBlock title={`Receipt Summary (${receiptLanguage})`} loading={loading.receipt} className="mt-3">
          <div className="whitespace-pre-wrap">{receiptSummary || 'Generate multilingual receipt summary with one click.'}</div>
        </AIBlock>
      </Card>
    </div>
  )
}

export default NewOrder
