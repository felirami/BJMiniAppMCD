'use client'

import Link from 'next/link'
import { useSession } from '../hooks/useSession'
import { useProfile } from '../hooks/useProfile'
import Blackjack from '../components/Blackjack'

export default function PlayPage() {
  const { user } = useSession()
  const { profile, loading: profileLoading, error: profileError } = useProfile(user?.fid || null)

  return (
    <div className="container">
      {/* Navigation */}
      <div className="mb-4">
        <Link href="/" className="btn">
          ← Home
        </Link>
      </div>

      {/* User Profile Section */}
      {user && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <h2>Player Profile</h2>
          {profileLoading && <p>Loading profile...</p>}
          {profileError && <p style={{ color: 'red' }}>Error loading profile: {profileError}</p>}
          {profile && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {profile.avatar && (
                <img 
                  src={profile.avatar} 
                  alt={`${profile.username}'s avatar`}
                  style={{ 
                    width: '60px', 
                    height: '60px', 
                    borderRadius: '50%',
                    objectFit: 'cover'
                  }}
                />
              )}
              <div>
                <h3 style={{ margin: 0 }}>
                  {profile.displayName || profile.username}
                  {profile.username && (
                    <span style={{ color: '#666', fontWeight: 'normal' }}>
                      {' '}(@{profile.username})
                    </span>
                  )}
                </h3>
                <p style={{ margin: '0.25rem 0', color: '#666' }}>
                  FID: {profile.fid}
                </p>
                {profile.bio && (
                  <p style={{ margin: '0.25rem 0', fontSize: '0.9rem' }}>
                    {profile.bio}
                  </p>
                )}
                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: '#666' }}>
                  <span>{profile.followerCount} followers</span>
                  <span>{profile.followingCount} following</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Blackjack Game */}
      <Blackjack fid={user?.fid || null} />
    </div>
  )
}
