import { useEffect, useMemo, useState } from 'react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { buildSchema } from '@/data/schemas'
import { FormField } from '@/components/ui/Field'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

/**
 * Generic add / edit / remove / reorder list driven by a field config.
 * Validation (zod) runs as you type; values are pushed to the store through onChange.
 */
export default function ListForm({ def, items, onChange }) {
  const schema = useMemo(() => z.object({ items: z.array(buildSchema(def.fields, { withId: true })) }), [def])
  const { register, control, getValues, formState: { errors } } = useForm({
    defaultValues: { items },
    resolver: zodResolver(schema),
    mode: 'onChange',
  })
  const { fields, append, remove, move, insert } = useFieldArray({ control, name: 'items', keyName: 'fid' })
  const watched = useWatch({ control, name: 'items' })
  const [open, setOpen] = useState(items.length === 1 ? 0 : -1)

  useEffect(() => {
    if (watched) onChange(watched)
    // onChange identity changes each render in parents; only react to values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watched])

  const add = () => {
    append(def.empty())
    setOpen(fields.length)
  }

  const removeAt = (i) => {
    const removed = getValues(`items.${i}`)
    remove(i)
    setOpen(-1)
    toast(`Removed ${def.noun}`, { action: { label: 'Undo', onClick: () => insert(i, removed) } })
  }

  const moveBy = (i, dir) => {
    move(i, i + dir)
    setOpen(i + dir)
  }

  return (
    <div className="space-y-2">
      {fields.length === 0 && (
        <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
          Nothing here yet. Add your first {def.noun}.
        </p>
      )}
      {fields.map((field, i) => {
        const item = watched?.[i] ?? {}
        const isOpen = open === i
        const title = item[def.titleKey] || `New ${def.noun}`
        const sub = item[def.subKey]
        const hasError = !!errors.items?.[i]
        return (
          <div key={field.fid} className={cn('rounded-xl border bg-background', hasError && 'border-destructive/60')}>
            <div className="flex items-center gap-1 p-1.5">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-muted"
              >
                <ChevronDown className={cn('h-4 w-4 shrink-0 transition-transform', isOpen && 'rotate-180')} aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{title}</span>
                  {sub && <span className="block truncate text-xs text-muted-foreground">{sub}</span>}
                </span>
              </button>
              <Button variant="ghost" size="icon" disabled={i === 0} onClick={() => moveBy(i, -1)} aria-label={`Move ${title} up`}>
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" disabled={i === fields.length - 1} onClick={() => moveBy(i, 1)} aria-label={`Move ${title} down`}>
                <ArrowDown className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => removeAt(i)} aria-label={`Delete ${title}`}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
            {isOpen && (
              <div className="grid grid-cols-1 gap-3 border-t p-3 sm:grid-cols-2">
                {def.fields.map((f) => (
                  <FormField
                    key={f.name}
                    field={f}
                    name={`items.${i}.${f.name}`}
                    register={register}
                    error={errors.items?.[i]?.[f.name]?.message}
                    value={item[f.name]}
                    disabled={f.disabledWhen ? !!item[f.disabledWhen] : false}
                  />
                ))}
              </div>
            )}
          </div>
        )
      })}
      <Button variant="secondary" size="sm" onClick={add}>
        <Plus className="h-4 w-4" aria-hidden="true" /> Add {def.noun}
      </Button>
    </div>
  )
}
