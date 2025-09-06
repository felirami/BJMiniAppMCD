/**
 * CAIP-19 token identifiers for common tokens
 * @see https://github.com/ChainAgnostic/CAIPs/blob/master/CAIPs/caip-19.md
 */

export const TOKENS = {
  // Base network tokens
  BASE_USDC: 'eip155:8453/erc20:0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
  BASE_ETH: 'eip155:8453/native',
  
  // Ethereum mainnet tokens
  ETH: 'eip155:1/native',
  MAINNET_USDC: 'eip155:1/erc20:0xA0b86a33E6441b8c4C8C0e4A0e4A0e4A0e4A0e4A0',
  
  // Optimism tokens
  OP_ETH: 'eip155:10/native',
  OP_USDC: 'eip155:10/erc20:0x7F5c764cBc14f9669B88837ca1490cCa17c31607',
  
  // Arbitrum tokens
  ARB_ETH: 'eip155:42161/native',
  ARB_USDC: 'eip155:42161/erc20:0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
} as const

/**
 * Token metadata for display purposes
 */
export const TOKEN_METADATA = {
  [TOKENS.BASE_USDC]: {
    symbol: 'USDC',
    name: 'USD Coin',
    decimals: 6,
    network: 'Base',
  },
  [TOKENS.BASE_ETH]: {
    symbol: 'ETH',
    name: 'Ethereum',
    decimals: 18,
    network: 'Base',
  },
  [TOKENS.ETH]: {
    symbol: 'ETH',
    name: 'Ethereum',
    decimals: 18,
    network: 'Ethereum',
  },
  [TOKENS.OP_ETH]: {
    symbol: 'ETH',
    name: 'Ethereum',
    decimals: 18,
    network: 'Optimism',
  },
  [TOKENS.OP_USDC]: {
    symbol: 'USDC',
    name: 'USD Coin',
    decimals: 6,
    network: 'Optimism',
  },
  [TOKENS.ARB_ETH]: {
    symbol: 'ETH',
    name: 'Ethereum',
    decimals: 18,
    network: 'Arbitrum',
  },
  [TOKENS.ARB_USDC]: {
    symbol: 'USDC',
    name: 'USD Coin',
    decimals: 6,
    network: 'Arbitrum',
  },
} as const

/**
 * Helper function to format token amounts based on their decimals
 */
export const formatTokenAmount = (amount: string, decimals: number): string => {
  return (parseFloat(amount) / Math.pow(10, decimals)).toFixed(decimals)
}

/**
 * Helper function to convert human-readable amount to token units
 */
export const parseTokenAmount = (amount: string, decimals: number): string => {
  return Math.floor(parseFloat(amount) * Math.pow(10, decimals)).toString()
}

/**
 * Common swap examples
 */
export const SWAP_EXAMPLES = {
  USDC_TO_ETH_BASE: {
    sellToken: TOKENS.BASE_USDC,
    buyToken: TOKENS.BASE_ETH,
    sellAmount: parseTokenAmount('1', 6), // 1 USDC
    description: '1 USDC → ETH (Base)',
  },
  ETH_TO_USDC_BASE: {
    sellToken: TOKENS.BASE_ETH,
    buyToken: TOKENS.BASE_USDC,
    sellAmount: parseTokenAmount('0.001', 18), // 0.001 ETH
    description: '0.001 ETH → USDC (Base)',
  },
  ETH_TO_USDC_MAINNET: {
    sellToken: TOKENS.ETH,
    buyToken: TOKENS.MAINNET_USDC,
    sellAmount: parseTokenAmount('0.001', 18), // 0.001 ETH
    description: '0.001 ETH → USDC (Ethereum)',
  },
} as const
