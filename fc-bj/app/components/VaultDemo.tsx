'use client'

import { useState } from 'react'
import { useVaultContract } from '../hooks/useVaultContract'
import { useWallet } from '../hooks/useWallet'

export function VaultDemo() {
  const [depositAmount, setDepositAmount] = useState('')
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [result, setResult] = useState<string | null>(null)
  
  const { address, isConnected, connect, connectors } = useWallet()
  const { 
    deposit, 
    withdraw, 
    getVaultBalance, 
    isLoading, 
    error, 
    balance, 
    totalSupply 
  } = useVaultContract()

  const vaultBalance = getVaultBalance()

  const handleDeposit = async () => {
    if (!depositAmount) return
    
    setResult('Processing deposit...')
    const result = await deposit(depositAmount)
    
    if (result.success) {
      setResult(`Deposit successful! Transaction hash: ${result.hash}`)
      setDepositAmount('')
    } else {
      setResult(`Deposit failed: ${result.error}`)
    }
  }

  const handleWithdraw = async () => {
    if (!withdrawAmount) return
    
    setResult('Processing withdrawal...')
    const result = await withdraw(withdrawAmount)
    
    if (result.success) {
      setResult(`Withdrawal successful! Transaction hash: ${result.hash}`)
      setWithdrawAmount('')
    } else {
      setResult(`Withdrawal failed: ${result.error}`)
    }
  }

  if (!isConnected) {
    return (
      <div className="p-6 max-w-md mx-auto bg-white rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Vault Contract Demo</h2>
        <p className="text-gray-600 mb-4">Connect your wallet to interact with the Vault contract</p>
        <button
          onClick={() => connect({ connector: connectors[0] })}
          className="w-full bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Connect Wallet
        </button>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-md mx-auto bg-white rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Vault Contract Demo</h2>
      
      {/* Connection Status */}
      <div className="mb-4 p-3 bg-green-100 rounded-lg">
        <p className="text-sm text-green-800">
          Connected: {address?.slice(0, 6)}...{address?.slice(-4)}
        </p>
      </div>

      {/* Balance Display */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">Vault Balance</h3>
        <div className="space-y-1">
          <p className="text-sm">
            Your Balance: {vaultBalance.isLoading ? 'Loading...' : `${vaultBalance.balance} ETH`}
          </p>
          <p className="text-sm">
            Total Supply: {vaultBalance.isLoading ? 'Loading...' : `${vaultBalance.totalSupply} ETH`}
          </p>
        </div>
        {vaultBalance.error && (
          <p className="text-red-600 text-sm mt-2">Error: {vaultBalance.error}</p>
        )}
      </div>

      {/* Deposit Section */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2">Deposit</h3>
        <div className="flex gap-2">
          <input
            type="number"
            step="0.001"
            placeholder="Amount in ETH"
            value={depositAmount}
            onChange={(e) => setDepositAmount(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleDeposit}
            disabled={isLoading || !depositAmount}
            className="px-4 py-2 bg-green-500 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold rounded-md"
          >
            Deposit
          </button>
        </div>
      </div>

      {/* Withdraw Section */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2">Withdraw</h3>
        <div className="flex gap-2">
          <input
            type="number"
            step="0.001"
            placeholder="Amount in ETH"
            value={withdrawAmount}
            onChange={(e) => setWithdrawAmount(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleWithdraw}
            disabled={isLoading || !withdrawAmount}
            className="px-4 py-2 bg-red-500 hover:bg-red-700 disabled:bg-gray-400 text-white font-bold rounded-md"
          >
            Withdraw
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="mb-4 p-3 bg-blue-100 rounded-lg">
          <p className="text-blue-800 text-sm">Transaction in progress...</p>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-3 bg-red-100 rounded-lg">
          <p className="text-red-800 text-sm">Error: {error}</p>
        </div>
      )}

      {/* Result Display */}
      {result && (
        <div className="mb-4 p-3 bg-gray-100 rounded-lg">
          <p className="text-gray-800 text-sm">{result}</p>
        </div>
      )}
    </div>
  )
}
