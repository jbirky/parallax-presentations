// What a crash shows instead of a blank page: what happened, Reload, and
// Report this problem, which opens the report dialog with the error attached
// (ReportProblem.jsx). Wraps the whole app (main.jsx).

import { Component } from 'react'
import { openReportProblem } from './ReportProblem'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null, componentStack: '' }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    this.setState({ componentStack: info?.componentStack || '' })
    console.error('The app crashed:', error)
  }

  crash() {
    const { error, componentStack } = this.state
    return { message: String(error?.message || error || 'Unknown error'), stack: error?.stack || '', componentStack }
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div role="alert" className="app-crash" style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
        background: 'var(--bg-primary, #0f0f1a)', color: 'var(--text-primary, #f0f0f0)',
      }}>
        <div style={{ maxWidth: 480, textAlign: 'center' }}>
          <h1 style={{ fontSize: 22, margin: '0 0 10px' }}>Something broke</h1>
          <p style={{ color: 'var(--text-secondary, #bbb)', fontSize: 14, lineHeight: 1.5, margin: '0 0 6px' }}>
            Parallax hit an error it couldn’t recover from. Your last saved changes are safe; reloading usually gets you going again.
          </p>
          <p style={{ color: 'var(--text-muted, #888)', fontSize: 12, margin: '0 0 20px', wordBreak: 'break-word' }}><code>{this.crash().message}</code></p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => openReportProblem({ crash: this.crash() })}>Report this problem</button>
            <button className="btn btn-secondary" onClick={() => globalThis.location.reload()}>Reload</button>
          </div>
        </div>
      </div>
    )
  }
}
