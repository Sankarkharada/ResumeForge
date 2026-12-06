import { Link } from 'react-router-dom'
import { buttonClass } from '@/components/ui/Button'

export default function NotFoundPage() {
  return (
    <div className="container flex flex-col items-center py-24 text-center">
      <h1 className="font-display text-3xl font-bold">Page not found</h1>
      <p className="mt-2 text-muted-foreground">That address does not exist or has moved.</p>
      <Link to="/" className={buttonClass('primary', 'md', 'mt-6')}>Back to home</Link>
    </div>
  )
}
