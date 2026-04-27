const buildISO = (offsetDays = 0, hour = 10, minute = 0) => {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

const peakHoursTemplate = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, dayIndex) => {
  const values = Array.from({ length: 24 }, (_, hour) => {
    const morningPush = hour >= 8 && hour <= 11 ? 18 : 0
    const eveningPush = hour >= 17 && hour <= 21 ? 24 : 0
    const weekendPush = dayIndex >= 5 && hour >= 11 && hour <= 18 ? 20 : 0
    const baseline = 8 + Math.floor(Math.abs(Math.sin((hour + 1) * (dayIndex + 1))) * 14)
    return baseline + morningPush + eveningPush + weekendPush
  })

  return { day, values }
})

export const serviceCatalogSeed = [
  {
    id: 'svc-wash-fold',
    name: 'Wash & Fold',
    icon: 'Shirt',
    price: 80,
    unit: 'kg',
    category: 'Daily Wear',
    description: 'Machine wash, softener, and steam fold bundle',
  },
  {
    id: 'svc-dry-clean',
    name: 'Dry Clean',
    icon: 'Sparkles',
    price: 400,
    unit: 'item',
    category: 'Formal',
    description: 'Premium solvent cleaning for delicate garments',
  },
  {
    id: 'svc-iron',
    name: 'Iron Only',
    icon: 'Flame',
    price: 50,
    unit: 'item',
    category: 'Daily Wear',
    description: 'Crisp press with wrinkle-guard finish',
  },
  {
    id: 'svc-wash-iron',
    name: 'Wash + Iron',
    icon: 'RefreshCcw',
    price: 110,
    unit: 'item',
    category: 'Daily Wear',
    description: 'Complete wash cycle plus hand-finished ironing',
  },
  {
    id: 'svc-suit-care',
    name: 'Premium Suit Care',
    icon: 'ShieldCheck',
    price: 650,
    unit: 'item',
    category: 'Luxury',
    description: 'Structured suit care with lapel and lining protection',
  },
  {
    id: 'svc-saree',
    name: 'Saree/Ethnic Wear',
    icon: 'Flower2',
    price: 400,
    unit: 'item',
    category: 'Traditional',
    description: 'Color-safe processing for silk and embellished fabrics',
  },
  {
    id: 'svc-home-linen',
    name: 'Bedsheets/Curtains',
    icon: 'BedDouble',
    price: 180,
    unit: 'item',
    category: 'Home',
    description: 'Bulk linen wash with anti-dust treatment',
  },
  {
    id: 'svc-shoes',
    name: 'Shoes',
    icon: 'Footprints',
    price: 350,
    unit: 'pair',
    category: 'Accessory',
    description: 'Sneaker deep clean and deodorizing service',
  },
]

export const customerSeed = [
  {
    id: 'CUST-001',
    name: 'Priya Sharma',
    phone: '9876543210',
    email: 'priya.sharma@email.com',
    loyaltyTier: 'Gold',
    totalSpend: 12400,
    lastVisit: buildISO(-2, 18, 0),
    averageVisitIntervalDays: 13,
    notes: 'Prefers Saturday pickup window and garment covers.',
    complaints: ['Jan: Ironing finish looked dull on white shirts'],
    preferences: ['Dry cleaning for office wear', 'Saturday pickup', 'Eco-friendly packaging'],
    monthlySpend: {
      '2025-11': 1200,
      '2025-12': 1800,
      '2026-01': 1400,
      '2026-02': 2200,
      '2026-03': 2600,
      '2026-04': 3200,
    },
  },
  {
    id: 'CUST-002',
    name: 'Ravi Mehta',
    phone: '9898989898',
    email: 'ravi.mehta@email.com',
    loyaltyTier: 'Silver',
    totalSpend: 6200,
    lastVisit: buildISO(-6, 11, 30),
    averageVisitIntervalDays: 17,
    notes: 'Likes SMS updates at each status transition.',
    complaints: [],
    preferences: ['Wash & Fold bulk orders', 'Fast same-day pickup'],
    monthlySpend: {
      '2025-11': 500,
      '2025-12': 900,
      '2026-01': 1000,
      '2026-02': 1100,
      '2026-03': 1200,
      '2026-04': 1500,
    },
  },
  {
    id: 'CUST-003',
    name: 'Anjali Singh',
    phone: '9811112222',
    email: 'anjali.singh@email.com',
    loyaltyTier: 'Bronze',
    totalSpend: 1800,
    lastVisit: buildISO(-18, 15, 45),
    averageVisitIntervalDays: 31,
    notes: 'Often asks for hand wash notes on ethnic wear.',
    complaints: ['Feb: Delay of 1 day on saree order'],
    preferences: ['Ethnic wear handling', 'Pickup reminders'],
    monthlySpend: {
      '2025-11': 0,
      '2025-12': 200,
      '2026-01': 300,
      '2026-02': 400,
      '2026-03': 450,
      '2026-04': 450,
    },
  },
  {
    id: 'CUST-004',
    name: 'Karan Verma',
    phone: '9822233344',
    email: 'karan.verma@email.com',
    loyaltyTier: 'Gold',
    totalSpend: 18000,
    lastVisit: buildISO(-1, 19, 10),
    averageVisitIntervalDays: 9,
    notes: 'High value home linen client, expects premium turnaround.',
    complaints: [],
    preferences: ['Home linen deep clean', 'Invoice by email'],
    monthlySpend: {
      '2025-11': 1800,
      '2025-12': 2300,
      '2026-01': 2900,
      '2026-02': 3000,
      '2026-03': 3400,
      '2026-04': 4600,
    },
  },
  {
    id: 'CUST-005',
    name: 'Sunita Rao',
    phone: '9844455566',
    email: 'sunita.rao@email.com',
    loyaltyTier: 'Silver',
    totalSpend: 4500,
    lastVisit: buildISO(-4, 10, 15),
    averageVisitIntervalDays: 15,
    notes: 'Prefers WhatsApp communication and cashless payments.',
    complaints: [],
    preferences: ['Iron-only batches', 'Morning delivery windows'],
    monthlySpend: {
      '2025-11': 500,
      '2025-12': 600,
      '2026-01': 700,
      '2026-02': 900,
      '2026-03': 800,
      '2026-04': 1000,
    },
  },
]

export const orderSeed = [
  {
    id: 'ORD-001',
    customerId: 'CUST-001',
    customerName: 'Priya Sharma',
    services: [{ serviceId: 'svc-dry-clean', name: 'Dry Clean', quantity: 3, unitPrice: 400 }],
    amount: 1200,
    status: 'Ironing',
    priority: 'High',
    receivedAt: buildISO(0, 9, 30),
    dueAt: buildISO(0, 18, 0),
    specialInstructions: 'Handle suit shoulders carefully.',
  },
  {
    id: 'ORD-002',
    customerId: 'CUST-002',
    customerName: 'Ravi Mehta',
    services: [{ serviceId: 'svc-wash-fold', name: 'Wash & Fold', quantity: 4, unitPrice: 80 }],
    amount: 320,
    status: 'Ready',
    priority: 'Medium',
    receivedAt: buildISO(-1, 14, 20),
    dueAt: buildISO(0, 20, 30),
    specialInstructions: 'Pack separately by colors.',
  },
  {
    id: 'ORD-003',
    customerId: 'CUST-003',
    customerName: 'Anjali Singh',
    services: [{ serviceId: 'svc-saree', name: 'Saree/Ethnic Wear', quantity: 2, unitPrice: 400 }],
    amount: 800,
    status: 'Received',
    priority: 'Medium',
    receivedAt: buildISO(0, 11, 10),
    dueAt: buildISO(1, 16, 0),
    specialInstructions: 'Do not tumble dry zari sections.',
  },
  {
    id: 'ORD-004',
    customerId: 'CUST-004',
    customerName: 'Karan Verma',
    services: [
      { serviceId: 'svc-home-linen', name: 'Bedsheets', quantity: 4, unitPrice: 140 },
      { serviceId: 'svc-home-linen', name: 'Curtains', quantity: 2, unitPrice: 195 },
    ],
    amount: 950,
    status: 'Washing',
    priority: 'High',
    receivedAt: buildISO(0, 8, 45),
    dueAt: buildISO(0, 19, 0),
    specialInstructions: 'Fragrance-free detergent requested.',
  },
  {
    id: 'ORD-005',
    customerId: 'CUST-005',
    customerName: 'Sunita Rao',
    services: [{ serviceId: 'svc-iron', name: 'Iron only', quantity: 10, unitPrice: 50 }],
    amount: 500,
    status: 'Quality Check',
    priority: 'Low',
    receivedAt: buildISO(-1, 9, 0),
    dueAt: buildISO(0, 17, 30),
    specialInstructions: 'Extra starch for cotton shirts.',
  },
  {
    id: 'ORD-006',
    customerId: 'CUST-001',
    customerName: 'Priya Sharma',
    services: [{ serviceId: 'svc-wash-iron', name: 'Wash + Iron', quantity: 5, unitPrice: 110 }],
    amount: 550,
    status: 'Delivered',
    priority: 'Low',
    receivedAt: buildISO(-5, 9, 0),
    dueAt: buildISO(-3, 18, 0),
    specialInstructions: 'Use hypoallergenic detergent.',
  },
  {
    id: 'ORD-007',
    customerId: 'CUST-004',
    customerName: 'Karan Verma',
    services: [{ serviceId: 'svc-suit-care', name: 'Premium Suit Care', quantity: 2, unitPrice: 650 }],
    amount: 1300,
    status: 'Sorting',
    priority: 'High',
    receivedAt: buildISO(0, 12, 20),
    dueAt: buildISO(0, 20, 0),
    specialInstructions: 'Press trouser crease sharply.',
  },
  {
    id: 'ORD-008',
    customerId: 'CUST-002',
    customerName: 'Ravi Mehta',
    services: [{ serviceId: 'svc-shoes', name: 'Shoes', quantity: 1, unitPrice: 350 }],
    amount: 350,
    status: 'Drying',
    priority: 'Medium',
    receivedAt: buildISO(0, 10, 50),
    dueAt: buildISO(1, 13, 0),
    specialInstructions: 'Avoid harsh whitening agents.',
  },
]

export const inventorySeed = [
  { id: 'inv-detergent', item: 'Detergent', unit: 'kg', currentStock: 8, threshold: 15, reorderQuantity: 50, costPerUnit: 90 },
  { id: 'inv-softener', item: 'Fabric Softener', unit: 'L', currentStock: 3, threshold: 5, reorderQuantity: 20, costPerUnit: 140 },
  { id: 'inv-solvent', item: 'Dry Clean Solvent', unit: 'L', currentStock: 12, threshold: 10, reorderQuantity: 30, costPerUnit: 260 },
  { id: 'inv-hangers', item: 'Hangers', unit: 'count', currentStock: 200, threshold: 500, reorderQuantity: 1000, costPerUnit: 6 },
  { id: 'inv-bags', item: 'Poly Bags', unit: 'count', currentStock: 780, threshold: 300, reorderQuantity: 1200, costPerUnit: 2 },
  { id: 'inv-starch', item: 'Starch', unit: 'kg', currentStock: 20, threshold: 8, reorderQuantity: 25, costPerUnit: 75 },
  { id: 'inv-bleach', item: 'Bleach', unit: 'L', currentStock: 9, threshold: 6, reorderQuantity: 18, costPerUnit: 110 },
]

export const revenueSeed = {
  today: 8400,
  week: 54200,
  month: 210000,
  trend7Days: [
    { day: 'Mon', revenue: 6200 },
    { day: 'Tue', revenue: 7100 },
    { day: 'Wed', revenue: 4900 },
    { day: 'Thu', revenue: 7800 },
    { day: 'Fri', revenue: 8600 },
    { day: 'Sat', revenue: 9900 },
    { day: 'Sun', revenue: 8400 },
  ],
  serviceMix: [
    { service: 'Dry Clean', revenue: 27800 },
    { service: 'Wash & Fold', revenue: 19200 },
    { service: 'Premium Suit Care', revenue: 14500 },
    { service: 'Saree/Ethnic Wear', revenue: 9800 },
    { service: 'Iron Only', revenue: 9100 },
  ],
}

export const analyticsSeed = {
  revenueOverTime: [
    { label: 'Week 1', revenue: 42000 },
    { label: 'Week 2', revenue: 48500 },
    { label: 'Week 3', revenue: 51200 },
    { label: 'Week 4', revenue: 54200 },
  ],
  ordersByService: [
    { service: 'Wash & Fold', orders: 123 },
    { service: 'Dry Clean', orders: 96 },
    { service: 'Iron Only', orders: 88 },
    { service: 'Saree/Ethnic Wear', orders: 34 },
    { service: 'Premium Suit Care', orders: 27 },
  ],
  acquisitionRetention: [
    { period: 'Week 1', acquisition: 24, retention: 62 },
    { period: 'Week 2', acquisition: 31, retention: 68 },
    { period: 'Week 3', acquisition: 29, retention: 73 },
    { period: 'Week 4', acquisition: 36, retention: 79 },
  ],
  avgOrderValueTrend: [
    { period: 'Jan', aov: 620 },
    { period: 'Feb', aov: 690 },
    { period: 'Mar', aov: 730 },
    { period: 'Apr', aov: 760 },
  ],
  peakHours: peakHoursTemplate,
}

export const activitySeed = [
  { id: 'act-01', text: 'Order ORD-005 moved to Quality Check', timestamp: buildISO(0, 13, 15) },
  { id: 'act-02', text: 'Priya Sharma made a UPI payment of Rs 1,200', timestamp: buildISO(0, 12, 42) },
  { id: 'act-03', text: 'Inventory alert: Detergent below threshold', timestamp: buildISO(0, 11, 18) },
  { id: 'act-04', text: 'New customer registered: Kunal Batra', timestamp: buildISO(0, 10, 5) },
  { id: 'act-05', text: 'Order ORD-002 marked Ready for pickup', timestamp: buildISO(0, 9, 38) },
]

export const staffSeed = [
  { id: 'staff-01', name: 'Manoj Yadav', role: 'Admin', shift: '8 AM - 4 PM' },
  { id: 'staff-02', name: 'Alka Nair', role: 'Staff', shift: '10 AM - 6 PM' },
  { id: 'staff-03', name: 'Ritesh Das', role: 'Staff', shift: '12 PM - 8 PM' },
  { id: 'staff-04', name: 'Naveen Sahu', role: 'Delivery', shift: '11 AM - 7 PM' },
]

export const defaultSettings = {
  businessProfile: {
    name: 'LaundryOS Downtown Hub',
    address: '22, MG Road, Bengaluru, Karnataka 560001',
    gstNumber: '29ABCDE1234F1Z5',
    logo: '',
  },
  receiptTemplate:
    'Thank you for choosing {{businessName}}. Order {{orderId}} totals {{amount}}. Pickup: {{pickupTime}}. Delivery: {{deliveryTime}}.',
  notificationPreferences: {
    sms: true,
    email: true,
    push: true,
    overdueAlerts: true,
  },
  ai: {
    personality: 'Professional',
    language: 'English',
    apiKey: '',
    features: {
      dashboardBriefing: true,
      priceEstimator: true,
      stainAdvisor: true,
      customerLookup: true,
      receiptTranslation: true,
      delayPredictor: true,
      autoStatusMessages: true,
      queuePrioritization: true,
      customerSummary: true,
      churnPredictor: true,
      personalizedOffer: true,
      reorderAssistant: true,
      anomalyDetection: true,
      naturalLanguageAnalytics: true,
      weeklyReport: true,
      anomalyAlerts: true,
      aiAssistantChat: true,
    },
  },
}

export const quickActionPrompts = [
  'Write a complaint response for a customer whose shirt was damaged',
  'Suggest a weekend promotion idea',
  'How should I price saree dry cleaning?',
  'Create a staff schedule for 4 employees this week',
  "What's my most profitable service?",
]

export const appTabs = [
  { id: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { id: 'new-order', label: 'New Order', icon: 'ShoppingCart' },
  { id: 'order-tracker', label: 'Order Tracker', icon: 'KanbanSquare' },
  { id: 'customers', label: 'Customers', icon: 'Users' },
  { id: 'inventory', label: 'Inventory', icon: 'Boxes' },
  { id: 'analytics', label: 'Analytics', icon: 'BarChart3' },
  { id: 'ai-assistant', label: 'AI Assistant', icon: 'Bot' },
  { id: 'settings', label: 'Settings', icon: 'Settings2' },
]

export const kanbanStatuses = [
  'Received',
  'Sorting',
  'Washing',
  'Drying',
  'Ironing',
  'Quality Check',
  'Ready',
  'Delivered',
]

export const initialState = {
  services: serviceCatalogSeed,
  customers: customerSeed,
  orders: orderSeed,
  inventory: inventorySeed,
  revenue: revenueSeed,
  analytics: analyticsSeed,
  activities: activitySeed,
  staff: staffSeed,
  settings: defaultSettings,
}
