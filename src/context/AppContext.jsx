/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { initialState } from '../data/mockData'
import { safeJSONParse } from '../utils/formatters'

const APP_STORAGE_KEY = 'laundryos-app-state'
const THEME_STORAGE_KEY = 'laundryos-theme'

const AppContext = createContext(null)

const deepMerge = (base, incoming) => {
  if (!incoming) return base

  return {
    ...base,
    ...incoming,
    settings: {
      ...base.settings,
      ...incoming.settings,
      businessProfile: {
        ...base.settings.businessProfile,
        ...incoming.settings?.businessProfile,
      },
      notificationPreferences: {
        ...base.settings.notificationPreferences,
        ...incoming.settings?.notificationPreferences,
      },
      ai: {
        ...base.settings.ai,
        ...incoming.settings?.ai,
        apiKey: '',
        features: {
          ...base.settings.ai.features,
          ...incoming.settings?.ai?.features,
        },
      },
    },
  }
}

const loadInitialAppState = () => {
  const stored = localStorage.getItem(APP_STORAGE_KEY)
  if (!stored) return initialState
  const parsed = safeJSONParse(stored, null)
  return deepMerge(initialState, parsed)
}

const getInitialTheme = () => {
  const storedTheme = localStorage.getItem(THEME_STORAGE_KEY)
  if (storedTheme) return storedTheme
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const createOrderId = (orders) => {
  const maxId = orders.reduce((max, order) => {
    const current = Number.parseInt(order.id.replace('ORD-', ''), 10)
    return Number.isNaN(current) ? max : Math.max(max, current)
  }, 0)

  return `ORD-${String(maxId + 1).padStart(3, '0')}`
}

export const AppProvider = ({ children }) => {
  const [appState, setAppState] = useState(loadInitialAppState)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [theme, setTheme] = useState(getInitialTheme)
  const [isBooting, setIsBooting] = useState(true)
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsBooting(false)
    }, 900)

    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(appState))
  }, [appState])

  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [theme])

  const addToast = (message, type = 'info') => {
    const id = `toast-${Date.now()}-${Math.round(Math.random() * 1000)}`
    setToasts((current) => [...current, { id, message, type }])
    setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 3200)
  }

  const dismissToast = (toastId) => {
    setToasts((current) => current.filter((toast) => toast.id !== toastId))
  }

  const appendActivity = (text) => {
    setAppState((current) => ({
      ...current,
      activities: [
        {
          id: `act-${Date.now()}`,
          text,
          timestamp: new Date().toISOString(),
        },
        ...current.activities,
      ].slice(0, 10),
    }))
  }

  const toggleTheme = () => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }

  const createOrder = ({ items, customer, pickupAt, deliveryAt, specialInstructions, discount = 0 }) => {
    setAppState((current) => {
      const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
      const gst = subtotal * 0.18
      const total = Math.max(0, subtotal + gst - discount)
      const orderId = createOrderId(current.orders)

      const newOrder = {
        id: orderId,
        customerId: customer.id,
        customerName: customer.name,
        services: items.map((item) => ({
          serviceId: item.serviceId,
          name: item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
        amount: Math.round(total),
        status: 'Received',
        priority: 'Medium',
        receivedAt: new Date().toISOString(),
        dueAt: deliveryAt,
        pickupAt,
        specialInstructions,
      }

      const updatedCustomers = current.customers.map((entry) => {
        if (entry.id !== customer.id) return entry
        return {
          ...entry,
          totalSpend: entry.totalSpend + Math.round(total),
          lastVisit: new Date().toISOString(),
        }
      })

      return {
        ...current,
        orders: [newOrder, ...current.orders],
        customers: updatedCustomers,
        revenue: {
          ...current.revenue,
          today: current.revenue.today + Math.round(total),
          week: current.revenue.week + Math.round(total),
          month: current.revenue.month + Math.round(total),
        },
        activities: [
          {
            id: `act-${Date.now()}`,
            text: `New order ${orderId} created for ${customer.name}`,
            timestamp: new Date().toISOString(),
          },
          ...current.activities,
        ].slice(0, 10),
      }
    })
  }

  const updateOrderStatus = (orderId, nextStatus) => {
    setAppState((current) => ({
      ...current,
      orders: current.orders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: nextStatus,
            }
          : order,
      ),
      activities: [
        {
          id: `act-${Date.now()}`,
          text: `Order ${orderId} moved to ${nextStatus}`,
          timestamp: new Date().toISOString(),
        },
        ...current.activities,
      ].slice(0, 10),
    }))
  }

  const reorderOrders = (sortedOrders) => {
    setAppState((current) => ({
      ...current,
      orders: sortedOrders,
    }))
  }

  const createCustomer = (customer) => {
    setAppState((current) => {
      const newCustomer = {
        ...customer,
        id: `CUST-${String(current.customers.length + 1).padStart(3, '0')}`,
        totalSpend: 0,
        lastVisit: new Date().toISOString(),
        averageVisitIntervalDays: 30,
        notes: customer.notes || '',
        complaints: [],
        preferences: [],
        monthlySpend: {
          '2026-04': 0,
        },
      }

      return {
        ...current,
        customers: [newCustomer, ...current.customers],
        activities: [
          {
            id: `act-${Date.now()}`,
            text: `New customer registered: ${newCustomer.name}`,
            timestamp: new Date().toISOString(),
          },
          ...current.activities,
        ].slice(0, 10),
      }
    })
  }

  const updateInventoryItem = (inventoryId, patch) => {
    setAppState((current) => ({
      ...current,
      inventory: current.inventory.map((item) =>
        item.id === inventoryId
          ? {
              ...item,
              ...patch,
            }
          : item,
      ),
    }))
  }

  const upsertService = (service) => {
    setAppState((current) => {
      const existing = current.services.some((entry) => entry.id === service.id)

      return {
        ...current,
        services: existing
          ? current.services.map((entry) => (entry.id === service.id ? { ...entry, ...service } : entry))
          : [
              {
                ...service,
                id: `svc-${Date.now()}`,
              },
              ...current.services,
            ],
      }
    })
  }

  const deleteService = (serviceId) => {
    setAppState((current) => ({
      ...current,
      services: current.services.filter((service) => service.id !== serviceId),
    }))
  }

  const updateSettings = (patch) => {
    setAppState((current) => ({
      ...current,
      settings: {
        ...current.settings,
        ...patch,
      },
    }))
  }

  const updateBusinessProfile = (patch) => {
    setAppState((current) => ({
      ...current,
      settings: {
        ...current.settings,
        businessProfile: {
          ...current.settings.businessProfile,
          ...patch,
        },
      },
    }))
  }

  const updateNotificationSettings = (patch) => {
    setAppState((current) => ({
      ...current,
      settings: {
        ...current.settings,
        notificationPreferences: {
          ...current.settings.notificationPreferences,
          ...patch,
        },
      },
    }))
  }

  const updateAISettings = (patch) => {
    setAppState((current) => ({
      ...current,
      settings: {
        ...current.settings,
        ai: {
          ...current.settings.ai,
          ...patch,
          features: {
            ...current.settings.ai.features,
            ...patch.features,
          },
        },
      },
    }))
  }

  const contextValue = useMemo(() => {
    const activeOrders = appState.orders.filter((order) => order.status !== 'Delivered')
    const waitingItems = appState.orders
      .filter((order) => ['Received', 'Sorting', 'Washing', 'Drying'].includes(order.status))
      .reduce((sum, order) => {
        const itemCount = order.services.reduce((serviceSum, service) => serviceSum + service.quantity, 0)
        return sum + itemCount
      }, 0)

    return {
      ...appState,
      activeTab,
      setActiveTab,
      theme,
      toggleTheme,
      isBooting,
      toasts,
      addToast,
      dismissToast,
      appendActivity,
      createOrder,
      updateOrderStatus,
      reorderOrders,
      createCustomer,
      updateInventoryItem,
      upsertService,
      deleteService,
      updateSettings,
      updateBusinessProfile,
      updateNotificationSettings,
      updateAISettings,
      metrics: {
        activeOrders: activeOrders.length,
        clothesWaiting: waitingItems,
        newCustomers: Math.max(1, appState.customers.filter((customer) => {
          const lastVisit = new Date(customer.lastVisit)
          const today = new Date()
          return (
            lastVisit.getDate() === today.getDate() &&
            lastVisit.getMonth() === today.getMonth() &&
            lastVisit.getFullYear() === today.getFullYear()
          )
        }).length),
      },
    }
  }, [activeTab, appState, isBooting, theme, toasts])

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
}

export const useAppContext = () => {
  const context = useContext(AppContext)
  if (!context) throw new Error('useAppContext must be used inside AppProvider')
  return context
}
