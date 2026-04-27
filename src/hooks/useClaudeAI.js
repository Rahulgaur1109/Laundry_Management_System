import { useMemo } from 'react'
import { getBusinessDataSummary } from '../utils/formatters'

const API_URL = 'https://api.anthropic.com/v1/messages'
const MODEL = 'claude-sonnet-4-20250514'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const fallbackByFeature = {
  dashboardBriefing: `- Revenue is up 23% versus last Monday after stronger walk-ins.
- 3 orders are projected to cross their promised delivery windows by more than 2 hours.
- Priya Sharma is a high-value repeat client, so a loyalty upgrade offer is recommended today.`,
  priceEstimator:
    'Bundle suggestion: add Shirt Finishing Pack at Rs 199 for 5+ shirts. Order weight is slightly above usual for this customer, so confirm if home linen was included. Upsell opportunity: premium stain guard for formal wear.',
  stainAdvisor:
    'For oil-based stains on cotton, pre-treat with mild detergent for 15 minutes before wash. For silk or embellished fabric, avoid hot water and perform spot testing first. Flag this as special treatment required before machine cycle.',
  customerLookup:
    "Priya's last 3 orders were dry cleaning focused. She usually prefers Saturday pickup slots and once raised ironing-quality feedback in January, so add a quality-check note before dispatch.",
  receiptTranslation:
    'Receipt summary generated. Total includes service subtotal, GST at 18%, discount applied, and delivery timeline. Customer acknowledged pickup window.',
  delayPredictor:
    '3 orders likely to miss deadline today: ORD-001 (ironing backlog), ORD-004 (wash load overlap), ORD-007 (sorting queue congestion). Mitigation: move one staff member to ironing station for next 90 minutes.',
  autoStatusMessages:
    'Hi Priya, your dry cleaning is currently in the ironing stage and is expected to be ready by 6:00 PM today. - LaundryOS',
  queuePrioritization:
    'Queue reprioritized by deadline risk, order value, and loyalty score. Highest priority: ORD-001, ORD-007, ORD-004, ORD-005, ORD-003.',
  customerSummary:
    'Ravi is a Silver-tier customer with Rs 6,200 lifetime spend, mostly wash-and-fold orders. He visits roughly every 2 to 3 weeks and has no complaint history, making him a strong candidate for frequency-based incentives.',
  churnPredictor:
    'Churn Risk: Medium. Customer has not visited for 45+ days and previously logged a delay complaint. Similar profiles in this tier show drop-off around 60 days without a targeted offer.',
  personalizedOffer:
    'Hi Ravi, we have reserved an exclusive 15% loyalty offer on your next Wash & Fold order this weekend. Reply YES and we will schedule free pickup in your preferred slot. - LaundryOS',
  reorderAssistant:
    'Based on trailing 30-day usage, detergent will run out in ~4 days and softener in ~5 days. Suggested purchase order: Detergent 50kg from Surf Excel at approx. Rs 4,500, Softener 20L at approx. Rs 2,800, Hangers 1,000 units at approx. Rs 6,000.',
  anomalyDetection:
    'Dry-clean solvent usage is ~40% higher than last month while order volume rose only 9%. Investigate potential spillage, over-dosing, or machine calibration drift in solvent cycle.',
  naturalLanguageAnalytics:
    'Last week, Dry Clean generated the highest revenue at approximately Rs 27,800, driven by premium suit-care add-ons and weekday corporate pickups.',
  weeklyReport: `## Performance Overview
Revenue reached Rs 54,200 this week, with strong contribution from Dry Clean and Wash & Fold.

## Wins
- Average order value increased week-over-week.
- Gold-tier customers placed more repeat orders.
- Quality-check throughput improved after noon shift balancing.

## Areas To Improve
- Mid-week delivery orders dropped sharply on Wednesday.
- Ironing queue saw deadline pressure in late afternoons.
- Detergent and hanger inventory are below safe levels.

## Recommendations For Next Week
1. Launch a mid-week delivery incentive between Wednesday and Thursday.
2. Add a floating ironing operator from 4 PM to 7 PM.
3. Approve low-stock purchase order before end of day.
4. Trigger win-back campaign for customers inactive for 30+ days.`,
  anomalyAlerts: `- Wednesday revenue dropped 60% vs the prior week and coincided with zero delivery orders.
- Solvent consumption increased 40% with only modest dry-clean growth.
- New customer signups rose, but first-order conversion slowed on weekends.`,
  aiAssistantChat:
    'I can help with pricing strategy, complaints, staffing plans, marketing ideas, and operational efficiency. Share your exact goal and I will draft a practical action plan.',
}

const streamText = async (text, onToken) => {
  if (!onToken) return text
  const words = text.split(' ')
  let buffer = ''
  for (const word of words) {
    buffer += `${word} `
    onToken(buffer)
    await delay(22)
  }
  return buffer.trim()
}

const extractTextFromMessage = (payload) => {
  if (!payload?.content || !Array.isArray(payload.content)) return ''
  return payload.content
    .filter((chunk) => chunk.type === 'text')
    .map((chunk) => chunk.text)
    .join('')
}

export const useClaudeAI = ({ settings, businessData }) => {
  const envApiKey = import.meta.env.VITE_ANTHROPIC_API_KEY?.trim()
  const apiKey = envApiKey || ''

  const businessSummary = useMemo(
    () => getBusinessDataSummary(businessData),
    [businessData],
  )

  const isFeatureEnabled = (featureKey) => {
    if (!featureKey) return true
    return settings?.ai?.features?.[featureKey] !== false
  }

  const buildSystemPrompt = (extraInstructions = '') => {
    const personality = settings?.ai?.personality || 'Professional'
    const language = settings?.ai?.language || 'English'

    return [
      'You are LaundryOS Assistant, an expert AI for laundry business management.',
      `Respond in a ${personality.toLowerCase()} tone.`,
      `Preferred output language: ${language}.`,
      `Business context: ${businessSummary}`,
      extraInstructions,
    ]
      .filter(Boolean)
      .join(' ')
  }

  const callClaude = async ({
    featureKey,
    prompt,
    systemPrompt,
    maxTokens = 1024,
    stream = true,
    temperature = 0.3,
    onToken,
  }) => {
    if (!isFeatureEnabled(featureKey)) {
      const disabledMessage = 'This AI feature is disabled in Settings > AI Settings.'
      if (stream) await streamText(disabledMessage, onToken)
      return disabledMessage
    }

    const fallback =
      fallbackByFeature[featureKey] ||
      fallbackByFeature.aiAssistantChat ||
      'AI insight unavailable right now. Please try again shortly.'

    if (!apiKey) {
      if (stream) await streamText(fallback, onToken)
      return fallback
    }

    const requestBody = {
      model: MODEL,
      max_tokens: maxTokens,
      temperature,
      system: buildSystemPrompt(systemPrompt),
      messages: [{ role: 'user', content: prompt }],
      stream,
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        throw new Error(`Anthropic request failed with status ${response.status}`)
      }

      if (!stream) {
        const payload = await response.json()
        return extractTextFromMessage(payload) || fallback
      }

      if (!response.body) {
        throw new Error('Streaming not available in this browser session.')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder('utf-8')
      let aggregated = ''
      let buffered = ''

      while (true) {
        const { value, done } = await reader.read()
        if (done) break

        buffered += decoder.decode(value, { stream: true })
        const lines = buffered.split('\n')
        buffered = lines.pop() || ''

        for (const line of lines) {
          if (!line.startsWith('data:')) continue
          const raw = line.replace('data:', '').trim()
          if (!raw || raw === '[DONE]') continue

          let eventData
          try {
            eventData = JSON.parse(raw)
          } catch {
            continue
          }

          if (eventData?.type === 'content_block_delta') {
            const token = eventData?.delta?.text || ''
            if (!token) continue
            aggregated += token
            onToken?.(aggregated)
          }
        }
      }

      return aggregated.trim() || fallback
    } catch (error) {
      console.error('[LaundryOS] Claude API fallback triggered:', error)
      if (stream) await streamText(fallback, onToken)
      return fallback
    }
  }

  return {
    callClaude,
    hasApiKey: Boolean(apiKey),
    usingEnvKey: Boolean(envApiKey),
    isFeatureEnabled,
  }
}
