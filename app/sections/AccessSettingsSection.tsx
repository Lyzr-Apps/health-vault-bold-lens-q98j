'use client'

import React, { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import type { AIAgentResponse } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { FiUser, FiUserPlus, FiShare2, FiDownload, FiTrash2, FiShield, FiLock, FiUnlock, FiExternalLink, FiCheck, FiAlertTriangle, FiClock, FiRefreshCw, FiCalendar, FiEye } from 'react-icons/fi'

const ACCESS_AGENT_ID = '69a2887cc36765d79726f156'

interface AccessResponse {
  action_performed?: string
  permission_details?: string
  affected_users?: string
  access_summary?: string
  export_status?: string
  audit_entry?: string
  confirmation_message?: string
}

interface AccessSettingsSectionProps {
  showSample: boolean
  onActiveAgent: (id: string | null) => void
}

interface FamilyMember {
  id: string
  name: string
  email: string
  role: string
  avatar: string
}

interface Provider {
  id: string
  name: string
  specialty: string
  access: string[]
  expiry: string
}

const SAMPLE_FAMILY: FamilyMember[] = [
  { id: 'f1', name: 'Sarah Johnson', email: 'sarah@email.com', role: 'admin', avatar: 'SJ' },
  { id: 'f2', name: 'Michael Johnson', email: 'michael@email.com', role: 'upload', avatar: 'MJ' },
  { id: 'f3', name: 'Emma Johnson', email: 'emma@email.com', role: 'view', avatar: 'EJ' },
]

const SAMPLE_PROVIDERS: Provider[] = [
  { id: 'p1', name: 'Dr. Rajesh Patel', specialty: 'Cardiology', access: ['Lab Results', 'Visit Notes'], expiry: 'Mar 30, 2026' },
  { id: 'p2', name: 'Dr. Lisa Chen', specialty: 'Primary Care', access: ['All Documents'], expiry: 'Jun 15, 2026' },
]

export default function AccessSettingsSection({ showSample, onActiveAgent }: AccessSettingsSectionProps) {
  const [family, setFamily] = useState<FamilyMember[]>(showSample ? SAMPLE_FAMILY : [])
  const [providers, setProviders] = useState<Provider[]>(showSample ? SAMPLE_PROVIDERS : [])
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', role: 'view' })
  const [providerForm, setProviderForm] = useState({ name: '', specialty: '', documents: 'all', expiry: '' })
  const [loading, setLoading] = useState(false)
  const [actionResult, setActionResult] = useState<AccessResponse | null>(null)
  const [exportFiles, setExportFiles] = useState<{ file_url: string }[]>([])
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const callAccessAgent = async (actionDesc: string) => {
    setLoading(true)
    setActionResult(null)
    setStatusMessage(null)
    setErrorMessage(null)
    onActiveAgent(ACCESS_AGENT_ID)
    try {
      const result: AIAgentResponse = await callAIAgent(actionDesc, ACCESS_AGENT_ID)
      if (result?.success) {
        const data = result?.response?.result
        const response: AccessResponse = {
          action_performed: data?.action_performed ?? '',
          permission_details: data?.permission_details ?? '',
          affected_users: data?.affected_users ?? '',
          access_summary: data?.access_summary ?? '',
          export_status: data?.export_status ?? '',
          audit_entry: data?.audit_entry ?? '',
          confirmation_message: data?.confirmation_message ?? '',
        }
        setActionResult(response)
        setStatusMessage(response.confirmation_message || 'Action completed successfully.')

        // Check for file outputs
        const files = result?.module_outputs?.artifact_files
        if (Array.isArray(files) && files.length > 0) {
          setExportFiles(files)
        }
      } else {
        setErrorMessage(result?.response?.message ?? 'Action failed. Please try again.')
      }
    } catch (err: any) {
      setErrorMessage(err?.message ?? 'An error occurred.')
    } finally {
      setLoading(false)
      onActiveAgent(null)
    }
  }

  const handleInviteMember = () => {
    if (!inviteForm.name || !inviteForm.email) return
    callAccessAgent(`Invite family member ${inviteForm.name} (${inviteForm.email}) with ${inviteForm.role} permission level to the health vault`)
    setFamily(prev => [...prev, { id: `f-${Date.now()}`, name: inviteForm.name, email: inviteForm.email, role: inviteForm.role, avatar: inviteForm.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() }])
    setInviteForm({ name: '', email: '', role: 'view' })
  }

  const handleShareWithProvider = () => {
    if (!providerForm.name || !providerForm.specialty) return
    callAccessAgent(`Grant healthcare provider ${providerForm.name} (${providerForm.specialty}) access to ${providerForm.documents === 'all' ? 'all documents' : providerForm.documents} until ${providerForm.expiry || 'further notice'}`)
    setProviders(prev => [...prev, { id: `p-${Date.now()}`, name: providerForm.name, specialty: providerForm.specialty, access: [providerForm.documents === 'all' ? 'All Documents' : providerForm.documents], expiry: providerForm.expiry || 'Ongoing' }])
    setProviderForm({ name: '', specialty: '', documents: 'all', expiry: '' })
  }

  const handleExportVault = () => {
    callAccessAgent('Generate full vault export backup including all health documents, organized by category and family member')
  }

  const roleColors: Record<string, string> = {
    admin: 'bg-purple-100 text-purple-700 border-purple-200',
    upload: 'bg-blue-100 text-blue-700 border-blue-200',
    view: 'bg-secondary text-secondary-foreground',
  }

  return (
    <div className="space-y-6">
      {/* Status Messages */}
      {statusMessage && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm">
          <FiCheck className="h-5 w-5 flex-shrink-0" />
          <span>{statusMessage}</span>
          <button onClick={() => setStatusMessage(null)} className="ml-auto text-primary/60 hover:text-primary"><FiRefreshCw className="h-3 w-3" /></button>
        </div>
      )}
      {errorMessage && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
          <FiAlertTriangle className="h-5 w-5 flex-shrink-0" />
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} className="ml-auto text-destructive/60 hover:text-destructive"><FiRefreshCw className="h-3 w-3" /></button>
        </div>
      )}

      <Tabs defaultValue="family" className="w-full">
        <TabsList className="bg-secondary/60 rounded-xl p-1">
          <TabsTrigger value="family" className="rounded-lg gap-1.5 data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <FiUser className="h-3.5 w-3.5" /> Family Members
          </TabsTrigger>
          <TabsTrigger value="providers" className="rounded-lg gap-1.5 data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <FiShield className="h-3.5 w-3.5" /> Healthcare Providers
          </TabsTrigger>
          <TabsTrigger value="export" className="rounded-lg gap-1.5 data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <FiDownload className="h-3.5 w-3.5" /> Export / Backup
          </TabsTrigger>
        </TabsList>

        {/* Family Members */}
        <TabsContent value="family" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Invite Form */}
            <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-base tracking-tight flex items-center gap-2">
                  <FiUserPlus className="h-4 w-4 text-primary" /> Invite Family Member
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs">Full Name</Label>
                  <Input placeholder="Jane Doe" value={inviteForm.name} onChange={(e) => setInviteForm(prev => ({ ...prev, name: e.target.value }))} className="rounded-xl bg-secondary/30 border-0 mt-1" />
                </div>
                <div>
                  <Label className="text-xs">Email Address</Label>
                  <Input type="email" placeholder="jane@email.com" value={inviteForm.email} onChange={(e) => setInviteForm(prev => ({ ...prev, email: e.target.value }))} className="rounded-xl bg-secondary/30 border-0 mt-1" />
                </div>
                <div>
                  <Label className="text-xs">Permission Level</Label>
                  <Select value={inviteForm.role} onValueChange={(v) => setInviteForm(prev => ({ ...prev, role: v }))}>
                    <SelectTrigger className="rounded-xl bg-secondary/30 border-0 mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="view">View Only</SelectItem>
                      <SelectItem value="upload">Upload & View</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleInviteMember} disabled={!inviteForm.name || !inviteForm.email || loading} className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                  {loading ? <FiRefreshCw className="h-4 w-4 animate-spin" /> : <FiUserPlus className="h-4 w-4" />}
                  Send Invite
                </Button>
              </CardContent>
            </Card>

            {/* Member List */}
            <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-base tracking-tight">Members ({family.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {family.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FiUser className="h-8 w-8 mx-auto mb-2 opacity-30" />
                    <p className="text-xs">No family members added yet</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[260px]">
                    <div className="space-y-2">
                      {family.map(member => (
                        <div key={member.id} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/40 hover:bg-secondary/60 transition-colors">
                          <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">{member.avatar}</div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{member.name}</p>
                            <p className="text-[10px] text-muted-foreground truncate">{member.email}</p>
                          </div>
                          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${roleColors[member.role] ?? ''}`}>{member.role}</Badge>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Healthcare Providers */}
        <TabsContent value="providers" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Share Form */}
            <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-base tracking-tight flex items-center gap-2">
                  <FiShare2 className="h-4 w-4 text-primary" /> Share with Provider
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs">Provider Name</Label>
                  <Input placeholder="Dr. Smith" value={providerForm.name} onChange={(e) => setProviderForm(prev => ({ ...prev, name: e.target.value }))} className="rounded-xl bg-secondary/30 border-0 mt-1" />
                </div>
                <div>
                  <Label className="text-xs">Specialty</Label>
                  <Input placeholder="Cardiology" value={providerForm.specialty} onChange={(e) => setProviderForm(prev => ({ ...prev, specialty: e.target.value }))} className="rounded-xl bg-secondary/30 border-0 mt-1" />
                </div>
                <div>
                  <Label className="text-xs">Document Access</Label>
                  <Select value={providerForm.documents} onValueChange={(v) => setProviderForm(prev => ({ ...prev, documents: v }))}>
                    <SelectTrigger className="rounded-xl bg-secondary/30 border-0 mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Documents</SelectItem>
                      <SelectItem value="Lab Results">Lab Results Only</SelectItem>
                      <SelectItem value="Visit Notes">Visit Notes Only</SelectItem>
                      <SelectItem value="Prescriptions">Prescriptions Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs">Access Expires</Label>
                  <Input type="date" value={providerForm.expiry} onChange={(e) => setProviderForm(prev => ({ ...prev, expiry: e.target.value }))} className="rounded-xl bg-secondary/30 border-0 mt-1" />
                </div>
                <Button onClick={handleShareWithProvider} disabled={!providerForm.name || !providerForm.specialty || loading} className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                  {loading ? <FiRefreshCw className="h-4 w-4 animate-spin" /> : <FiShare2 className="h-4 w-4" />}
                  Grant Access
                </Button>
              </CardContent>
            </Card>

            {/* Provider List */}
            <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-base tracking-tight">Providers ({providers.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {providers.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FiShield className="h-8 w-8 mx-auto mb-2 opacity-30" />
                    <p className="text-xs">No providers have access</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[280px]">
                    <div className="space-y-3">
                      {providers.map(provider => (
                        <div key={provider.id} className="p-3 rounded-xl bg-secondary/40">
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <p className="text-sm font-medium">{provider.name}</p>
                              <p className="text-[10px] text-muted-foreground">{provider.specialty}</p>
                            </div>
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-primary/30 text-primary">
                              <FiClock className="h-3 w-3 mr-1" /> {provider.expiry}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {Array.isArray(provider.access) && provider.access.map((doc, i) => (
                              <Badge key={i} variant="secondary" className="text-[10px] px-1.5 py-0">{doc}</Badge>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Export / Backup */}
        <TabsContent value="export" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-base tracking-tight flex items-center gap-2">
                  <FiDownload className="h-4 w-4 text-primary" /> Full Vault Export
                </CardTitle>
                <CardDescription className="text-xs">Export all documents as a backup package</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button onClick={handleExportVault} disabled={loading} className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                  {loading ? <FiRefreshCw className="h-4 w-4 animate-spin" /> : <FiDownload className="h-4 w-4" />}
                  Generate Export
                </Button>

                {/* Export Files */}
                {exportFiles.length > 0 && (
                  <div className="space-y-2 mt-3">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Download Files</p>
                    {exportFiles.map((file, i) => (
                      <a key={i} href={file.file_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2.5 rounded-xl bg-primary/5 border border-primary/10 hover:bg-primary/10 transition-colors">
                        <FiDownload className="h-4 w-4 text-primary" />
                        <span className="text-xs font-medium text-primary truncate">Export File {i + 1}</span>
                        <FiExternalLink className="h-3 w-3 text-primary/60 ml-auto" />
                      </a>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Action Result */}
            {actionResult && (
              <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-md">
                <CardHeader className="pb-3">
                  <CardTitle className="font-serif text-base tracking-tight">Action Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {actionResult.action_performed && (
                    <div className="p-3 rounded-xl bg-secondary/40">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase">Action</p>
                      <p className="text-sm mt-0.5">{actionResult.action_performed}</p>
                    </div>
                  )}
                  {actionResult.permission_details && (
                    <div className="p-3 rounded-xl bg-secondary/40">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase">Permissions</p>
                      <p className="text-sm mt-0.5">{actionResult.permission_details}</p>
                    </div>
                  )}
                  {actionResult.affected_users && (
                    <div className="p-3 rounded-xl bg-secondary/40">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase">Affected Users</p>
                      <p className="text-sm mt-0.5">{actionResult.affected_users}</p>
                    </div>
                  )}
                  {actionResult.access_summary && (
                    <div className="p-3 rounded-xl bg-secondary/40">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase">Access Summary</p>
                      <p className="text-sm mt-0.5">{actionResult.access_summary}</p>
                    </div>
                  )}
                  {actionResult.export_status && (
                    <div className="p-3 rounded-xl bg-secondary/40">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase">Export Status</p>
                      <p className="text-sm mt-0.5">{actionResult.export_status}</p>
                    </div>
                  )}
                  {actionResult.audit_entry && (
                    <div className="p-3 rounded-xl bg-secondary/40">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase">Audit Log</p>
                      <p className="text-xs mt-0.5 text-muted-foreground">{actionResult.audit_entry}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
