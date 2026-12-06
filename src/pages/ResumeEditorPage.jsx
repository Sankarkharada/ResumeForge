import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Eye, FileEdit, ListChecks, Minus, Palette, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { useResumeStore } from '@/store/resumeStore'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useAutoSave } from '@/hooks/useAutoSave'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import EditorToolbar from '@/components/editor/EditorToolbar'
import ContentPanel from '@/components/editor/ContentPanel'
import DesignPanel from '@/components/editor/DesignPanel'
import AtsPanel from '@/components/editor/AtsPanel'
import { Tabs } from '@/components/ui/Tabs'
import { Button, buttonClass } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/Dialog'
import EmptyState from '@/components/common/EmptyState'
import { PreviewViewport } from '@/preview/ResumePreview'
import { downloadResumePdf, openPdfForPrint } from '@/utils/pdfGenerator'
import { serializeResume } from '@/utils/resumeValidator'
import { downloadBlob, slugify } from '@/lib/utils'
import { getTemplate } from '@/data/templates'

const TABS = [
  { id: 'content', label: 'Content', icon: FileEdit },
  { id: 'design', label: 'Design', icon: Palette },
  { id: 'ats', label: 'Checklist', icon: ListChecks },
]

export default function ResumeEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const resume = useResumeStore((s) => s.resumes[id])
  const { renameResume, touch, duplicateResume, deleteResume, setTemplate } = useResumeStore.getState()

  const [tab, setTab] = useState('content')
  const [openKey, setOpenKey] = useLocalStorage('rf-open-section', 'personal')
  const [mobileView, setMobileView] = useState('edit')
  const [zoom, setZoom] = useState(1)
  const [pageCount, setPageCount] = useState(1)
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const status = useAutoSave(resume?.updatedAt)

  useEffect(() => {
    document.title = resume ? `${resume.name} - ResumeForge` : 'ResumeForge'
  }, [resume])

  const save = useCallback(() => {
    touch(id)
    toast.success('Saved. Changes are also saved automatically.', { id: 'manual-save' })
  }, [id, touch])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        save()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [save])

  if (!resume) {
    return (
      <div className="container py-20">
        <EmptyState title="Resume not found" description="It may have been deleted, or it was created in a different browser.">
          <Link to="/dashboard" className={buttonClass('primary')}>Go to my resumes</Link>
        </EmptyState>
      </div>
    )
  }

  const run = async (fn, successMessage) => {
    setBusy(true)
    try {
      await fn()
      if (successMessage) toast.success(successMessage)
    } catch (err) {
      console.error(err)
      toast.error(err.message || 'Something went wrong while creating the PDF.')
    } finally {
      setBusy(false)
    }
  }

  const exportJson = () => {
    downloadBlob(new Blob([serializeResume(resume)], { type: 'application/json' }), `${slugify(resume.name)}.resumeforge.json`)
    toast.success('Exported resume data as JSON')
  }

  const jump = (section) => {
    if (section === 'design') {
      setTab('design')
      return
    }
    setTab('content')
    setOpenKey(section)
    setMobileView('edit')
  }

  const showPreview = isDesktop || mobileView === 'preview'
  const showEditor = isDesktop || mobileView === 'edit'

  return (
    <div className="flex h-[100dvh] flex-col">
      <EditorToolbar
        resume={resume}
        status={status}
        busy={busy}
        onRename={(name) => renameResume(id, name)}
        onSave={save}
        onDownload={() => run(() => downloadResumePdf(resume), 'PDF downloaded')}
        onPrint={() => run(() => openPdfForPrint(resume), 'PDF opened. Press Ctrl+P to print.')}
        onExport={exportJson}
        onDuplicate={() => {
          const copy = duplicateResume(id)
          if (copy) {
            toast.success('Duplicated resume')
            navigate(`/editor/${copy}`)
          }
        }}
        onDelete={() => setConfirmDelete(true)}
        onImported={(newId) => navigate(`/editor/${newId}`)}
      />

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(380px,520px)_1fr]">
        {showEditor && (
          <div className="flex min-h-0 flex-col border-r bg-background">
            <div className="p-3">
              <Tabs tabs={TABS} value={tab} onChange={setTab} label="Editor sections" />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-24 lg:pb-6">
              {tab === 'content' && <ContentPanel resume={resume} openKey={openKey} onOpenChange={setOpenKey} />}
              {tab === 'design' && <DesignPanel resume={resume} />}
              {tab === 'ats' && (
                <AtsPanel
                  resume={resume}
                  onJump={jump}
                  onUseTemplate={(tid) => {
                    setTemplate(id, tid)
                    toast.success(`Switched to ${getTemplate(tid).name}. Your content is unchanged.`)
                  }}
                />
              )}
            </div>
          </div>
        )}

        {showPreview && (
          <div className="flex min-h-0 flex-col bg-muted/60">
            <div className="flex h-11 shrink-0 items-center justify-between border-b px-3 text-sm">
              <span className="text-muted-foreground" aria-live="polite">
                {getTemplate(resume.templateId).name} &middot; {pageCount} {pageCount === 1 ? 'page' : 'pages'} &middot; A4
              </span>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))}>
                  <Minus className="h-4 w-4" />
                </Button>
                <button type="button" onClick={() => setZoom(1)} className="w-12 text-center text-xs tabular-nums hover:underline" aria-label="Fit to width">
                  {zoom === 1 ? 'Fit' : `${Math.round(zoom * 100)}%`}
                </button>
                <Button variant="ghost" size="icon" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(2, +(z + 0.25).toFixed(2)))}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <PreviewViewport resume={resume} zoom={zoom} onPages={setPageCount} className="min-h-0 flex-1 px-3 pb-24 pt-4 lg:pb-6" />
          </div>
        )}
      </div>

      {!isDesktop && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-2 backdrop-blur">
          <Tabs
            label="Editor or preview"
            value={mobileView}
            onChange={setMobileView}
            tabs={[
              { id: 'edit', label: 'Edit', icon: FileEdit },
              { id: 'preview', label: 'Preview', icon: Eye },
            ]}
          />
        </div>
      )}

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteResume(id)
          toast.success('Resume deleted')
          navigate('/dashboard')
        }}
        title="Delete this resume?"
        description={`"${resume.name}" will be permanently removed from this browser. Export it as JSON first if you want a backup.`}
        confirmLabel="Delete resume"
        danger
      />
    </div>
  )
}
