import { createConfig, http } from 'wagmi'
import { mainnet, sepolia, base, baseSepolia } from 'wagmi/chains'
import { sdk } from '@farcaster/miniapp-sdk'
import { injected } from 'wagmi/connectors'

// Create a custom connector for Farcaster Mini App
const farcasterConnector = injected({
  shimDisconnect: true,
})

// Wagmi configuration
export const config = createConfig({
  chains: [mainnet, sepolia, base, baseSepolia],
  connectors: [farcasterConnector],
  transports: {
    [mainnet.id]: http(),
    [sepolia.id]: http(),
    [base.id]: http(),
    [baseSepolia.id]: http(),
  },
})

export default config
