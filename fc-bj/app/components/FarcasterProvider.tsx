'use client'

import { useEffect, useState } from 'react'
import { sdk } from '@farcaster/miniapp-sdk'
import { SDKErrorBoundary } from './SDKErrorBoundary'
import { isMiniApp } from '../utils'
import { useSession } from '../hooks/useSession'

interface FarcasterProviderProps {
  children: React.ReactNode
}

export function FarcasterProvider({ children }: FarcasterProviderProps) {
  const [isReady, setIsReady] = useState(false)
  const [sdkError, setSdkError] = useState<Error | null>(null)
  const { user, loading: sessionLoading, signIn } = useSession()

  useEffect(() => {
    const initializeSDK = async () => {
      try {
        // Check if we're in a Mini App environment
        if (!isMiniApp()) {
          console.warn('Not running in a Mini App environment, SDK may not work properly')
        }

        console.log('Initializing Farcaster SDK...')
        await sdk.actions.ready()
        setIsReady(true)
        console.log('Farcaster SDK initialized successfully')
      } catch (error) {
        const errorObj = error instanceof Error ? error : new Error(String(error))
        console.error('Failed to initialize Farcaster SDK:', errorObj)
        console.error('Error stack:', errorObj.stack)
        console.error('Error name:', errorObj.name)
        
        // Set error state for error boundary
        setSdkError(errorObj)
        
        // Still render the app even if SDK fails to initialize
        setIsReady(true)
      }
    }

    initializeSDK()
  }, [])

  // Auto-authenticate on first visit if no session exists
  useEffect(() => {
    if (isReady && !sessionLoading && !user) {
      console.log('No session found, attempting Quick Auth...')
      signIn().catch(error => {
        console.error('Auto-authentication failed:', error)
      })
    }
  }, [isReady, sessionLoading, user, signIn])

  if (!isReady) {
    return (
      <div className="container">
        <div className="card">
          <h2>Loading...</h2>
          <p>Initializing Farcaster Mini App...</p>
        </div>
      </div>
    )
  }

  if (sessionLoading) {
    return (
      <div className="container">
        <div className="card">
          <h2>Authenticating...</h2>
          <p>Please wait while we authenticate you with Farcaster...</p>
        </div>
      </div>
    )
  }

  return (
    <SDKErrorBoundary>
      {children}
    </SDKErrorBoundary>
  )
}
