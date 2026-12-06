import { Link } from 'react-router-dom'
import Logo from '@/components/common/Logo'

export default function Footer() {
  return (
    <footer className="border-t">
      <div className="container flex flex-col gap-6 py-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-3 text-sm text-muted-foreground">
            Free resume builder. Your resumes live in your browser and never leave your device.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm">
          <Link className="text-muted-foreground hover:text-foreground" to="/templates">Templates</Link>
          <Link className="text-muted-foreground hover:text-foreground" to="/dashboard">My resumes</Link>
          <Link className="text-muted-foreground hover:text-foreground" to={{ pathname: '/', hash: '#features' }}>Features</Link>
          <Link className="text-muted-foreground hover:text-foreground" to={{ pathname: '/', hash: '#how' }}>How it works</Link>
          <Link className="text-muted-foreground hover:text-foreground" to={{ pathname: '/', hash: '#faq' }}>FAQ</Link>
        </nav>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} ResumeForge. Released under the MIT license.
      </div>
    </footer>
  )
}
