'use client'

import { useState, useEffect, useCallback } from 'react'

export interface ProfileData {
  fid: number
  username: string
  displayName: string
  avatar: string
  bio: string
  followerCount: number
  followingCount: number
  verifiedAddresses: string[]
}

export interface UseProfileReturn {
  profile: ProfileData | null
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function useProfile(fid: number | null): UseProfileReturn {
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchProfile = useCallback(async () => {
    if (!fid) {
      setProfile(null)
      setError(null)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/profile?fid=${fid}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to fetch profile')
      }

      const data = await response.json()
      setProfile(data)
    } catch (err) {
      console.error('Error fetching profile:', err)
      setError(err instanceof Error ? err.message : 'Unknown error')
      setProfile(null)
    } finally {
      setLoading(false)
    }
  }, [fid])

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  return {
    profile,
    loading,
    error,
    refetch: fetchProfile
  }
}
