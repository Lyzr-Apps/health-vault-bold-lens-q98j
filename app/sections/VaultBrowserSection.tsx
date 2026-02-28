'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { FiFolder, FiFile, FiChevronRight, FiChevronDown, FiSearch, FiFilter, FiGrid, FiList, FiCalendar, FiUser, FiEye, FiX } from 'react-icons/fi'

interface VaultBrowserSectionProps {
  showSample: boolean
}

interface FolderNode {
  id: string
  name: string
  children?: FolderNode[]
  files?: DocItem[]
}

interface DocItem {
  id: string
  name: string
  category: string
  date: string
  member: string
  summary: string
  type: string
}

const SAMPLE_FOLDERS: FolderNode[] = [
  {
    id: 'root', name: 'Health Records', children: [
      {
        id: 'labs', name: 'Lab Results', files: [
          { id: 'd1', name: 'blood_panel_feb2026.pdf', category: 'Blood Work', date: 'Feb 25, 2026', member: 'John', summary: 'CBC with differential. LDL elevated at 165 mg/dL.', type: 'Lab Results' },
          { id: 'd2', name: 'lipid_panel_dec2025.pdf', category: 'Blood Work', date: 'Dec 10, 2025', member: 'John', summary: 'Lipid panel showing borderline LDL levels.', type: 'Lab Results' },
          { id: 'd3', name: 'allergy_test_jan2026.pdf', category: 'Allergy', date: 'Jan 15, 2026', member: 'Sarah', summary: 'IgE panel for environmental and food allergens.', type: 'Lab Results' },
        ]
      },
      {
        id: 'visits', name: 'Visit Notes', files: [
          { id: 'd4', name: 'cardio_followup_feb2026.pdf', category: 'Cardiology', date: 'Feb 18, 2026', member: 'John', summary: 'Follow-up visit for hypertension management. BP 128/82.', type: 'Visit Notes' },
          { id: 'd5', name: 'annual_physical_jan2026.pdf', category: 'General', date: 'Jan 30, 2026', member: 'John', summary: 'Annual physical examination. All systems reviewed.', type: 'Visit Notes' },
        ]
      },
      {
        id: 'rx', name: 'Prescriptions', files: [
          { id: 'd6', name: 'rx_metformin_feb2026.jpg', category: 'Medication', date: 'Feb 20, 2026', member: 'John', summary: 'Metformin 500mg, twice daily with meals.', type: 'Prescription' },
        ]
      },
      {
        id: 'imaging', name: 'Imaging', files: [
          { id: 'd7', name: 'chest_xray_nov2025.pdf', category: 'Radiology', date: 'Nov 5, 2025', member: 'John', summary: 'Chest X-ray PA view. No acute cardiopulmonary findings.', type: 'Imaging' },
        ]
      }
    ]
  }
]

export default function VaultBrowserSection({ showSample }: VaultBrowserSectionProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['root', 'labs']))
  const [selectedFolder, setSelectedFolder] = useState<string>('labs')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterMember, setFilterMember] = useState<string>('all')
  const [filterType, setFilterType] = useState<string>('all')
  const [selectedDoc, setSelectedDoc] = useState<DocItem | null>(null)

  const folders = showSample ? SAMPLE_FOLDERS : []

  const toggleFolder = (id: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    setSelectedFolder(id)
  }

  const getFilesForFolder = (nodes: FolderNode[], targetId: string): DocItem[] => {
    for (const node of nodes) {
      if (node.id === targetId) return node.files ?? []
      if (node.children) {
        const found = getFilesForFolder(node.children, targetId)
        if (found.length > 0) return found
      }
    }
    return []
  }

  const getAllFiles = (nodes: FolderNode[]): DocItem[] => {
    const all: DocItem[] = []
    for (const node of nodes) {
      if (node.files) all.push(...node.files)
      if (node.children) all.push(...getAllFiles(node.children))
    }
    return all
  }

  const currentFiles = selectedFolder ? getFilesForFolder(folders, selectedFolder) : getAllFiles(folders)

  const filteredFiles = currentFiles.filter(f => {
    const matchSearch = !searchQuery || f.name.toLowerCase().includes(searchQuery.toLowerCase()) || f.summary.toLowerCase().includes(searchQuery.toLowerCase())
    const matchMember = filterMember === 'all' || f.member === filterMember
    const matchType = filterType === 'all' || f.type === filterType
    return matchSearch && matchMember && matchType
  })

  function renderFolderTree(nodes: FolderNode[], depth: number = 0) {
    return nodes.map(node => (
      <div key={node.id}>
        <button
          onClick={() => toggleFolder(node.id)}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-colors hover:bg-secondary/70 ${selectedFolder === node.id ? 'bg-primary/10 text-primary font-medium' : 'text-foreground'}`}
          style={{ paddingLeft: `${12 + depth * 16}px` }}
        >
          {node.children ? (
            expandedFolders.has(node.id) ? <FiChevronDown className="h-3.5 w-3.5 flex-shrink-0" /> : <FiChevronRight className="h-3.5 w-3.5 flex-shrink-0" />
          ) : <div className="w-3.5" />}
          <FiFolder className="h-4 w-4 flex-shrink-0 text-primary/70" />
          <span className="truncate">{node.name}</span>
          {node.files && <Badge variant="secondary" className="ml-auto text-[10px] px-1.5 py-0">{node.files.length}</Badge>}
        </button>
        {node.children && expandedFolders.has(node.id) && renderFolderTree(node.children, depth + 1)}
      </div>
    ))
  }

  return (
    <div className="flex gap-6 h-[calc(100vh-180px)]">
      {/* Folder Tree */}
      <Card className="hidden md:flex flex-col w-64 flex-shrink-0 backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="font-serif text-base tracking-tight flex items-center gap-2">
            <FiFolder className="h-4 w-4 text-primary" /> Folders
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-2">
          <ScrollArea className="h-full">
            {folders.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <FiFolder className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-xs">No folders yet</p>
              </div>
            ) : (
              renderFolderTree(folders)
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Document Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Filter Bar */}
        <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-sm mb-4">
          <CardContent className="py-3 px-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-[200px] relative">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search documents..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 rounded-xl bg-secondary/30 border-0" />
              </div>
              <Select value={filterMember} onValueChange={setFilterMember}>
                <SelectTrigger className="w-36 rounded-xl bg-secondary/30 border-0">
                  <FiUser className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                  <SelectValue placeholder="Member" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Members</SelectItem>
                  <SelectItem value="John">John</SelectItem>
                  <SelectItem value="Sarah">Sarah</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-36 rounded-xl bg-secondary/30 border-0">
                  <FiFilter className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Lab Results">Lab Results</SelectItem>
                  <SelectItem value="Visit Notes">Visit Notes</SelectItem>
                  <SelectItem value="Prescription">Prescription</SelectItem>
                  <SelectItem value="Imaging">Imaging</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center gap-1 bg-secondary/30 rounded-xl p-0.5">
                <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'}`}>
                  <FiGrid className="h-4 w-4" />
                </button>
                <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'}`}>
                  <FiList className="h-4 w-4" />
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Documents */}
        <ScrollArea className="flex-1">
          {filteredFiles.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <FiFile className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p className="text-sm font-medium">No documents found</p>
              <p className="text-xs mt-1">{showSample ? 'Try adjusting your filters.' : 'Upload documents to get started.'}</p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredFiles.map(doc => (
                <Card key={doc.id} onClick={() => setSelectedDoc(doc)} className="cursor-pointer backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-200">
                  <CardContent className="pt-4 pb-4 px-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-primary/10">
                        <FiFile className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold tracking-tight truncate">{doc.name}</p>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{doc.category}</Badge>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0">{doc.member}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{doc.summary}</p>
                        <div className="flex items-center gap-1 mt-2 text-[10px] text-muted-foreground">
                          <FiCalendar className="h-3 w-3" /> {doc.date}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredFiles.map(doc => (
                <div key={doc.id} onClick={() => setSelectedDoc(doc)} className="flex items-center gap-4 p-3 rounded-xl bg-white/60 backdrop-blur-sm border border-white/20 hover:bg-white/80 cursor-pointer transition-colors">
                  <FiFile className="h-4 w-4 text-primary flex-shrink-0" />
                  <p className="text-sm font-medium flex-1 truncate">{doc.name}</p>
                  <Badge variant="secondary" className="text-[10px]">{doc.category}</Badge>
                  <span className="text-xs text-muted-foreground hidden sm:inline">{doc.member}</span>
                  <span className="text-xs text-muted-foreground hidden sm:inline">{doc.date}</span>
                  <FiEye className="h-4 w-4 text-muted-foreground" />
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Document Detail Modal */}
      {selectedDoc && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedDoc(null)}>
          <Card className="w-full max-w-lg backdrop-blur-[16px] bg-white/95 border border-white/30 shadow-2xl" onClick={e => e.stopPropagation()}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="font-serif text-lg tracking-tight">{selectedDoc.name}</CardTitle>
                <button onClick={() => setSelectedDoc(null)} className="p-1.5 rounded-lg hover:bg-secondary transition-colors">
                  <FiX className="h-4 w-4" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-secondary/50">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase">Category</p>
                  <p className="text-sm font-medium mt-0.5">{selectedDoc.category}</p>
                </div>
                <div className="p-3 rounded-xl bg-secondary/50">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase">Type</p>
                  <p className="text-sm font-medium mt-0.5">{selectedDoc.type}</p>
                </div>
                <div className="p-3 rounded-xl bg-secondary/50">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase">Member</p>
                  <p className="text-sm font-medium mt-0.5">{selectedDoc.member}</p>
                </div>
                <div className="p-3 rounded-xl bg-secondary/50">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase">Date</p>
                  <p className="text-sm font-medium mt-0.5">{selectedDoc.date}</p>
                </div>
              </div>
              <Separator />
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Extracted Summary</p>
                <p className="text-sm leading-relaxed">{selectedDoc.summary}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
