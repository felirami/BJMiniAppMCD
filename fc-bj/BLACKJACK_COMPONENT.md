# Blackjack Component

A fully functional Blackjack game component built for the Farcaster Mini App.

## Features

### Game State Management
- **Client-side state**: All game state is managed client-side and keyed by Farcaster fid
- **Persistent state**: Game state persists across page refreshes for each user
- **Multi-user support**: Each Farcaster user has their own independent game state

### Game Features
- **Complete Blackjack rules**: Hit, Stand, Double Down, and proper dealer logic
- **Betting system**: Place bets with predefined amounts or go "All In"
- **Balance tracking**: Mock off-chain balance system (starting with $1,000)
- **Game history**: Timestamped log of all game actions and results
- **Real-time updates**: Game state updates immediately after each action

### UI Components
- **Balance display**: Shows current balance and current bet amount
- **Bet controls**: Quick bet buttons ($5, $10, $25, $50, $100, $250, $500) plus "All In"
- **Game controls**: Deal, Hit, Stand, and Double Down buttons
- **Card display**: Visual representation of player and dealer cards
- **Results log**: Scrollable history of all game actions with timestamps

### Game Logic
- **Proper scoring**: Handles Aces correctly (11 or 1)
- **Dealer rules**: Dealer hits on 16, stands on 17
- **Blackjack detection**: Automatic win for 21 on first two cards
- **Bust detection**: Automatic loss for going over 21
- **Double down**: Double bet and take exactly one more card
- **Win/loss tracking**: Proper payout calculations

## Usage

```tsx
import Blackjack from './components/Blackjack'

function PlayPage() {
  const { user } = useSession()
  
  return (
    <div>
      <Blackjack fid={user?.fid || null} />
    </div>
  )
}
```

## Props

- `fid: number | null` - The Farcaster user ID. If null, shows sign-in prompt
- `onGameUpdate?: (gameState: GameState) => void` - Optional callback for game state changes

## State Structure

```typescript
interface PlayerState {
  balance: number
  gameState: GameState
  gameHistory: string[]
}

interface GameState {
  playerCards: Card[]
  dealerCards: Card[]
  playerScore: number
  dealerScore: number
  gameOver: boolean
  message: string
  currentBet: number
  canDouble: boolean
  canSplit: boolean
}
```

## Testing

The component is designed to be easily testable with:
- Clean separation of game logic and UI
- State management that can be mocked
- Clear prop interfaces for testing
- Modular functions for game actions

To add tests, install testing dependencies:
```bash
npm install --save-dev @testing-library/react @testing-library/jest-dom @types/jest jest
```

## Future Enhancements

- **Bankroll integration**: Connect to actual on-chain or off-chain balance system
- **Split functionality**: Allow splitting pairs
- **Insurance**: Add insurance betting option
- **Multi-hand**: Support for multiple hands
- **Statistics**: Track win/loss ratios and other metrics
- **Animations**: Add card dealing animations
- **Sound effects**: Add audio feedback for game actions
