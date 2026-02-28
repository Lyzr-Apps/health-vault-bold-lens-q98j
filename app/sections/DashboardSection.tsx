'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { FiFile, FiUser, FiAlertTriangle, FiDatabase, FiUpload, FiMessageCircle, FiDownload, FiActivity, FiHeart, FiClock, FiCheck, FiFolder, FiCalendar, FiStar } from 'react-icons/fi'

interface DashboardSectionProps {
  showSample: boolean
  onNavigate: (section: string) => void
}

const SAMPLE_TIMELINE = [
  { id: 1, date: 'Feb 25, 2026', title: 'Blood Panel Results', type: 'Lab Results', status: 'normal', icon: FiActivity },
  { id: 2, date: 'Feb 18, 2026', title: 'Cardiology Follow-up', type: 'Visit Notes', status: 'flagged', icon: FiHeart },
  { id: 3, date: 'Feb 10, 2026', title: 'Prescription Renewal', type: 'Prescription', status: 'normal', icon: FiFile },
  { id: 4, date: 'Jan 30, 2026', title: 'Annual Physical Exam', type: 'Visit Notes', status: 'normal', icon: FiCalendar },
  { id: 5, date: 'Jan 15, 2026', title: 'Allergy Test Results', type: 'Lab Results', status: 'flagged', icon: FiAlertTriangle },
]

const SAMPLE_UPLOADS = [
  { id: 1, name: 'blood_panel_feb2026.pdf', category: 'Lab Results', status: 'Processed', date: 'Feb 25, 2026' },
  { id: 2, name: 'cardio_notes.pdf', category: 'Visit Notes', status: 'Processed', date: 'Feb 18, 2026' },
  { id: 3, name: 'rx_metformin.jpg', category: 'Prescription', status: 'Processing', date: 'Feb 28, 2026' },
]

const SAMPLE_ALERTS = [
  { id: 1, type: 'warning', message: 'Elevated cholesterol (LDL: 165 mg/dL) flagged in latest labs' },
  { id: 2, type: 'info', message: 'Metformin prescription renewal due in 5 days' },
]

export default function DashboardSection({ showSample, onNavigate }: DashboardSectionProps) {
  const stats = showSample
    ? [
        { label: 'Total Documents', value: 47, icon: FiFile, color: 'text-primary' },
        { label: 'Family Members', value: 4, icon: FiUser, color: 'text-blue-600' },
        { label: 'Pending Alerts', value: 2, icon: FiAlertTriangle, color: 'text-amber-500' },
        { label: 'Storage Used', value: '1.2 GB', icon: FiDatabase, color: 'text-purple-600' },
      ]
    : [
        { label: 'Total Documents', value: 0, icon: FiFile, color: 'text-primary' },
        { label: 'Family Members', value: 0, icon: FiUser, color: 'text-blue-600' },
        { label: 'Pending Alerts', value: 0, icon: FiAlertTriangle, color: 'text-amber-500' },
        { label: 'Storage Used', value: '0 GB', icon: FiDatabase, color: 'text-purple-600' },
      ]

  const timeline = showSample ? SAMPLE_TIMELINE : []
  const uploads = showSample ? SAMPLE_UPLOADS : []
  const alerts = showSample ? SAMPLE_ALERTS : []

  return (
    <div className="space-y-6">
      {/* Alert Banner */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm ${alert.type === 'warning' ? 'bg-amber-50 border border-amber-200 text-amber-800' : 'bg-blue-50 border border-blue-200 text-blue-800'}`}
            >
              {alert.type === 'warning' ? (
                <FiAlertTriangle className="h-4 w-4 flex-shrink-0" />
              ) : (
                <FiClock className="h-4 w-4 flex-shrink-0" />
              )}
              <span>{alert.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-md">
            <CardContent className="pt-5 pb-4 px-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground tracking-tight">{stat.label}</p>
                  <p className="text-2xl font-serif font-bold tracking-tight mt-1">{stat.value}</p>
                </div>
                <div className={`p-2.5 rounded-xl bg-secondary ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => onNavigate('upload')} className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl gap-2">
          <FiUpload className="h-4 w-4" /> Upload New
        </Button>
        <Button onClick={() => onNavigate('chat')} variant="outline" className="rounded-xl gap-2 border-primary/20 hover:bg-primary/5">
          <FiMessageCircle className="h-4 w-4" /> Open Chat
        </Button>
        <Button onClick={() => onNavigate('access')} variant="outline" className="rounded-xl gap-2 border-primary/20 hover:bg-primary/5">
          <FiDownload className="h-4 w-4" /> Export Vault
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Health Timeline */}
        <div className="lg:col-span-3">
          <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-lg tracking-tight flex items-center gap-2">
                <FiActivity className="h-5 w-5 text-primary" />
                Health Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              {timeline.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <FiActivity className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No health events yet. Upload documents to build your timeline.</p>
                </div>
              ) : (
                <ScrollArea className="h-[340px] pr-3">
                  <div className="relative">
                    <div className="absolute left-[18px] top-2 bottom-2 w-px bg-border" />
                    <div className="space-y-4">
                      {timeline.map((event) => (
                        <div key={event.id} className="flex gap-4 relative">
                          <div className={`relative z-10 flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${event.status === 'flagged' ? 'bg-amber-100 text-amber-600' : 'bg-primary/10 text-primary'}`}>
                            <event.icon className="h-4 w-4" />
                          </div>
                          <div className="flex-1 pb-4">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-semibold tracking-tight">{event.title}</p>
                              {event.status === 'flagged' && (
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-amber-300 text-amber-600 bg-amber-50">Flagged</Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5">
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{event.type}</Badge>
                              <span className="text-xs text-muted-foreground">{event.date}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Uploads */}
        <div className="lg:col-span-2">
          <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-lg tracking-tight flex items-center gap-2">
                <FiClock className="h-5 w-5 text-primary" />
                Recent Uploads
              </CardTitle>
            </CardHeader>
            <CardContent>
              {uploads.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <FiUpload className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No uploads yet. Get started by uploading a document.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {uploads.map((upload) => (
                    <div key={upload.id} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <FiFile className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium tracking-tight truncate">{upload.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{upload.category}</Badge>
                          <span className="text-[10px] text-muted-foreground">{upload.date}</span>
                        </div>
                      </div>
                      <Badge variant={upload.status === 'Processed' ? 'default' : 'outline'} className={`text-[10px] ${upload.status === 'Processed' ? 'bg-primary/10 text-primary border-primary/20' : 'border-amber-300 text-amber-600'}`}>
                        {upload.status === 'Processed' ? <FiCheck className="h-3 w-3 mr-1" /> : <FiClock className="h-3 w-3 mr-1 animate-spin" />}
                        {upload.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
