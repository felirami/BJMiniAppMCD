'use client'

import { useSession } from '../hooks/useSession'

export function AuthStatus() {
  const { user, loading, signIn, signOut } = useSession()

  if (loading) {
    return (
      <div style={{ 
        padding: '0.5rem', 
        backgroundColor: '#f8f9fa', 
        border: '1px solid #dee2e6',
        borderRadius: '4px',
        marginBottom: '1rem'
      }}>
        <span>Authenticating...</span>
      </div>
    )
  }

  if (!user) {
    return (
      <div style={{ 
        padding: '0.5rem', 
        backgroundColor: '#fff3cd', 
        border: '1px solid #ffeaa7',
        borderRadius: '4px',
        marginBottom: '1rem'
      }}>
        <span>Not signed in. </span>
        <button 
          onClick={signIn}
          style={{
            background: 'none',
            border: 'none',
            color: '#007bff',
            textDecoration: 'underline',
            cursor: 'pointer'
          }}
        >
          Sign in
        </button>
      </div>
    )
  }

  return (
    <div style={{ 
      padding: '0.5rem', 
      backgroundColor: '#d4edda', 
      border: '1px solid #c3e6cb',
      borderRadius: '4px',
      marginBottom: '1rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <span>Signed in as FID: {user.fid}</span>
      <button 
        onClick={signOut}
        style={{
          background: 'none',
          border: 'none',
          color: '#dc3545',
          textDecoration: 'underline',
          cursor: 'pointer'
        }}
      >
        Sign out
      </button>
    </div>
  )
}
