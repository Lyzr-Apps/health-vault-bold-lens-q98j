'use client'

import React, { useState, useRef, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { FiSend, FiMessageCircle, FiAlertTriangle, FiHeart, FiFile, FiActivity, FiStar, FiChevronRight, FiX } from 'react-icons/fi'

const CHAT_AGENT_ID = '69a2887ca96eb35aa78a9ce6'

interface ChatResponse {
  answer?: string
  referenced_documents?: string
  health_insights?: string
  medication_info?: string
  abnormal_flags?: string
  recommendations?: string
  follow_up_suggestions?: string
}

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  data?: ChatResponse
  timestamp: string
}

interface ChatSectionProps {
  showSample: boolean
  onActiveAgent: (id: string | null) => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

const SUGGESTED_PROMPTS = [
  'Show my latest lab results',
  'What medications am I on?',
  'Summarize my health history',
  'Any abnormal values?',
]

const SAMPLE_MESSAGES: ChatMessage[] = [
  {
    id: 's1', role: 'user', content: 'Show my latest lab results',
    timestamp: '10:30 AM',
  },
  {
    id: 's2', role: 'assistant', content: '',
    data: {
      answer: 'Your most recent lab results from **February 25, 2026** show a Complete Blood Count (CBC) with differential. Most values are within normal range.\n\n### Key Findings:\n- **LDL Cholesterol**: 165 mg/dL (High)\n- **HDL Cholesterol**: 52 mg/dL (Normal)\n- **Fasting Glucose**: 98 mg/dL (Normal)\n- **Hemoglobin**: 14.2 g/dL (Normal)',
      referenced_documents: 'blood_panel_feb2026.pdf, lipid_panel_dec2025.pdf',
      health_insights: 'Your LDL cholesterol has increased by 12 mg/dL since December 2025. Consider dietary changes and discuss statin therapy with your cardiologist.',
      medication_info: 'Current medications: Metformin 500mg (twice daily), Lisinopril 10mg (once daily)',
      abnormal_flags: 'LDL Cholesterol: 165 mg/dL (reference: <100 mg/dL) - HIGH',
      recommendations: '1. Schedule a follow-up with your cardiologist\n2. Increase dietary fiber intake\n3. Consider 30 minutes of daily cardio exercise',
      follow_up_suggestions: 'Would you like to see your cholesterol trends over time? Or should I compare with previous lab results?',
    },
    timestamp: '10:30 AM',
  },
]

export default function ChatSection({ showSample, onActiveAgent }: ChatSectionProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(showSample ? SAMPLE_MESSAGES : [])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showReferences, setShowReferences] = useState(false)
  const [selectedMessage, setSelectedMessage] = useState<ChatMessage | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || loading) return
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)
    onActiveAgent(CHAT_AGENT_ID)

    try {
      const result = await callAIAgent(userMsg.content, CHAT_AGENT_ID)
      const data = result?.response?.result
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: '',
        data: {
          answer: data?.answer ?? result?.response?.message ?? '',
          referenced_documents: data?.referenced_documents ?? '',
          health_insights: data?.health_insights ?? '',
          medication_info: data?.medication_info ?? '',
          abnormal_flags: data?.abnormal_flags ?? '',
          recommendations: data?.recommendations ?? '',
          follow_up_suggestions: data?.follow_up_suggestions ?? '',
        },
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setMessages(prev => [...prev, assistantMsg])
    } catch {
      const errorMsg: ChatMessage = {
        id: `e-${Date.now()}`,
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setMessages(prev => [...prev, errorMsg])
    } finally {
      setLoading(false)
      onActiveAgent(null)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const refMsg = selectedMessage ?? (messages.length > 0 ? messages.filter(m => m.role === 'assistant' && m.data).pop() : null)

  return (
    <div className="flex gap-4 h-[calc(100vh-180px)]">
      {/* Chat Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <Card className="flex-1 flex flex-col backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-md overflow-hidden">
          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-16 text-muted-foreground">
                <FiMessageCircle className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p className="text-base font-serif font-semibold tracking-tight">Health Chat Assistant</p>
                <p className="text-sm mt-1">Ask questions about your health records, medications, and lab results.</p>
              </div>
            )}
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-2xl rounded-br-md px-4 py-2.5' : ''}`}>
                  {msg.role === 'user' ? (
                    <p className="text-sm">{msg.content}</p>
                  ) : (
                    <div className="space-y-3">
                      {/* Main Answer */}
                      {(msg.data?.answer || msg.content) && (
                        <div className="p-4 rounded-2xl rounded-bl-md bg-secondary/60">
                          {renderMarkdown(msg.data?.answer ?? msg.content)}
                        </div>
                      )}

                      {/* Abnormal Flags */}
                      {msg.data?.abnormal_flags && (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                          <p className="text-[10px] font-semibold text-amber-700 uppercase flex items-center gap-1 mb-1">
                            <FiAlertTriangle className="h-3 w-3" /> Abnormal Values
                          </p>
                          <p className="text-xs text-amber-800">{msg.data.abnormal_flags}</p>
                        </div>
                      )}

                      {/* Medication Info */}
                      {msg.data?.medication_info && (
                        <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
                          <p className="text-[10px] font-semibold text-blue-700 uppercase flex items-center gap-1 mb-1">
                            <FiHeart className="h-3 w-3" /> Medications
                          </p>
                          <p className="text-xs text-blue-800">{msg.data.medication_info}</p>
                        </div>
                      )}

                      {/* Health Insights */}
                      {msg.data?.health_insights && (
                        <div className="p-3 rounded-xl bg-primary/5 border border-primary/10">
                          <p className="text-[10px] font-semibold text-primary uppercase flex items-center gap-1 mb-1">
                            <FiActivity className="h-3 w-3" /> Health Insights
                          </p>
                          <p className="text-xs">{msg.data.health_insights}</p>
                        </div>
                      )}

                      {/* Recommendations */}
                      {msg.data?.recommendations && (
                        <div className="p-3 rounded-xl bg-secondary/40">
                          <p className="text-[10px] font-semibold text-muted-foreground uppercase flex items-center gap-1 mb-1">
                            <FiStar className="h-3 w-3" /> Recommendations
                          </p>
                          {renderMarkdown(msg.data.recommendations)}
                        </div>
                      )}

                      {/* Follow Up */}
                      {msg.data?.follow_up_suggestions && (
                        <p className="text-xs text-muted-foreground italic px-1">{msg.data.follow_up_suggestions}</p>
                      )}

                      {/* Referenced Docs Link */}
                      {msg.data?.referenced_documents && (
                        <button onClick={() => { setSelectedMessage(msg); setShowReferences(true) }} className="flex items-center gap-1 text-xs text-primary hover:underline px-1">
                          <FiFile className="h-3 w-3" /> View referenced documents <FiChevronRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  )}
                  <p className={`text-[10px] mt-1 ${msg.role === 'user' ? 'text-primary-foreground/60 text-right' : 'text-muted-foreground'}`}>{msg.timestamp}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="p-4 rounded-2xl rounded-bl-md bg-secondary/60">
                  <div className="flex gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-primary/40 animate-bounce" />
                    <div className="w-2 h-2 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '0.15s' }} />
                    <div className="w-2 h-2 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '0.3s' }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Suggested Prompts */}
          {messages.length === 0 && (
            <div className="px-4 pb-2 flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map(prompt => (
                <button key={prompt} onClick={() => setInput(prompt)} className="px-3 py-1.5 rounded-full bg-secondary/60 text-xs font-medium hover:bg-secondary transition-colors border border-border/50">
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Input Bar */}
          <div className="p-4 border-t border-border/50">
            <div className="flex items-center gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about your health records..."
                className="flex-1 rounded-xl bg-secondary/30 border-0"
                disabled={loading}
              />
              <Button onClick={sendMessage} disabled={!input.trim() || loading} className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-4">
                <FiSend className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* References Panel */}
      {showReferences && refMsg?.data?.referenced_documents && (
        <Card className="hidden lg:flex flex-col w-72 backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-md">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="font-serif text-sm tracking-tight">Referenced Documents</CardTitle>
              <button onClick={() => setShowReferences(false)} className="p-1 rounded-lg hover:bg-secondary">
                <FiX className="h-3.5 w-3.5" />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {refMsg.data.referenced_documents.split(',').map((doc, i) => (
                <div key={i} className="flex items-center gap-2 p-2.5 rounded-xl bg-secondary/50">
                  <FiFile className="h-4 w-4 text-primary flex-shrink-0" />
                  <span className="text-xs font-medium truncate">{doc.trim()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
