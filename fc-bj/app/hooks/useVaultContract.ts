'use client'

import { useAccount, useWriteContract, useReadContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther, formatEther, type Address } from 'viem'
import { useState, useCallback } from 'react'
import { VAULT_ABI, VAULT_CONTRACT_ADDRESS } from '../contracts/vault'

// Types for structured results
export interface ContractResult {
  success: boolean
  hash?: string
  error?: string
  isLoading: boolean
}

export interface VaultBalance {
  balance: string
  totalSupply: string
  isLoading: boolean
  error?: string
}

// Hook for Vault contract operations
export function useVaultContract() {
  const { address, isConnected } = useAccount()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Write contract hook for transactions
  const { writeContract, data: hash, isPending: isPendingTx, error: writeError } = useWriteContract()
  
  // Wait for transaction receipt
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  })

  // Read contract hooks for balance queries
  const { data: balance, isLoading: balanceLoading, error: balanceError } = useReadContract({
    address: VAULT_CONTRACT_ADDRESS,
    abi: VAULT_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && isConnected,
    },
  })

  const { data: totalSupply, isLoading: totalSupplyLoading, error: totalSupplyError } = useReadContract({
    address: VAULT_CONTRACT_ADDRESS,
    abi: VAULT_ABI,
    functionName: 'totalSupply',
    query: {
      enabled: isConnected,
    },
  })

  // Helper function to handle user rejection and other errors
  const handleContractError = useCallback((error: any): string => {
    if (error?.code === 4001 || error?.message?.includes('User rejected')) {
      return 'Transaction rejected by user'
    }
    if (error?.code === -32603) {
      return 'Transaction failed - insufficient funds or gas'
    }
    if (error?.message?.includes('insufficient funds')) {
      return 'Insufficient funds for transaction'
    }
    if (error?.message?.includes('gas')) {
      return 'Transaction failed - gas estimation error'
    }
    return error?.message || 'Transaction failed'
  }, [])

  // Deposit function
  const deposit = useCallback(async (amount: string): Promise<ContractResult> => {
    if (!isConnected || !address) {
      return {
        success: false,
        error: 'Wallet not connected',
        isLoading: false,
      }
    }

    if (!amount || parseFloat(amount) <= 0) {
      return {
        success: false,
        error: 'Invalid amount',
        isLoading: false,
      }
    }

    try {
      setIsLoading(true)
      setError(null)

      await writeContract({
        address: VAULT_CONTRACT_ADDRESS,
        abi: VAULT_ABI,
        functionName: 'deposit',
        args: [parseEther(amount)],
        value: parseEther(amount), // For payable functions
      })

      return {
        success: true,
        hash: hash,
        isLoading: isPendingTx || isConfirming,
      }
    } catch (err: any) {
      const errorMessage = handleContractError(err)
      setError(errorMessage)
      return {
        success: false,
        error: errorMessage,
        isLoading: false,
      }
    } finally {
      setIsLoading(false)
    }
  }, [isConnected, address, writeContract, hash, isPendingTx, isConfirming, handleContractError])

  // Withdraw function
  const withdraw = useCallback(async (amount: string): Promise<ContractResult> => {
    if (!isConnected || !address) {
      return {
        success: false,
        error: 'Wallet not connected',
        isLoading: false,
      }
    }

    if (!amount || parseFloat(amount) <= 0) {
      return {
        success: false,
        error: 'Invalid amount',
        isLoading: false,
      }
    }

    try {
      setIsLoading(true)
      setError(null)

      await writeContract({
        address: VAULT_CONTRACT_ADDRESS,
        abi: VAULT_ABI,
        functionName: 'withdraw',
        args: [parseEther(amount)],
      })

      return {
        success: true,
        hash: hash,
        isLoading: isPendingTx || isConfirming,
      }
    } catch (err: any) {
      const errorMessage = handleContractError(err)
      setError(errorMessage)
      return {
        success: false,
        error: errorMessage,
        isLoading: false,
      }
    } finally {
      setIsLoading(false)
    }
  }, [isConnected, address, writeContract, hash, isPendingTx, isConfirming, handleContractError])

  // Get vault balance information
  const getVaultBalance = useCallback((): VaultBalance => {
    const balanceStr = balance ? formatEther(balance) : '0'
    const totalSupplyStr = totalSupply ? formatEther(totalSupply) : '0'
    const isLoading = balanceLoading || totalSupplyLoading
    const error = balanceError?.message || totalSupplyError?.message

    return {
      balance: balanceStr,
      totalSupply: totalSupplyStr,
      isLoading,
      error,
    }
  }, [balance, totalSupply, balanceLoading, totalSupplyLoading, balanceError, totalSupplyError])

  return {
    // Contract functions
    deposit,
    withdraw,
    getVaultBalance,
    
    // State
    isLoading: isLoading || isPendingTx || isConfirming,
    isSuccess,
    error: error || writeError?.message,
    hash,
    
    // Balance data
    balance: balance ? formatEther(balance) : '0',
    totalSupply: totalSupply ? formatEther(totalSupply) : '0',
    
    // Connection status
    isConnected,
    address,
  }
}
