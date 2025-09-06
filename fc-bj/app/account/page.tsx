'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from '../hooks/useSession'
import { sdk } from '@farcaster/miniapp-sdk'
import { TOKENS, SWAP_EXAMPLES } from '../utils/tokens'

interface UserInfo {
  fid?: number
  username?: string
  displayName?: string
  pfpUrl?: string
  primaryAddress?: string
}

export default function AccountPage() {
  const { user, loading: sessionLoading, signOut } = useSession()
  const [userInfo, setUserInfo] = useState<UserInfo>({})
  const [loading, setLoading] = useState(true)
  const [swapLoading, setSwapLoading] = useState(false)
  const [swapMessage, setSwapMessage] = useState<string>('')

  useEffect(() => {
    const fetchUserInfo = async () => {
      if (!user) {
        setLoading(false)
        return
      }

      try {
        // Get additional user information from Farcaster API
        const response = await fetch(`https://api.farcaster.xyz/fc/user?fid=${user.fid}`)
        if (response.ok) {
          const data = await response.json()
          const userData = data.result?.user
          if (userData) {
            setUserInfo({
              fid: user.fid,
              username: userData.username,
              displayName: userData.displayName,
              pfpUrl: userData.pfpUrl,
              primaryAddress: user.primaryAddress
            })
          } else {
            // Fallback to session data
            setUserInfo({
              fid: user.fid,
              primaryAddress: user.primaryAddress
            })
          }
        } else {
          // Fallback to session data
          setUserInfo({
            fid: user.fid,
            primaryAddress: user.primaryAddress
          })
        }
      } catch (error) {
        console.error('Failed to fetch user info:', error)
        // Fallback to session data
        setUserInfo({
          fid: user.fid,
          primaryAddress: user.primaryAddress
        })
      } finally {
        setLoading(false)
      }
    }

    fetchUserInfo()
  }, [user])

  // Swap functions
  const handleSwapUSDCToETH = async () => {
    const example = SWAP_EXAMPLES.USDC_TO_ETH_BASE
    await performSwap(example.sellToken, example.buyToken, example.sellAmount)
  }

  const handleSwapETHToUSDC = async () => {
    const example = SWAP_EXAMPLES.ETH_TO_USDC_BASE
    await performSwap(example.sellToken, example.buyToken, example.sellAmount)
  }

  const performSwap = async (sellToken: string, buyToken: string, sellAmount: string) => {
    setSwapLoading(true)
    setSwapMessage('')
    
    try {
      const result = await sdk.actions.swapToken({
        sellToken,
        buyToken,
        sellAmount,
      })

      if (result.success) {
        setSwapMessage(`Swap successful! Transaction(s): ${result.swap.transactions.join(', ')}`)
      } else {
        setSwapMessage(`Swap failed: ${result.reason}${result.error ? ` - ${result.error.message}` : ''}`)
      }
    } catch (error) {
      console.error('Swap error:', error)
      setSwapMessage(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setSwapLoading(false)
    }
  }

  if (sessionLoading || loading) {
    return (
      <div className="container">
        <div className="card">
          <h1>Account</h1>
          <p>Loading account information...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container">
        <div className="card">
          <h1>Account</h1>
          <p>Please sign in to view your account information.</p>
          <Link href="/" className="btn">
            ← Home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Account</h1>
        
        <div style={{ marginBottom: '1rem' }}>
          <Link href="/" className="btn" style={{ marginRight: '1rem' }}>
            ← Home
          </Link>
          <Link href="/play" className="btn" style={{ marginRight: '1rem' }}>
            Play Game
          </Link>
          <button 
            onClick={signOut} 
            className="btn"
            style={{ backgroundColor: '#dc3545', color: 'white' }}
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="card">
        <h2>User Information</h2>
        {userInfo.pfpUrl && (
          <div style={{ marginBottom: '1rem' }}>
            <img 
              src={userInfo.pfpUrl} 
              alt="Profile" 
              style={{ 
                width: '64px', 
                height: '64px', 
                borderRadius: '50%',
                objectFit: 'cover'
              }} 
            />
          </div>
        )}
        
        <div style={{ marginBottom: '0.5rem' }}>
          <strong>FID:</strong> {userInfo.fid || 'Not available'}
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <strong>Username:</strong> {userInfo.username || 'Not available'}
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <strong>Display Name:</strong> {userInfo.displayName || 'Not available'}
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <strong>Primary Address:</strong> {userInfo.primaryAddress || 'Not available'}
        </div>
      </div>

      <div className="card">
        <h2>Game Statistics</h2>
        <div style={{ marginBottom: '0.5rem' }}>
          <strong>Games Played:</strong> 0
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <strong>Games Won:</strong> 0
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <strong>Win Rate:</strong> 0%
        </div>
      </div>

      <div className="card">
        <h2>Settings</h2>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem' }}>
            <input type="checkbox" defaultChecked /> 
            Sound Effects
          </label>
          <label style={{ display: 'block', marginBottom: '0.5rem' }}>
            <input type="checkbox" defaultChecked /> 
            Animations
          </label>
        </div>
      </div>

      <div className="card">
        <h2>Token Swap</h2>
        <p style={{ marginBottom: '1rem', color: '#666' }}>
          Swap tokens using the Farcaster wallet integration
        </p>
        
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <button
            onClick={handleSwapUSDCToETH}
            disabled={swapLoading}
            className="btn"
            style={{ 
              backgroundColor: '#007bff', 
              color: 'white',
              opacity: swapLoading ? 0.6 : 1,
              cursor: swapLoading ? 'not-allowed' : 'pointer'
            }}
          >
            {swapLoading ? 'Swapping...' : SWAP_EXAMPLES.USDC_TO_ETH_BASE.description}
          </button>
          
          <button
            onClick={handleSwapETHToUSDC}
            disabled={swapLoading}
            className="btn"
            style={{ 
              backgroundColor: '#28a745', 
              color: 'white',
              opacity: swapLoading ? 0.6 : 1,
              cursor: swapLoading ? 'not-allowed' : 'pointer'
            }}
          >
            {swapLoading ? 'Swapping...' : SWAP_EXAMPLES.ETH_TO_USDC_BASE.description}
          </button>
        </div>

        {swapMessage && (
          <div style={{ 
            padding: '0.75rem', 
            backgroundColor: swapMessage.includes('successful') ? '#d4edda' : '#f8d7da',
            color: swapMessage.includes('successful') ? '#155724' : '#721c24',
            border: `1px solid ${swapMessage.includes('successful') ? '#c3e6cb' : '#f5c6cb'}`,
            borderRadius: '0.25rem',
            marginTop: '1rem',
            fontSize: '0.875rem'
          }}>
            {swapMessage}
          </div>
        )}

        <div style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#666' }}>
          <p><strong>Token Examples:</strong></p>
          <ul style={{ margin: '0.5rem 0', paddingLeft: '1.5rem' }}>
            <li>Base USDC: {TOKENS.BASE_USDC}</li>
            <li>Base ETH: {TOKENS.BASE_ETH}</li>
            <li>Ethereum ETH: {TOKENS.ETH}</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
