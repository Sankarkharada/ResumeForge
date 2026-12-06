import { useEffect, useMemo, useRef } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Camera, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { PERSONAL_FIELDS } from '@/data/sections'
import { buildSchema } from '@/data/schemas'
import { FormField } from '@/components/ui/Field'
import { Button } from '@/components/ui/Button'
import { useResumeStore } from '@/store/resumeStore'
import { fileToAvatarDataUrl } from '@/utils/photo'
import { getTemplate } from '@/data/templates'

export default function PersonalForm({ resume }) {
  const { id, data } = resume
  const patchPersonal = useResumeStore((s) => s.patchPersonal)
  const setPhoto = useResumeStore((s) => s.setPhoto)
  const fileInput = useRef(null)
  const schema = useMemo(() => buildSchema(PERSONAL_FIELDS), [])

  const defaults = useMemo(() => {
    const d = {}
    for (const f of PERSONAL_FIELDS) d[f.name] = data.personal[f.name] ?? ''
    return d
    // Initial values only: later edits flow from the form to the store.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const { register, control, formState: { errors } } = useForm({
    defaultValues: defaults,
    resolver: zodResolver(schema),
    mode: 'onChange',
  })
  const values = useWatch({ control })

  useEffect(() => {
    patchPersonal(id, values)
  }, [values, id, patchPersonal])

  const onPhoto = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      setPhoto(id, await fileToAvatarDataUrl(file))
    } catch (err) {
      toast.error(err.message)
    }
  }

  const photo = data.personal.photo
  const tpl = getTemplate(resume.templateId)

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted">
          {photo ? <img src={photo} alt="Profile" className="h-full w-full object-cover" /> : <Camera className="h-6 w-6 text-muted-foreground" aria-hidden="true" />}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" tabIndex={-1} aria-label="Upload profile photo" onChange={onPhoto} />
            <Button variant="secondary" size="sm" onClick={() => fileInput.current?.click()}>
              {photo ? 'Change photo' : 'Add photo (optional)'}
            </Button>
            {photo && (
              <Button variant="ghost" size="sm" onClick={() => setPhoto(id, '')}>
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove
              </Button>
            )}
          </div>
          {photo && !tpl.photo && (
            <p className="mt-1.5 text-xs text-muted-foreground">The {tpl.name} template does not show photos.</p>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {PERSONAL_FIELDS.map((f) => (
          <FormField key={f.name} field={f} name={f.name} register={register} error={errors[f.name]?.message} value={values?.[f.name]} />
        ))}
      </div>
    </div>
  )
}
