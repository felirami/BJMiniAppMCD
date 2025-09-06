# Vault Contract Client

A minimal viem contract client for interacting with a Vault smart contract, integrated with Wagmi and the Farcaster Mini App connector.

## Features

- **Deposit Function**: Deposit ETH into the vault
- **Withdraw Function**: Withdraw ETH from the vault
- **Balance Queries**: View user balance and total vault supply
- **User Rejection Handling**: Clean handling of user rejection scenarios
- **Structured Results**: Consistent return types for all operations
- **Loading States**: Proper loading state management
- **Error Handling**: Comprehensive error handling with user-friendly messages

## Files

- `app/contracts/vault.ts` - Vault contract ABI and configuration
- `app/hooks/useVaultContract.ts` - Main contract interaction hook
- `app/components/VaultDemo.tsx` - Demo component showing usage
- `app/vault/page.tsx` - Vault demo page

## Usage

### Basic Setup

```typescript
import { useVaultContract } from '../hooks/useVaultContract'

function MyComponent() {
  const { 
    deposit, 
    withdraw, 
    getVaultBalance, 
    isLoading, 
    error, 
    balance 
  } = useVaultContract()

  // Your component logic
}
```

### Deposit ETH

```typescript
const handleDeposit = async () => {
  const result = await deposit('1.0') // Deposit 1 ETH
  
  if (result.success) {
    console.log('Deposit successful!', result.hash)
  } else {
    console.error('Deposit failed:', result.error)
  }
}
```

### Withdraw ETH

```typescript
const handleWithdraw = async () => {
  const result = await withdraw('0.5') // Withdraw 0.5 ETH
  
  if (result.success) {
    console.log('Withdrawal successful!', result.hash)
  } else {
    console.error('Withdrawal failed:', result.error)
  }
}
```

### Get Balance Information

```typescript
const vaultBalance = getVaultBalance()

console.log('User balance:', vaultBalance.balance)
console.log('Total supply:', vaultBalance.totalSupply)
console.log('Loading:', vaultBalance.isLoading)
```

## Contract Configuration

Update the contract address in `app/contracts/vault.ts`:

```typescript
export const VAULT_CONTRACT_ADDRESS = "0xYourContractAddress" as const
```

## Error Handling

The client handles various error scenarios:

- **User Rejection**: When user rejects the transaction
- **Insufficient Funds**: When user doesn't have enough ETH
- **Gas Estimation Errors**: When transaction gas estimation fails
- **Network Errors**: General network-related errors

## Return Types

### ContractResult

```typescript
interface ContractResult {
  success: boolean
  hash?: string
  error?: string
  isLoading: boolean
}
```

### VaultBalance

```typescript
interface VaultBalance {
  balance: string
  totalSupply: string
  isLoading: boolean
  error?: string
}
```

## Demo

Visit `/vault` in your app to see the interactive demo component that demonstrates all the vault contract functionality.

## Dependencies

- `viem` - Ethereum library for contract interactions
- `wagmi` - React hooks for Ethereum
- `@farcaster/miniapp-sdk` - Farcaster Mini App integration

## Notes

- The contract ABI is currently a placeholder. Replace with your actual contract ABI.
- The contract address is set to a placeholder. Update with your deployed contract address.
- All amounts are handled in ETH (converted to wei internally).
- The client automatically handles user rejection and provides appropriate feedback.
