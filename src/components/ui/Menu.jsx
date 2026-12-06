import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const MenuContext = createContext(() => {})

/** Small dropdown menu: closes on outside click, Escape, or selection. */
export function Menu({ trigger, label, triggerClassName, align = 'right', children }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const button = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => {
      if (root.current && !root.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={triggerClassName}
      >
        {trigger}
      </button>
      {open && (
        <MenuContext.Provider value={() => setOpen(false)}>
          <div
            role="menu"
            className={cn(
              'absolute z-50 mt-2 min-w-48 rounded-xl border bg-card p-1 shadow-sheet',
              align === 'right' ? 'right-0' : 'left-0',
            )}
          >
            {children}
          </div>
        </MenuContext.Provider>
      )}
    </div>
  )
}

export function MenuItem({ icon: Icon, onSelect, danger = false, children }) {
  const close = useContext(MenuContext)
  return (
    <button
      type="button"
      role="menuitem"
      onClick={() => {
        close()
        onSelect()
      }}
      className={cn(
        'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted',
        danger && 'text-destructive',
      )}
    >
      {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
      {children}
    </button>
  )
}
