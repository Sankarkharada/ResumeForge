import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FilePlus2, FileText, Plus, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import EmptyState from '@/components/common/EmptyState'
import ImportButton from '@/components/common/ImportButton'
import ResumeCard from '@/components/dashboard/ResumeCard'
import NewResumeDialog from '@/components/dashboard/NewResumeDialog'
import { useResumeStore } from '@/store/resumeStore'
import { useTick } from '@/hooks/useTick'

export default function DashboardPage() {
  const navigate = useNavigate()
  const resumes = useResumeStore((s) => s.resumes)
  const createResume = useResumeStore((s) => s.createResume)
  const [creating, setCreating] = useState(false)
  const now = useTick()
  const list = useMemo(() => Object.values(resumes).sort((a, b) => b.updatedAt - a.updatedAt), [resumes])

  useEffect(() => {
    document.title = 'My resumes - ResumeForge'
  }, [])

  const create = (opts) => {
    const id = createResume(opts)
    setCreating(false)
    navigate(`/editor/${id}`)
  }

  return (
    <div className="container py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">My resumes</h1>
          <p className="mt-1 text-muted-foreground">Everything is saved in this browser. Nothing is uploaded.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ImportButton onImported={(id) => navigate(`/editor/${id}`)} />
          <Button onClick={() => setCreating(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> New resume
          </Button>
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={FileText} title="No resumes yet" description="Start from a blank page or load sample content to see how the templates look.">
          <Button onClick={() => setCreating(true)}>
            <FilePlus2 className="h-4 w-4" aria-hidden="true" /> Create your first resume
          </Button>
          <Button variant="secondary" onClick={() => create({ name: 'Sample resume', templateId: 'modern', sample: true })}>
            <Sparkles className="h-4 w-4" aria-hidden="true" /> Try a sample resume
          </Button>
        </EmptyState>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((r) => (
            <li key={r.id}>
              <ResumeCard resume={r} now={now} />
            </li>
          ))}
        </ul>
      )}

      <NewResumeDialog open={creating} onClose={() => setCreating(false)} onCreate={create} />
    </div>
  )
}
