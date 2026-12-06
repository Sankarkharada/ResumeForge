import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Unhandled UI error:', error, info)
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="font-display text-2xl font-semibold">Something went wrong</h1>
        <p className="max-w-md text-muted-foreground">
          Your resumes are stored in this browser and have not been changed. Reload the page to continue.
        </p>
        <button onClick={() => window.location.reload()} className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">
          Reload
        </button>
      </div>
    )
  }
}
