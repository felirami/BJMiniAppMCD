'use client'

import { useState, useEffect, useCallback } from 'react'

export interface User {
  fid: number
  primaryAddress?: string
}

export interface SessionState {
  user: User | null
  loading: boolean
  error: string | null
}

export interface UseSessionReturn extends SessionState {
  signIn: () => Promise<void>
  signOut: () => Promise<void>
  refresh: () => Promise<void>
}

export function useSession(): UseSessionReturn {
  const [state, setState] = useState<SessionState>({
    user: null,
    loading: true,
    error: null
  })

  const checkSession = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }))
      
      const response = await fetch('/api/auth/verify', {
        method: 'GET',
        credentials: 'include'
      })

      if (response.ok) {
        const data = await response.json()
        setState({
          user: data.user,
          loading: false,
          error: null
        })
      } else {
        setState({
          user: null,
          loading: false,
          error: 'No valid session'
        })
      }
    } catch (error) {
      console.error('Session check failed:', error)
      setState({
        user: null,
        loading: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  }, [])

  const signIn = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }))
      
      // Try Quick Auth first
      const { sdk } = await import('@farcaster/miniapp-sdk')
      
      try {
        // Attempt Quick Auth
        const { token } = await sdk.quickAuth.getToken()
        
        const response = await fetch('/api/auth/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify({ token })
        })

        if (response.ok) {
          const data = await response.json()
          setState({
            user: data.user,
            loading: false,
            error: null
          })
          return
        }
      } catch (quickAuthError) {
        console.log('Quick Auth not available, falling back to SIWF')
      }

      // Fallback to SIWF
      const nonce = Math.random().toString(36).substring(2, 15)
      
      const result = await sdk.actions.signIn({ 
        nonce,
        acceptAuthAddress: true
      })

      if (result && result.message && result.signature) {
        const response = await fetch('/api/auth/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify({
            message: result.message,
            signature: result.signature,
            nonce
          })
        })

        if (response.ok) {
          const data = await response.json()
          setState({
            user: data.user,
            loading: false,
            error: null
          })
        } else {
          const errorData = await response.json()
          setState({
            user: null,
            loading: false,
            error: errorData.error || 'Authentication failed'
          })
        }
      } else {
        setState({
          user: null,
          loading: false,
          error: 'Sign in was cancelled or failed'
        })
      }
    } catch (error) {
      console.error('Sign in failed:', error)
      setState({
        user: null,
        loading: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  }, [])

  const signOut = useCallback(async () => {
    try {
      // Clear the session cookie by making a request to a logout endpoint
      // or by setting the cookie to expire
      await fetch('/api/auth/verify', {
        method: 'DELETE',
        credentials: 'include'
      })
    } catch (error) {
      console.error('Sign out error:', error)
    } finally {
      setState({
        user: null,
        loading: false,
        error: null
      })
    }
  }, [])

  const refresh = useCallback(async () => {
    await checkSession()
  }, [checkSession])

  useEffect(() => {
    checkSession()
  }, [checkSession])

  return {
    ...state,
    signIn,
    signOut,
    refresh
  }
}
