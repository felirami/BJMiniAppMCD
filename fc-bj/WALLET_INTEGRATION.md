# Wallet Integration with Wagmi

This project integrates Wagmi with the Farcaster Mini App SDK to provide blockchain wallet functionality.

## Features

- **Wallet Connection**: Connect to the Farcaster Mini App wallet using `sdk.wallet.getEthereumProvider()`
- **Account Management**: Read active account address and chain ID
- **Transaction Sending**: Send basic ETH transactions
- **Multi-chain Support**: Supports Mainnet, Sepolia, Base, and Base Sepolia

## Configuration

### Wagmi Config (`app/config/wagmi.ts`)
- Custom Farcaster Mini App connector
- Multi-chain support with HTTP transports
- Error handling for provider access

### Providers (`app/providers/WagmiProvider.tsx`)
- WagmiProvider wrapper with React Query integration
- Properly nested within FarcasterProvider

## Hooks

### `useWallet()` (`app/hooks/useWallet.ts`)
Provides wallet connection state and utilities:
- `address`: Connected wallet address
- `isConnected`: Connection status
- `chainId`: Current chain ID
- `connect()`: Connect to wallet
- `disconnect()`: Disconnect wallet

### `useSendTransaction()` (`app/hooks/useWallet.ts`)
Handles transaction sending:
- `sendTransaction(to, value)`: Send ETH transaction
- `hash`: Transaction hash
- `isLoading`: Loading state
- `isSuccess`: Success state
- `error`: Error state

## Usage Example

```tsx
import { useWallet, useSendTransaction } from '../hooks/useWallet'

function MyComponent() {
  const { address, isConnected, connect } = useWallet()
  const { sendTransaction, isLoading } = useSendTransaction()

  const handleSend = async () => {
    await sendTransaction('0x...', '0.001') // Send 0.001 ETH
  }

  return (
    <div>
      {isConnected ? (
        <div>
          <p>Address: {address}</p>
          <button onClick={handleSend} disabled={isLoading}>
            Send Transaction
          </button>
        </div>
      ) : (
        <button onClick={connect}>Connect Wallet</button>
      )}
    </div>
  )
}
```

## Demo Component

The `WalletDemo` component (`app/components/WalletDemo.tsx`) provides a complete example of:
- Wallet connection/disconnection
- Displaying wallet information
- Sending transactions with form inputs
- Error handling and success states

## Dependencies

- `wagmi`: React hooks for Ethereum
- `viem`: TypeScript interface for Ethereum
- `@tanstack/react-query`: Data fetching and caching
- `@farcaster/miniapp-sdk`: Farcaster Mini App SDK

## Notes

- The wallet provider is automatically available when running as a Farcaster Mini App
- The connector includes error handling for cases where the SDK is not available
- All wallet operations are properly typed with TypeScript
