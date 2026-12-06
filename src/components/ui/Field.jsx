import { useId } from 'react'
import { cn } from '@/lib/utils'

export const inputClass =
  'h-10 w-full rounded-lg border border-input bg-background px-3 text-sm placeholder:text-muted-foreground/70 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive'

/** Label + control + hint/error/counter wrapper. */
export function FieldShell({ label, id, error, hint, count, max, className, children }) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {max && count !== undefined && (
          <span className={cn('text-xs tabular-nums text-muted-foreground', count > max && 'text-destructive')} aria-live="off">
            {count}/{max}
          </span>
        )}
      </div>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

/** Renders one config-driven field wired to react-hook-form's register. */
export function FormField({ field, name, register, error, value, disabled }) {
  const id = useId()
  const reg = register(name)
  const common = { id, 'aria-invalid': error ? 'true' : undefined, disabled, ...reg }
  const span = field.span === 2 ? 'sm:col-span-2' : ''

  if (field.type === 'checkbox') {
    return (
      <label className={cn('flex cursor-pointer items-center gap-2 text-sm', span)}>
        <input type="checkbox" className="h-4 w-4 accent-[hsl(var(--primary))]" {...reg} />
        {field.label}
      </label>
    )
  }

  let control
  if (field.type === 'textarea') {
    control = (
      <textarea
        rows={field.rows ?? 3}
        placeholder={field.placeholder}
        className={cn(inputClass, 'h-auto resize-y py-2 leading-relaxed')}
        {...common}
      />
    )
  } else if (field.type === 'select') {
    control = (
      <select className={inputClass} {...common}>
        {field.options.map((o) => (
          <option key={o} value={o}>
            {o || 'Select...'}
          </option>
        ))}
      </select>
    )
  } else {
    control = (
      <input
        type={field.type}
        placeholder={field.placeholder}
        autoComplete={field.autoComplete}
        className={inputClass}
        {...common}
      />
    )
  }

  return (
    <FieldShell
      label={field.label + (field.required ? ' *' : '')}
      id={id}
      error={error}
      hint={field.hint}
      max={field.type === 'textarea' || field.max > 60 ? field.max : undefined}
      count={typeof value === 'string' ? value.length : 0}
      className={span}
    >
      {control}
    </FieldShell>
  )
}
