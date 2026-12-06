import { useEffect, useState } from 'react'

/** Re-renders on an interval so relative times ("2 min ago") stay fresh. */
export function useTick(ms = 30_000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}
