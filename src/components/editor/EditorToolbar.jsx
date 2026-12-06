import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check, Copy, Download, FileJson, Loader2, MoreHorizontal, Printer, Save, Trash2 } from 'lucide-react'
import ThemeToggle from '@/components/common/ThemeToggle'
import ImportButton from '@/components/common/ImportButton'
import { Button } from '@/components/ui/Button'
import { Menu, MenuItem } from '@/components/ui/Menu'
import { timeAgo } from '@/lib/utils'
import { useTick } from '@/hooks/useTick'

export default function EditorToolbar({ resume, status, busy, onRename, onSave, onDownload, onPrint, onExport, onDuplicate, onDelete, onImported }) {
  const [name, setName] = useState(resume.name)
  const now = useTick()

  useEffect(() => setName(resume.name), [resume.name])

  const commit = () => {
    if (name.trim() && name.trim() !== resume.name) onRename(name.trim())
    else setName(resume.name)
  }

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background px-2 sm:px-4">
      <Link to="/dashboard" aria-label="Back to dashboard" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg hover:bg-muted">
        <ArrowLeft className="h-4 w-4" />
      </Link>
      <div className="min-w-0 flex-1">
        <label htmlFor="resume-name" className="sr-only">Resume name</label>
        <input
          id="resume-name"
          value={name}
          maxLength={80}
          onChange={(e) => setName(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          className="w-full max-w-xs truncate rounded-md bg-transparent px-2 py-1 font-display text-base font-semibold hover:bg-muted"
        />
        <p className="px-2 text-xs text-muted-foreground" role="status" aria-live="polite">
          {status === 'saving' ? (
            'Saving...'
          ) : (
            <span className="inline-flex items-center gap-1">
              <Check className="h-3 w-3" aria-hidden="true" /> Saved {timeAgo(resume.updatedAt, now)}
            </span>
          )}
        </p>
      </div>
      <Button variant="secondary" size="sm" onClick={onSave} className="hidden sm:inline-flex">
        <Save className="h-4 w-4" aria-hidden="true" /> Save
      </Button>
      <Button size="sm" onClick={onDownload} disabled={busy} aria-label="Download PDF">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
        <span className="hidden sm:inline">Download PDF</span>
      </Button>
      <ThemeToggle />
      <Menu label="More actions" align="right" triggerClassName="flex h-9 w-9 items-center justify-center rounded-lg border bg-card hover:bg-muted" trigger={<MoreHorizontal className="h-4 w-4" />}>
        <MenuItem icon={Save} onSelect={onSave}>Save now</MenuItem>
        <MenuItem icon={Printer} onSelect={onPrint}>Print resume</MenuItem>
        <MenuItem icon={FileJson} onSelect={onExport}>Export as JSON</MenuItem>
        <MenuItem icon={Copy} onSelect={onDuplicate}>Duplicate resume</MenuItem>
        <MenuItem icon={Trash2} onSelect={onDelete} danger>Delete resume</MenuItem>
      </Menu>
      <div className="hidden lg:block">
        <ImportButton variant="secondary" size="sm" onImported={onImported}>
          <span className="sr-only">Import JSON as new resume</span>
        </ImportButton>
      </div>
    </header>
  )
}
