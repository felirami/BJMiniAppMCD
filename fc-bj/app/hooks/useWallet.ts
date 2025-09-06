'use client'

import { useAccount, useChainId, useConnect, useDisconnect } from 'wagmi'
import { useSendTransaction as useWagmiSendTransaction, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther, type Address } from 'viem'
import { useState, useEffect } from 'react'
import { sdk } from '@farcaster/miniapp-sdk'

// Hook to get active account and chain
export function useWallet() {
  const { address, isConnected, connector } = useAccount()
  const chainId = useChainId()
  const { connect, connectors, isPending } = useConnect()
  const { disconnect } = useDisconnect()
  const [farcasterProvider, setFarcasterProvider] = useState<any>(null)

  // Set up the Farcaster provider
  useEffect(() => {
    const setupProvider = async () => {
      try {
        if (typeof window !== 'undefined') {
          const provider = sdk.wallet.getEthereumProvider()
          if (provider) {
            // Inject the provider into the window object for the injected connector
            ;(window as any).ethereum = provider
            setFarcasterProvider(provider)
          }
        }
      } catch (error) {
        console.warn('Failed to setup Farcaster provider:', error)
      }
    }

    setupProvider()
  }, [])

  return {
    address,
    isConnected,
    chainId,
    connector,
    connect,
    connectors,
    isPending,
    disconnect,
    farcasterProvider,
  }
}

// Hook to send transactions
export function useSendTransaction() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  
  const { data: hash, sendTransaction, isPending: isPendingTx } = useWagmiSendTransaction()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  })

  const sendTx = async (to: Address, value: string) => {
    try {
      setIsLoading(true)
      setError(null)
      
      await sendTransaction({
        to,
        value: parseEther(value),
      })
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Transaction failed'))
    } finally {
      setIsLoading(false)
    }
  }

  return {
    sendTransaction: sendTx,
    hash,
    isLoading: isLoading || isPendingTx || isConfirming,
    isSuccess,
    error,
  }
}
