import Link from 'next/link'
import { AuthStatus } from './components/AuthStatus'
import { WalletDemo } from './components/WalletDemo'

export default function Home() {
  return (
    <div className="container">
      <AuthStatus />
      
      <div className="card">
        <h1>FC BJ - Blackjack Mini App</h1>
        <p>Welcome to the Farcaster Blackjack Mini App!</p>
        
        <div style={{ marginTop: '2rem' }}>
          <Link href="/play" className="btn" style={{ marginRight: '1rem' }}>
            Play Blackjack
          </Link>
          <Link href="/vault" className="btn" style={{ marginRight: '1rem' }}>
            Vault Contract
          </Link>
          <Link href="/account" className="btn">
            View Account
          </Link>
        </div>
      </div>
      
      <div className="card">
        <h2>How to Play</h2>
        <ul>
          <li>Get as close to 21 as possible without going over</li>
          <li>Face cards (J, Q, K) are worth 10 points</li>
          <li>Aces are worth 1 or 11 points</li>
          <li>Beat the dealer to win!</li>
        </ul>
      </div>

      <WalletDemo />
    </div>
  )
}
