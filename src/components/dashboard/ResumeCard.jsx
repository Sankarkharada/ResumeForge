import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Copy, Download, FileJson, MoreHorizontal, Pencil, Trash2, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Menu, MenuItem } from '@/components/ui/Menu'
import { ConfirmDialog, PromptDialog } from '@/components/ui/Dialog'
import { ProgressBar } from '@/components/ui/Progress'
import { ResumeThumbnail } from '@/preview/ResumeThumbnail'
import { getCompletion } from '@/utils/atsChecker'
import { downloadResumePdf } from '@/utils/pdfGenerator'
import { serializeResume } from '@/utils/resumeValidator'
import { downloadBlob, slugify, timeAgo } from '@/lib/utils'
import { getTemplate } from '@/data/templates'
import { useResumeStore } from '@/store/resumeStore'

export default function ResumeCard({ resume, now }) {
  const navigate = useNavigate()
  const { renameResume, duplicateResume, deleteResume } = useResumeStore.getState()
  const [renaming, setRenaming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [busy, setBusy] = useState(false)
  const completion = getCompletion(resume)

  const pdf = async () => {
    setBusy(true)
    try {
      await downloadResumePdf(resume)
      toast.success('PDF downloaded')
    } catch (err) {
      console.error(err)
      toast.error('Could not create the PDF. Open the resume and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-soft">
      <Link to={`/editor/${resume.id}`} aria-label={`Edit ${resume.name}`} className="block border-b bg-muted/60 p-4">
        <ResumeThumbnail resume={resume} className="rounded-md shadow-sheet" />
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-display font-semibold">{resume.name}</h3>
            <p className="text-xs text-muted-foreground">
              {getTemplate(resume.templateId).name} &middot; Edited {timeAgo(resume.updatedAt, now)}
            </p>
          </div>
          <Menu label={`Actions for ${resume.name}`} triggerClassName="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg hover:bg-muted" trigger={<MoreHorizontal className="h-4 w-4" />}>
            <MenuItem icon={Pencil} onSelect={() => navigate(`/editor/${resume.id}`)}>Edit</MenuItem>
            <MenuItem icon={Pencil} onSelect={() => setRenaming(true)}>Rename</MenuItem>
            <MenuItem icon={Copy} onSelect={() => { duplicateResume(resume.id); toast.success('Duplicated resume') }}>Duplicate</MenuItem>
            <MenuItem icon={busy ? Loader2 : Download} onSelect={pdf}>Download PDF</MenuItem>
            <MenuItem
              icon={FileJson}
              onSelect={() => downloadBlob(new Blob([serializeResume(resume)], { type: 'application/json' }), `${slugify(resume.name)}.resumeforge.json`)}
            >
              Export JSON
            </MenuItem>
            <MenuItem icon={Trash2} onSelect={() => setDeleting(true)} danger>Delete</MenuItem>
          </Menu>
        </div>
        <div className="mt-4">
          <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
            <span>Completion</span>
            <span className="tabular-nums">{completion}%</span>
          </div>
          <ProgressBar value={completion} label={`${resume.name} completion`} />
        </div>
      </div>
      <PromptDialog open={renaming} onClose={() => setRenaming(false)} title="Rename resume" label="Resume name" initialValue={resume.name} onSubmit={(n) => renameResume(resume.id, n)} />
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={() => { deleteResume(resume.id); toast.success('Resume deleted') }}
        title="Delete this resume?"
        description={`"${resume.name}" will be permanently removed from this browser. Export it as JSON first if you want a backup.`}
        confirmLabel="Delete resume"
        danger
      />
    </article>
  )
}
