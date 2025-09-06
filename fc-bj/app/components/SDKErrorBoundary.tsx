'use client'

import React, { Component, ErrorInfo, ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class SDKErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log SDK errors to console
    console.error('SDK Error Boundary caught an error:', error)
    console.error('Error Info:', errorInfo)
    
    // Log additional context for debugging
    console.error('Error occurred in component:', errorInfo.componentStack)
    console.error('Error occurred at:', new Date().toISOString())
  }

  render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return this.props.fallback || (
        <div className="container">
          <div className="card" style={{ border: '1px solid #ff6b6b', backgroundColor: '#ffe0e0' }}>
            <h2 style={{ color: '#d63031' }}>SDK Error</h2>
            <p>Something went wrong with the Farcaster SDK.</p>
            <details style={{ marginTop: '1rem' }}>
              <summary>Error Details</summary>
              <pre style={{ 
                marginTop: '0.5rem', 
                padding: '0.5rem', 
                backgroundColor: '#f8f9fa', 
                border: '1px solid #dee2e6',
                borderRadius: '4px',
                fontSize: '0.875rem',
                overflow: 'auto'
              }}>
                {this.state.error?.message || 'Unknown error'}
              </pre>
            </details>
            <button 
              onClick={() => this.setState({ hasError: false, error: undefined })}
              style={{
                marginTop: '1rem',
                padding: '0.5rem 1rem',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Try Again
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
