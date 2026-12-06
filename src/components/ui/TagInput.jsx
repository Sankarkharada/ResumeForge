import { useId, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { inputClass } from './Field'

/** Add/remove list of short strings (skills, interests). */
export function TagInput({ label, values, onChange, suggestions = [], placeholder = 'Type and press Enter', max = 40 }) {
  const [draft, setDraft] = useState('')
  const id = useId()

  const add = (raw) => {
    const parts = raw
      .split(',')
      .map((s) => s.trim().slice(0, 60))
      .filter(Boolean)
    if (!parts.length) return
    const lower = new Set(values.map((v) => v.toLowerCase()))
    const next = [...values]
    for (const part of parts) {
      if (!lower.has(part.toLowerCase()) && next.length < max) {
        next.push(part)
        lower.add(part.toLowerCase())
      }
    }
    onChange(next)
    setDraft('')
  }

  const remaining = suggestions.filter((s) => !values.some((v) => v.toLowerCase() === s.toLowerCase())).slice(0, 5)

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          value={draft}
          placeholder={placeholder}
          className={inputClass}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault()
              add(draft)
            } else if (e.key === 'Backspace' && !draft && values.length) {
              onChange(values.slice(0, -1))
            }
          }}
        />
        <button
          type="button"
          onClick={() => add(draft)}
          disabled={!draft.trim()}
          aria-label={`Add to ${label}`}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border bg-card hover:bg-muted disabled:opacity-40"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      {values.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {values.map((v) => (
            <li key={v} className="inline-flex items-center gap-1 rounded-md bg-primary/10 py-1 pl-2.5 pr-1 text-sm text-primary">
              {v}
              <button
                type="button"
                aria-label={`Remove ${v}`}
                onClick={() => onChange(values.filter((x) => x !== v))}
                className="rounded p-0.5 hover:bg-primary/15"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {remaining.length > 0 && (
        <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          Suggestions:
          {remaining.map((s) => (
            <button key={s} type="button" onClick={() => add(s)} className="rounded-md border px-2 py-0.5 hover:bg-muted">
              {s}
            </button>
          ))}
        </p>
      )}
    </div>
  )
}
