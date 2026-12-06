import { useRef } from 'react'
import { Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { useResumeStore } from '@/store/resumeStore'
import { MAX_IMPORT_BYTES, parseResumeFile } from '@/utils/resumeValidator'

/** Imports a ResumeForge JSON export as a new resume. */
export default function ImportButton({ onImported, variant = 'secondary', size = 'md', children = 'Import JSON' }) {
  const input = useRef(null)
  const importResume = useResumeStore((s) => s.importResume)

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      if (file.size > MAX_IMPORT_BYTES) throw new Error('That file is too large to be a resume (limit 6 MB).')
      const resume = parseResumeFile(await file.text())
      const id = importResume(resume)
      toast.success(`Imported "${resume.name}"`)
      onImported?.(id)
    } catch (err) {
      toast.error(err.message || 'Could not import that file.')
    }
  }

  return (
    <>
      <input ref={input} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={onFile} />
      <Button variant={variant} size={size} onClick={() => input.current?.click()}>
        <Upload className="h-4 w-4" aria-hidden="true" />
        {children}
      </Button>
    </>
  )
}
