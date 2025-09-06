'use client'

import Link from 'next/link'
import { VaultDemo } from '../components/VaultDemo'

export default function VaultPage() {
  return (
    <div className="container">
      <div className="card">
        <h1>Vault Contract Demo</h1>
        <p>Interact with the Vault smart contract using your connected wallet.</p>
        
        <div style={{ marginBottom: '1rem' }}>
          <Link href="/" className="btn" style={{ marginRight: '1rem' }}>
            ← Home
          </Link>
          <Link href="/play" className="btn">
            Play Blackjack
          </Link>
        </div>
      </div>

      <VaultDemo />
    </div>
  )
}
