'use client'

import { useWallet, useSendTransaction } from '../hooks/useWallet'
import { useState } from 'react'

export function WalletDemo() {
  const { address, isConnected, chainId, connect, disconnect, connectors } = useWallet()
  const { sendTransaction, hash, isLoading, isSuccess, error } = useSendTransaction()
  const [recipient, setRecipient] = useState('')
  const [amount, setAmount] = useState('')

  const handleSendTransaction = async () => {
    if (!recipient || !amount) return
    
    try {
      await sendTransaction(recipient as `0x${string}`, amount)
    } catch (err) {
      console.error('Transaction failed:', err)
    }
  }

  if (!isConnected) {
    return (
      <div className="card">
        <h2>Wallet Connection</h2>
        <p>Connect your wallet to interact with the blockchain</p>
        <button 
          onClick={() => connect({ connector: connectors[0] })}
          className="btn btn-primary"
        >
          Connect Wallet
        </button>
      </div>
    )
  }

  return (
    <div className="card">
      <h2>Wallet Information</h2>
      
      <div className="wallet-info">
        <p><strong>Address:</strong> {address}</p>
        <p><strong>Chain ID:</strong> {chainId}</p>
        <p><strong>Status:</strong> {isConnected ? 'Connected' : 'Disconnected'}</p>
      </div>

      <div className="transaction-section">
        <h3>Send Transaction</h3>
        <div className="form-group">
          <label htmlFor="recipient">Recipient Address:</label>
          <input
            id="recipient"
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="0x..."
            className="form-input"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="amount">Amount (ETH):</label>
          <input
            id="amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.001"
            step="0.001"
            className="form-input"
          />
        </div>

        <button
          onClick={handleSendTransaction}
          disabled={isLoading || !recipient || !amount}
          className="btn btn-primary"
        >
          {isLoading ? 'Sending...' : 'Send Transaction'}
        </button>

        {error && (
          <div className="error-message">
            Error: {error.message}
          </div>
        )}

        {hash && (
          <div className="success-message">
            <p>Transaction Hash: {hash}</p>
            <p>Status: {isSuccess ? 'Confirmed' : 'Pending'}</p>
          </div>
        )}
      </div>

      <button 
        onClick={() => disconnect()}
        className="btn btn-secondary"
      >
        Disconnect
      </button>
    </div>
  )
}
