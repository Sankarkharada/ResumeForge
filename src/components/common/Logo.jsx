import { Link } from 'react-router-dom'
import { FileText } from 'lucide-react'

export const APP_NAME = 'ResumeForge'

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="flex items-center gap-2 font-display text-lg font-bold tracking-tight">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <FileText className="h-4 w-4" aria-hidden="true" />
      </span>
      {APP_NAME}
    </Link>
  )
}
