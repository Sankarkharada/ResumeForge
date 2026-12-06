import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { toast } from 'sonner'
import { TEMPLATE_LIST, getTemplate } from '@/data/templates'
import { createBlankResume } from '@/data/defaultResume'
import { createDemoData } from '@/data/demoResume'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import NewResumeDialog from '@/components/dashboard/NewResumeDialog'
import { ResumeThumbnail } from '@/preview/ResumeThumbnail'
import { PreviewViewport } from '@/preview/ResumePreview'
import { useResumeStore } from '@/store/resumeStore'

export default function TemplatesPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const targetId = params.get('resume')
  const target = useResumeStore((s) => (targetId ? s.resumes[targetId] : undefined))
  const createResume = useResumeStore((s) => s.createResume)
  const setTemplate = useResumeStore((s) => s.setTemplate)
  const [preview, setPreview] = useState(null)
  const [creatingWith, setCreatingWith] = useState(null)

  useEffect(() => {
    document.title = 'Resume templates - ResumeForge'
  }, [])

  const sampleData = useMemo(() => createDemoData(), [])
  const samples = useMemo(
    () => Object.fromEntries(TEMPLATE_LIST.map((t) => [t.id, createBlankResume({ name: t.name, templateId: t.id, data: sampleData })])),
    [sampleData],
  )

  const select = (tid) => {
    if (target) {
      setTemplate(target.id, tid)
      toast.success(`Switched to ${getTemplate(tid).name}. Your content is unchanged.`)
      navigate(`/editor/${target.id}`)
    } else {
      setCreatingWith(tid)
    }
  }

  return (
    <div className="container py-10">
      <h1 className="font-display text-3xl font-bold tracking-tight">Resume templates</h1>
      <p className="mt-1 max-w-2xl text-muted-foreground">
        {target ? `Choose a template for "${target.name}". Your content stays exactly as it is.` : 'Eight layouts, one set of data. Switch any time without retyping anything.'}
      </p>

      <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {TEMPLATE_LIST.map((t) => (
          <li key={t.id} className="flex flex-col">
            <button type="button" onClick={() => setPreview(t)} aria-label={`Preview ${t.name}`} className="rounded-xl border bg-muted/60 p-3 text-left transition-shadow hover:shadow-soft">
              <ResumeThumbnail resume={samples[t.id]} className="rounded shadow-sheet" />
            </button>
            <h2 className="mt-3 font-display font-semibold">{t.name}</h2>
            <p className="mt-1 flex-1 text-sm text-muted-foreground">{t.description}</p>
            <p className="mt-2 text-xs text-muted-foreground">{t.tags.join(', ')}</p>
            <div className="mt-3 flex gap-2">
              <Button size="sm" className="flex-1" onClick={() => select(t.id)}>
                {target ? 'Use template' : 'Select template'}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setPreview(t)}>
                <Eye className="h-4 w-4" aria-hidden="true" /> Preview
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <Dialog open={!!preview} onClose={() => setPreview(null)} title={preview ? preview.name : ''} description={preview?.description} className="max-w-3xl">
        {preview && (
          <>
            <PreviewViewport resume={samples[preview.id]} className="max-h-[65vh] rounded-lg bg-muted/60 py-4" />
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setPreview(null)}>Close</Button>
              <Button onClick={() => { const t = preview.id; setPreview(null); select(t) }}>{target ? 'Use template' : 'Select template'}</Button>
            </div>
          </>
        )}
      </Dialog>

      <NewResumeDialog
        open={!!creatingWith}
        defaultTemplate={creatingWith || 'modern'}
        onClose={() => setCreatingWith(null)}
        onCreate={(opts) => {
          const id = createResume(opts)
          setCreatingWith(null)
          navigate(`/editor/${id}`)
        }}
      />
    </div>
  )
}
