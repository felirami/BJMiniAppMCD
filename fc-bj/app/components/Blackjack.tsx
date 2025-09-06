'use client'

import { useState, useEffect, useCallback } from 'react'

export interface Card {
  suit: string
  value: string
  points: number
}

export interface GameState {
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

export interface PlayerState {
  balance: number
  gameState: GameState
  gameHistory: string[]
}

interface BlackjackProps {
  fid: number | null
  onGameUpdate?: (gameState: GameState) => void
}

const SUITS = ['♠', '♥', '♦', '♣']
const VALUES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
const BET_AMOUNTS = [5, 10, 25, 50, 100, 250, 500]

export default function Blackjack({ fid, onGameUpdate }: BlackjackProps) {
  // Client-side state management keyed by Farcaster fid
  const [playerStates, setPlayerStates] = useState<Record<number, PlayerState>>({})
  
  const currentPlayer = fid ? playerStates[fid] : null
  const gameState = currentPlayer?.gameState || {
    playerCards: [],
    dealerCards: [],
    playerScore: 0,
    dealerScore: 0,
    gameOver: false,
    message: 'Place a bet and click "Deal" to start',
    currentBet: 0,
    canDouble: false,
    canSplit: false
  }
  const balance = currentPlayer?.balance || 1000 // Mock starting balance
  const gameHistory = currentPlayer?.gameHistory || []

  // Initialize player state if not exists
  useEffect(() => {
    if (fid && !playerStates[fid]) {
      setPlayerStates(prev => ({
        ...prev,
        [fid]: {
          balance: 1000, // Mock starting balance
          gameState: {
            playerCards: [],
            dealerCards: [],
            playerScore: 0,
            dealerScore: 0,
            gameOver: false,
            message: 'Place a bet and click "Deal" to start',
            currentBet: 0,
            canDouble: false,
            canSplit: false
          },
          gameHistory: []
        }
      }))
    }
  }, [fid, playerStates])

  const updatePlayerState = useCallback((updates: Partial<PlayerState>) => {
    if (!fid) return
    
    setPlayerStates(prev => ({
      ...prev,
      [fid]: {
        ...prev[fid],
        ...updates
      }
    }))
  }, [fid])

  const createDeck = (): Card[] => {
    const deck: Card[] = []
    for (const suit of SUITS) {
      for (const value of VALUES) {
        let points = parseInt(value)
        if (value === 'A') points = 11
        else if (['J', 'Q', 'K'].includes(value)) points = 10
        
        deck.push({ suit, value, points })
      }
    }
    return deck
  }

  const shuffleDeck = (deck: Card[]): Card[] => {
    const shuffled = [...deck]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }

  const calculateScore = (cards: Card[]): number => {
    let score = cards.reduce((sum, card) => sum + card.points, 0)
    let aces = cards.filter(card => card.value === 'A').length
    
    while (score > 21 && aces > 0) {
      score -= 10
      aces--
    }
    
    return score
  }

  const dealCard = (deck: Card[]): { card: Card; newDeck: Card[] } => {
    const newDeck = [...deck]
    const card = newDeck.pop()!
    return { card, newDeck }
  }

  const addToHistory = (message: string) => {
    if (!fid) return
    
    const timestamp = new Date().toLocaleTimeString()
    const historyEntry = `[${timestamp}] ${message}`
    
    updatePlayerState({
      gameHistory: [...gameHistory, historyEntry]
    })
  }

  const placeBet = (amount: number) => {
    if (!fid || gameState.gameOver === false && gameState.playerCards.length > 0) return
    
    if (amount > balance) {
      addToHistory(`Insufficient balance for bet of $${amount}`)
      return
    }

    updatePlayerState({
      gameState: {
        ...gameState,
        currentBet: amount,
        message: `Bet placed: $${amount}. Click "Deal" to start.`
      }
    })
    
    addToHistory(`Placed bet: $${amount}`)
  }

  const dealNewGame = () => {
    if (!fid || gameState.currentBet === 0) {
      addToHistory('Please place a bet first')
      return
    }

    const deck = shuffleDeck(createDeck())
    const { card: playerCard1, newDeck: deck1 } = dealCard(deck)
    const { card: dealerCard1, newDeck: deck2 } = dealCard(deck1)
    const { card: playerCard2, newDeck: deck3 } = dealCard(deck2)
    const { card: dealerCard2, newDeck: finalDeck } = dealCard(deck3)

    const playerCards = [playerCard1, playerCard2]
    const dealerCards = [dealerCard1, dealerCard2]

    const playerScore = calculateScore(playerCards)
    const dealerScore = calculateScore(dealerCards)

    const canDouble = playerCards.length === 2 && balance >= gameState.currentBet
    const canSplit = playerCards.length === 2 && 
      playerCards[0].value === playerCards[1].value && 
      balance >= gameState.currentBet

    let message = ''
    if (playerScore === 21) {
      message = 'Blackjack! You win!'
      addToHistory(`Blackjack! Won $${Math.floor(gameState.currentBet * 1.5)}`)
      updatePlayerState({
        balance: balance + Math.floor(gameState.currentBet * 1.5)
      })
    } else {
      message = 'Hit, Stand, or Double?'
    }

    const newGameState: GameState = {
      playerCards,
      dealerCards,
      playerScore,
      dealerScore,
      gameOver: playerScore === 21,
      message,
      currentBet: gameState.currentBet,
      canDouble,
      canSplit
    }

    updatePlayerState({
      gameState: newGameState
    })

    onGameUpdate?.(newGameState)
  }

  const hit = () => {
    if (!fid || gameState.gameOver) return

    const deck = shuffleDeck(createDeck())
    const { card: newCard } = dealCard(deck)
    const newPlayerCards = [...gameState.playerCards, newCard]
    const newPlayerScore = calculateScore(newPlayerCards)

    let message = ''
    let gameOver = false
    let newBalance = balance

    if (newPlayerScore > 21) {
      message = 'Bust! You lose!'
      gameOver = true
      newBalance = balance - gameState.currentBet
      addToHistory(`Bust! Lost $${gameState.currentBet}`)
    } else if (newPlayerScore === 21) {
      message = '21! You win!'
      gameOver = true
      newBalance = balance + gameState.currentBet
      addToHistory(`21! Won $${gameState.currentBet}`)
    } else {
      message = 'Hit or Stand?'
    }

    const newGameState: GameState = {
      ...gameState,
      playerCards: newPlayerCards,
      playerScore: newPlayerScore,
      gameOver,
      message,
      canDouble: false,
      canSplit: false
    }

    updatePlayerState({
      gameState: newGameState,
      balance: newBalance
    })

    onGameUpdate?.(newGameState)
  }

  const stand = () => {
    if (!fid || gameState.gameOver) return

    let dealerCards = [...gameState.dealerCards]
    let dealerScore = calculateScore(dealerCards)

    // Dealer hits until 17 or higher
    while (dealerScore < 17) {
      const deck = shuffleDeck(createDeck())
      const { card: newCard } = dealCard(deck)
      dealerCards.push(newCard)
      dealerScore = calculateScore(dealerCards)
    }

    let message = ''
    let newBalance = balance

    if (dealerScore > 21) {
      message = 'Dealer busts! You win!'
      newBalance = balance + gameState.currentBet
      addToHistory(`Dealer bust! Won $${gameState.currentBet}`)
    } else if (dealerScore > gameState.playerScore) {
      message = 'Dealer wins!'
      newBalance = balance - gameState.currentBet
      addToHistory(`Dealer wins! Lost $${gameState.currentBet}`)
    } else if (dealerScore < gameState.playerScore) {
      message = 'You win!'
      newBalance = balance + gameState.currentBet
      addToHistory(`You win! Won $${gameState.currentBet}`)
    } else {
      message = 'Push! It\'s a tie!'
      addToHistory(`Push! Bet returned`)
    }

    const newGameState: GameState = {
      ...gameState,
      dealerCards,
      dealerScore,
      gameOver: true,
      message,
      canDouble: false,
      canSplit: false
    }

    updatePlayerState({
      gameState: newGameState,
      balance: newBalance
    })

    onGameUpdate?.(newGameState)
  }

  const doubleDown = () => {
    if (!fid || !gameState.canDouble || gameState.gameOver) return

    if (balance < gameState.currentBet) {
      addToHistory('Insufficient balance to double down')
      return
    }

    const newBet = gameState.currentBet * 2
    updatePlayerState({
      gameState: {
        ...gameState,
        currentBet: newBet,
        canDouble: false,
        canSplit: false
      }
    })

    addToHistory(`Doubled down! New bet: $${newBet}`)
    
    // After doubling, automatically hit once and then stand
    hit()
    if (!gameState.gameOver) {
      setTimeout(() => stand(), 500)
    }
  }

  const renderCard = (card: Card, index: number) => (
    <div key={index} className="card" style={{ 
      border: '1px solid #333', 
      borderRadius: '8px', 
      padding: '0.75rem', 
      margin: '0.25rem',
      minWidth: '70px',
      textAlign: 'center',
      backgroundColor: 'white',
      color: 'black',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      fontSize: '1.1rem',
      fontWeight: 'bold'
    }}>
      <div>{card.value}</div>
      <div style={{ fontSize: '1.2rem' }}>{card.suit}</div>
    </div>
  )

  if (!fid) {
    return (
      <div className="card">
        <h2>Blackjack</h2>
        <p>Please sign in to play Blackjack</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Balance and Bet Controls */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Blackjack</h2>
          <div className="text-right">
            <div className="text-lg font-semibold">Balance: ${balance.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Current Bet: ${gameState.currentBet}</div>
          </div>
        </div>

        {/* Bet Controls */}
        {gameState.gameOver && (
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Place Your Bet</h3>
            <div className="flex flex-wrap gap-2">
              {BET_AMOUNTS.map(amount => (
                <button
                  key={amount}
                  onClick={() => placeBet(amount)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    gameState.currentBet === amount
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                  }`}
                  disabled={amount > balance}
                >
                  ${amount}
                </button>
              ))}
              <button
                onClick={() => placeBet(balance)}
                className="px-4 py-2 rounded-lg font-medium bg-red-200 text-red-800 hover:bg-red-300 transition-colors"
                disabled={balance === 0}
              >
                All In (${balance})
              </button>
            </div>
          </div>
        )}

        {/* Game Controls */}
        <div className="flex flex-wrap gap-2 mb-4">
          <button 
            onClick={dealNewGame} 
            className="btn bg-green-600 hover:bg-green-700"
            disabled={gameState.currentBet === 0}
          >
            Deal
          </button>
          <button 
            onClick={hit} 
            className="btn bg-blue-600 hover:bg-blue-700"
            disabled={gameState.gameOver || gameState.playerCards.length === 0}
          >
            Hit
          </button>
          <button 
            onClick={stand} 
            className="btn bg-yellow-600 hover:bg-yellow-700"
            disabled={gameState.gameOver || gameState.playerCards.length === 0}
          >
            Stand
          </button>
          <button 
            onClick={doubleDown} 
            className="btn bg-purple-600 hover:bg-purple-700"
            disabled={!gameState.canDouble}
          >
            Double Down
          </button>
        </div>

        <div className="text-center text-lg font-semibold text-gray-700">
          {gameState.message}
        </div>
      </div>

      {/* Game Area */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Dealer */}
        <div className="card">
          <h3 className="text-xl font-bold mb-3">
            Dealer {gameState.gameOver ? `(${gameState.dealerScore})` : `(${gameState.dealerCards.length > 0 ? gameState.dealerCards[0].points : 0}+)`}
          </h3>
          <div className="flex flex-wrap">
            {gameState.dealerCards.map((card, index) => (
              <div key={index}>
                {renderCard(card, index)}
              </div>
            ))}
          </div>
        </div>

        {/* Player */}
        <div className="card">
          <h3 className="text-xl font-bold mb-3">
            Player ({gameState.playerScore})
          </h3>
          <div className="flex flex-wrap">
            {gameState.playerCards.map((card, index) => (
              <div key={index}>
                {renderCard(card, index)}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Results Log */}
      <div className="card">
        <h3 className="text-lg font-bold mb-3">Game History</h3>
        <div className="bg-gray-100 p-4 rounded-lg max-h-48 overflow-y-auto">
          {gameHistory.length === 0 ? (
            <p className="text-gray-500 italic">No games played yet</p>
          ) : (
            <div className="space-y-1">
              {gameHistory.slice(-20).reverse().map((entry, index) => (
                <div key={index} className="text-sm font-mono text-gray-700">
                  {entry}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
