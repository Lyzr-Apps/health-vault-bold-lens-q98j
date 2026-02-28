'use client'

import React, { useState, useRef, useCallback } from 'react'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import { uploadAndTrainDocument } from '@/lib/ragKnowledgeBase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { FiUpload, FiFile, FiX, FiCheck, FiClock, FiAlertTriangle, FiFolder, FiActivity, FiHeart, FiDatabase, FiRefreshCw } from 'react-icons/fi'

const MANAGER_AGENT_ID = '69a28859d6fa89687c20afd1'
const RAG_ID = '69a2885ef572c99c0ffbe5cf'

interface ProcessingResult {
  processing_status?: string
  extracted_summary?: string
  document_type?: string
  category?: string
  folder_path?: string
  file_name?: string
  abnormal_flags?: string
  medications_found?: string
  related_documents?: string
  completion_message?: string
}

interface UploadSectionProps {
  showSample: boolean
  onActiveAgent: (id: string | null) => void
}

const SAMPLE_RESULT: ProcessingResult = {
  processing_status: 'Complete',
  extracted_summary: 'Complete blood count (CBC) with differential. All values within normal range except elevated LDL cholesterol at 165 mg/dL. HDL cholesterol at 52 mg/dL. Fasting glucose: 98 mg/dL.',
  document_type: 'Lab Results',
  category: 'Blood Work',
  folder_path: '/Health Records/Lab Results/2026/',
  file_name: 'blood_panel_feb2026.pdf',
  abnormal_flags: 'LDL Cholesterol: 165 mg/dL (High - reference range: <100 mg/dL)',
  medications_found: 'Metformin 500mg, Lisinopril 10mg',
  related_documents: 'blood_panel_jan2026.pdf, lipid_panel_dec2025.pdf',
  completion_message: 'Document processed successfully and stored in Health Records/Lab Results/2026/'
}

type PipelineStage = 'idle' | 'uploading' | 'extracting' | 'organizing' | 'storing' | 'training' | 'complete' | 'error'

export default function UploadSection({ showSample, onActiveAgent }: UploadSectionProps) {
  const [files, setFiles] = useState<File[]>([])
  const [dragActive, setDragActive] = useState(false)
  const [stage, setStage] = useState<PipelineStage>('idle')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ProcessingResult | null>(showSample ? SAMPLE_RESULT : null)
  const [error, setError] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true)
    else if (e.type === 'dragleave') setDragActive(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    const droppedFiles = Array.from(e.dataTransfer.files)
    if (droppedFiles.length > 0) setFiles(prev => [...prev, ...droppedFiles])
  }, [])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files ? Array.from(e.target.files) : []
    if (selected.length > 0) setFiles(prev => [...prev, ...selected])
  }, [])

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const processFiles = async () => {
    if (files.length === 0) return
    setError(null)
    setResult(null)
    setStatusMessage(null)

    try {
      // Stage 1: Upload files
      setStage('uploading')
      setProgress(15)
      onActiveAgent(MANAGER_AGENT_ID)
      const uploadResult = await uploadFiles(files)
      const assetIds = uploadResult?.asset_ids ?? uploadResult?.assets ?? []
      setProgress(30)

      // Stage 2: Extraction via Manager Agent
      setStage('extracting')
      setProgress(45)
      const message = `Process and organize this health document. Extract all medical information, categorize it, and store it properly. File: ${files.map(f => f.name).join(', ')}`
      const agentResult = await callAIAgent(message, MANAGER_AGENT_ID, { assets: Array.isArray(assetIds) ? assetIds : [] })

      // Stage 3: Organization
      setStage('organizing')
      setProgress(65)

      // Stage 4: Storage
      setStage('storing')
      setProgress(80)

      if (agentResult?.success) {
        const data = agentResult?.response?.result
        setResult({
          processing_status: data?.processing_status ?? 'Complete',
          extracted_summary: data?.extracted_summary ?? '',
          document_type: data?.document_type ?? '',
          category: data?.category ?? '',
          folder_path: data?.folder_path ?? '',
          file_name: data?.file_name ?? '',
          abnormal_flags: data?.abnormal_flags ?? '',
          medications_found: data?.medications_found ?? '',
          related_documents: data?.related_documents ?? '',
          completion_message: data?.completion_message ?? '',
        })

        // Stage 5: Train KB for applicable files
        setStage('training')
        setProgress(90)
        const trainableExtensions = ['.pdf', '.docx', '.txt', '.doc']
        for (const file of files) {
          const ext = file.name.toLowerCase().slice(file.name.lastIndexOf('.'))
          if (trainableExtensions.includes(ext)) {
            try {
              await uploadAndTrainDocument(RAG_ID, file)
            } catch {
              // KB training is optional, continue
            }
          }
        }

        setStage('complete')
        setProgress(100)
        setStatusMessage('Document processed and stored successfully!')
      } else {
        setError(agentResult?.response?.message ?? 'Processing failed. Please try again.')
        setStage('error')
      }
    } catch (err: any) {
      setError(err?.message ?? 'An error occurred during processing.')
      setStage('error')
    } finally {
      onActiveAgent(null)
    }
  }

  const reset = () => {
    setFiles([])
    setStage('idle')
    setProgress(0)
    setResult(null)
    setError(null)
    setStatusMessage(null)
  }

  const STAGES: { key: PipelineStage; label: string; icon: React.ElementType }[] = [
    { key: 'uploading', label: 'Uploading', icon: FiUpload },
    { key: 'extracting', label: 'Extraction', icon: FiActivity },
    { key: 'organizing', label: 'Organization', icon: FiFolder },
    { key: 'storing', label: 'Storage', icon: FiDatabase },
    { key: 'training', label: 'KB Training', icon: FiHeart },
  ]

  const stageIndex = STAGES.findIndex(s => s.key === stage)

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-md">
        <CardContent className="pt-6">
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`relative flex flex-col items-center justify-center p-10 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-300 ${dragActive ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-border hover:border-primary/40 hover:bg-secondary/30'}`}
          >
            <input ref={fileInputRef} type="file" multiple onChange={handleFileSelect} className="hidden" accept=".pdf,.docx,.doc,.txt,.jpg,.jpeg,.png,.heic" />
            <div className="p-4 rounded-2xl bg-primary/10 mb-4">
              <FiUpload className="h-8 w-8 text-primary" />
            </div>
            <p className="text-base font-semibold tracking-tight">Drop health documents here</p>
            <p className="text-sm text-muted-foreground mt-1">PDF, DOCX, TXT, JPG, PNG, HEIC</p>
            <p className="text-xs text-muted-foreground mt-2">Lab results, prescriptions, visit notes, imaging reports</p>
          </div>
        </CardContent>
      </Card>

      {/* File Queue */}
      {files.length > 0 && (
        <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-lg tracking-tight">Upload Queue ({files.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 mb-4">
              {files.map((file, i) => (
                <div key={`${file.name}-${i}`} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                  <FiFile className="h-4 w-4 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  {stage === 'idle' && (
                    <button onClick={(e) => { e.stopPropagation(); removeFile(i) }} className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                      <FiX className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {stage === 'idle' && (
              <Button onClick={processFiles} className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                <FiUpload className="h-4 w-4" /> Upload & Process
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Pipeline Progress */}
      {stage !== 'idle' && stage !== 'complete' && stage !== 'error' && (
        <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-lg tracking-tight">Processing Pipeline</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={progress} className="h-2 mb-5" />
            <div className="flex items-center justify-between">
              {STAGES.map((s, i) => {
                const isActive = s.key === stage
                const isDone = stageIndex > i
                return (
                  <div key={s.key} className="flex flex-col items-center gap-1.5">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${isDone ? 'bg-primary text-primary-foreground' : isActive ? 'bg-primary/20 text-primary animate-pulse' : 'bg-muted text-muted-foreground'}`}>
                      {isDone ? <FiCheck className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
                    </div>
                    <span className={`text-[10px] font-medium ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>{s.label}</span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
          <FiAlertTriangle className="h-5 w-5 flex-shrink-0" />
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={reset} className="ml-auto rounded-lg gap-1">
            <FiRefreshCw className="h-3 w-3" /> Retry
          </Button>
        </div>
      )}

      {/* Status */}
      {statusMessage && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm">
          <FiCheck className="h-5 w-5 flex-shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Results */}
      {result && (
        <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-md">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="font-serif text-lg tracking-tight flex items-center gap-2">
                <FiCheck className="h-5 w-5 text-primary" /> Processing Results
              </CardTitle>
              <Button variant="outline" size="sm" onClick={reset} className="rounded-lg gap-1">
                <FiRefreshCw className="h-3 w-3" /> New Upload
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Summary */}
            {result.extracted_summary && (
              <div className="p-4 rounded-xl bg-secondary/60">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Summary</p>
                <p className="text-sm leading-relaxed">{result.extracted_summary}</p>
              </div>
            )}

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {result.document_type && (
                <div className="p-3 rounded-xl bg-secondary/40">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase">Type</p>
                  <p className="text-sm font-medium mt-0.5">{result.document_type}</p>
                </div>
              )}
              {result.category && (
                <div className="p-3 rounded-xl bg-secondary/40">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase">Category</p>
                  <p className="text-sm font-medium mt-0.5">{result.category}</p>
                </div>
              )}
              {result.folder_path && (
                <div className="p-3 rounded-xl bg-secondary/40">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase">Folder</p>
                  <p className="text-sm font-medium mt-0.5 truncate">{result.folder_path}</p>
                </div>
              )}
              {result.file_name && (
                <div className="p-3 rounded-xl bg-secondary/40">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase">File</p>
                  <p className="text-sm font-medium mt-0.5 truncate">{result.file_name}</p>
                </div>
              )}
              {result.processing_status && (
                <div className="p-3 rounded-xl bg-secondary/40">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase">Status</p>
                  <Badge className="mt-0.5 bg-primary/10 text-primary border-primary/20 text-xs">{result.processing_status}</Badge>
                </div>
              )}
            </div>

            {/* Abnormal Flags */}
            {result.abnormal_flags && result.abnormal_flags !== 'None' && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <FiAlertTriangle className="h-3 w-3" /> Abnormal Values
                </p>
                <p className="text-sm text-amber-800">{result.abnormal_flags}</p>
              </div>
            )}

            {/* Medications */}
            {result.medications_found && (
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
                <p className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <FiHeart className="h-3 w-3" /> Medications Found
                </p>
                <p className="text-sm text-blue-800">{result.medications_found}</p>
              </div>
            )}

            {/* Related Documents */}
            {result.related_documents && (
              <div className="p-3 rounded-xl bg-secondary/40">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase">Related Documents</p>
                <p className="text-sm mt-0.5">{result.related_documents}</p>
              </div>
            )}

            {/* Completion Message */}
            {result.completion_message && (
              <div className="p-3 rounded-xl bg-primary/5 border border-primary/10">
                <p className="text-sm text-primary">{result.completion_message}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
