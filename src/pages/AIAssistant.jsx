import { useMemo, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Bot, SendHorizonal } from 'lucide-react'
import Card from '../components/ui/Card'
import AIBadge from '../components/ui/AIBadge'
import { quickActionPrompts } from '../data/mockData'
import { useAppContext } from '../context/AppContext'
import { useClaudeAI } from '../hooks/useClaudeAI'
import { formatCurrency } from '../utils/formatters'

const TypingDots = () => (
  <span className="inline-flex items-center gap-1">
    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:0ms]" />
    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:160ms]" />
    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:320ms]" />
  </span>
)

const AIAssistant = () => {
  const { orders, customers, settings, inventory, services, revenue } = useAppContext()

  const { callClaude } = useClaudeAI({
    settings,
    businessData: { orders, customers, inventory, services, revenue },
  })

  const businessSummary = useMemo(
    () =>
      `Revenue today ${formatCurrency(revenue.today)}, active orders ${orders.filter((order) => order.status !== 'Delivered').length}, customer count ${customers.length}.`,
    [customers.length, orders, revenue.today],
  )

  const [messages, setMessages] = useState([
    {
      id: 'msg-welcome',
      role: 'assistant',
      content:
        'Hello, I am LaundryOS Assistant. I can help with pricing, complaints, staffing, operations, and growth ideas. Tell me what you want to solve today.',
    },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const messageCounterRef = useRef(1)

  const submitMessage = async (content) => {
    const question = content.trim()
    if (!question) return

    const userMessage = {
      id: `msg-user-${messageCounterRef.current++}`,
      role: 'user',
      content: question,
    }
    const assistantMessageId = `msg-ai-${messageCounterRef.current++}`

    setMessages((current) => [...current, userMessage, { id: assistantMessageId, role: 'assistant', content: '' }])
    setInput('')
    setTyping(true)

    const conversationText = messages
      .slice(-8)
      .map((message) => `${message.role.toUpperCase()}: ${message.content}`)
      .join('\n')

    const response = await callClaude({
      featureKey: 'aiAssistantChat',
      maxTokens: 4096,
      stream: true,
      systemPrompt:
        'You are LaundryOS Assistant. Help with pricing strategy, complaint handling, staff scheduling, marketing ideas, and operational optimization.',
      prompt: `Business summary: ${businessSummary}\nConversation so far:\n${conversationText}\nUser request: ${question}`,
      onToken: (token) => {
        setMessages((current) =>
          current.map((message) => (message.id === assistantMessageId ? { ...message, content: token } : message)),
        )
      },
    })

    setMessages((current) =>
      current.map((message) => (message.id === assistantMessageId ? { ...message, content: response } : message)),
    )
    setTyping(false)
  }

  return (
    <Card className="min-h-[78vh]">
      <div className="flex h-[72vh] flex-col">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">LaundryOS Assistant</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Multi-turn strategic assistant for your laundry operations.</p>
          </div>
          <AIBadge label="Claude" />
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950/70">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`max-w-[88%] rounded-xl px-3 py-2 text-sm ${
                message.role === 'user'
                  ? 'ml-auto bg-indigo-500 text-white'
                  : 'border border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
              }`}
            >
              {message.role === 'assistant' ? (
                <article className="prose prose-sm max-w-none dark:prose-invert">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content || (typing ? '...' : '')}</ReactMarkdown>
                </article>
              ) : (
                message.content
              )}
            </div>
          ))}

          {typing ? (
            <div className="inline-flex items-center gap-2 rounded-xl border border-indigo-300 bg-indigo-500/10 px-3 py-2 text-sm text-indigo-500">
              <Bot className="h-4 w-4" />
              <TypingDots />
            </div>
          ) : null}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {quickActionPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => submitMessage(prompt)}
              className="rounded-full border border-indigo-300 bg-indigo-500/10 px-3 py-1 text-xs text-indigo-500"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form
          className="mt-3 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            submitMessage(input)
          }}
        >
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask LaundryOS Assistant anything"
            className="flex-1 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600"
            disabled={typing}
          >
            <SendHorizonal className="h-4 w-4" />
            Send
          </button>
        </form>
      </div>
    </Card>
  )
}

export default AIAssistant
