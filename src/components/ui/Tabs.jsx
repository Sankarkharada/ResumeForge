import { cn } from '@/lib/utils'

/** Segmented tab control. Arrow keys move between tabs. */
export function Tabs({ tabs, value, onChange, className, label }) {
  const onKeyDown = (e) => {
    const i = tabs.findIndex((t) => t.id === value)
    if (e.key === 'ArrowRight') onChange(tabs[(i + 1) % tabs.length].id)
    if (e.key === 'ArrowLeft') onChange(tabs[(i - 1 + tabs.length) % tabs.length].id)
  }
  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className={cn('flex rounded-lg bg-muted p-1', className)}>
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={value === t.id}
          tabIndex={value === t.id ? 0 : -1}
          onClick={() => onChange(t.id)}
          className={cn(
            'flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
            value === t.id ? 'bg-card text-foreground shadow-soft' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {t.icon && <t.icon className="h-4 w-4" aria-hidden="true" />}
          {t.label}
        </button>
      ))}
    </div>
  )
}
