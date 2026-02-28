'use client'

import React, { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { FiHome, FiUpload, FiFolder, FiMessageCircle, FiSettings, FiMenu, FiX, FiBell, FiUser, FiShield, FiActivity, FiHeart, FiDatabase, FiChevronLeft } from 'react-icons/fi'

import DashboardSection from './sections/DashboardSection'
import UploadSection from './sections/UploadSection'
import VaultBrowserSection from './sections/VaultBrowserSection'
import ChatSection from './sections/ChatSection'
import AccessSettingsSection from './sections/AccessSettingsSection'

const AGENTS = [
  { id: '69a28859d6fa89687c20afd1', name: 'Document Processing Manager', purpose: 'Orchestrates upload pipeline', icon: FiDatabase },
  { id: '69a28839fc94455e7546be7a', name: 'Content Extraction', purpose: 'Extracts medical data from files', icon: FiActivity },
  { id: '69a2883ae72641e0c6070afc', name: 'Organization Agent', purpose: 'AI folder categorization', icon: FiFolder },
  { id: '69a2883a00b22915dd81e1a8', name: 'Storage Agent', purpose: 'Stores to Drive & vector DB', icon: FiDatabase },
  { id: '69a2887ca96eb35aa78a9ce6', name: 'Health Chat Agent', purpose: 'Answers health questions', icon: FiMessageCircle },
  { id: '69a2887cc36765d79726f156', name: 'Access Management', purpose: 'Permissions & export', icon: FiShield },
]

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: FiHome },
  { id: 'upload', label: 'Upload', icon: FiUpload },
  { id: 'vault', label: 'Vault', icon: FiFolder },
  { id: 'chat', label: 'Chat', icon: FiMessageCircle },
  { id: 'access', label: 'Access', icon: FiSettings },
]

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [activeSection, setActiveSection] = useState('dashboard')
  const [showSample, setShowSample] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [showAgentPanel, setShowAgentPanel] = useState(false)

  const handleNavigate = (section: string) => {
    setActiveSection(section)
    setSidebarOpen(false)
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-[hsl(160,40%,94%)] via-[hsl(180,35%,93%)] to-[hsl(140,40%,94%)] text-foreground font-sans">
        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <aside className={`fixed top-0 left-0 h-full z-50 flex flex-col backdrop-blur-[20px] bg-white/[0.8] border-r border-white/[0.2] shadow-lg transition-all duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 ${sidebarCollapsed ? 'md:w-[68px]' : 'md:w-56'}`}>
          {/* Logo */}
          <div className="flex items-center gap-2.5 px-4 h-16 border-b border-border/40">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center flex-shrink-0">
              <FiHeart className="h-4 w-4 text-primary-foreground" />
            </div>
            {!sidebarCollapsed && <span className="font-serif font-bold text-lg tracking-tight">HealthVault</span>}
            <button onClick={() => setSidebarOpen(false)} className="ml-auto p-1.5 rounded-lg hover:bg-secondary md:hidden">
              <FiX className="h-4 w-4" />
            </button>
            <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="hidden md:flex ml-auto p-1.5 rounded-lg hover:bg-secondary">
              <FiChevronLeft className={`h-4 w-4 transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* Nav */}
          <nav className="flex-1 py-3 px-2 space-y-1">
            {NAV_ITEMS.map(item => (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${activeSection === item.id ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'text-foreground/70 hover:bg-secondary/70 hover:text-foreground'}`}
              >
                <item.icon className="h-[18px] w-[18px] flex-shrink-0" />
                {!sidebarCollapsed && <span className="tracking-tight">{item.label}</span>}
              </button>
            ))}
          </nav>

          {/* Agent Status Toggle */}
          {!sidebarCollapsed && (
            <div className="px-3 pb-4">
              <button onClick={() => setShowAgentPanel(!showAgentPanel)} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-muted-foreground hover:bg-secondary/50 transition-colors">
                <FiActivity className={`h-3.5 w-3.5 ${activeAgentId ? 'text-primary animate-pulse' : ''}`} />
                {activeAgentId ? 'Agent Active' : 'Agents Ready'}
              </button>
            </div>
          )}
        </aside>

        {/* Main Content */}
        <div className={`transition-all duration-300 ${sidebarCollapsed ? 'md:ml-[68px]' : 'md:ml-56'}`}>
          {/* Top Header */}
          <header className="sticky top-0 z-30 h-16 flex items-center justify-between px-4 md:px-6 backdrop-blur-[16px] bg-white/[0.6] border-b border-white/[0.15]">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-xl hover:bg-secondary md:hidden">
                <FiMenu className="h-5 w-5" />
              </button>
              <h1 className="font-serif font-semibold text-lg tracking-tight capitalize">{activeSection === 'access' ? 'Access & Settings' : activeSection}</h1>
              {activeAgentId && (
                <Badge variant="outline" className="text-[10px] px-2 py-0.5 border-primary/30 text-primary animate-pulse">
                  <FiActivity className="h-3 w-3 mr-1" /> Processing
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch id="sample-toggle" checked={showSample} onCheckedChange={setShowSample} />
              </div>
              <Separator orientation="vertical" className="h-6" />
              <button className="p-2 rounded-xl hover:bg-secondary relative">
                <FiBell className="h-[18px] w-[18px] text-muted-foreground" />
                {showSample && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-destructive" />}
              </button>
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <FiUser className="h-4 w-4 text-primary" />
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="p-4 md:p-6">
            {activeSection === 'dashboard' && (
              <DashboardSection showSample={showSample} onNavigate={handleNavigate} />
            )}
            {activeSection === 'upload' && (
              <UploadSection showSample={showSample} onActiveAgent={setActiveAgentId} />
            )}
            {activeSection === 'vault' && (
              <VaultBrowserSection showSample={showSample} />
            )}
            {activeSection === 'chat' && (
              <ChatSection showSample={showSample} onActiveAgent={setActiveAgentId} />
            )}
            {activeSection === 'access' && (
              <AccessSettingsSection showSample={showSample} onActiveAgent={setActiveAgentId} />
            )}
          </main>

          {/* Agent Info Panel */}
          {showAgentPanel && (
            <div className="fixed bottom-4 right-4 z-50 w-80">
              <div className="backdrop-blur-[20px] bg-white/[0.9] border border-white/[0.2] shadow-2xl rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-border/30">
                  <p className="text-sm font-serif font-semibold tracking-tight">AI Agents</p>
                  <button onClick={() => setShowAgentPanel(false)} className="p-1 rounded-lg hover:bg-secondary">
                    <FiX className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="p-2 max-h-72 overflow-y-auto">
                  {AGENTS.map(agent => (
                    <div key={agent.id} className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors ${activeAgentId === agent.id ? 'bg-primary/10' : 'hover:bg-secondary/50'}`}>
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-primary animate-pulse' : 'bg-muted-foreground/30'}`} />
                      <agent.icon className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">{agent.name}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{agent.purpose}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </ErrorBoundary>
  )
}
