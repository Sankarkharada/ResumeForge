import { useEffect, useRef, useState } from 'react'

/**
 * The resume store writes to localStorage on every change. This hook turns
 * a change stamp (e.g. updatedAt) into a "saving" -> "saved" status for the UI.
 */
export function useAutoSave(stamp, delay = 700) {
  const [status, setStatus] = useState('saved')
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return undefined
    }
    setStatus('saving')
    const t = setTimeout(() => setStatus('saved'), delay)
    return () => clearTimeout(t)
  }, [stamp, delay])

  return status
}
