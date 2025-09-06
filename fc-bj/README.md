# FC BJ - Blackjack Mini App

A Farcaster Mini App for playing Blackjack built with Next.js and TypeScript.

## Features

- 🎮 Play Blackjack
- 👤 User account management with Quick Auth
- 🔐 Secure authentication with JWT sessions
- 🔗 Farcaster Mini App SDK integration
- 📱 Responsive design
- 🚀 Quick Auth with SIWF fallback
- 👤 Farcaster profile display with Neynar API
- ⚡ Profile data caching for better performance

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Copy the environment file and fill in your Farcaster app credentials:
```bash
cp env.example .env.local
```

3. Update `.env.local` with your Farcaster Mini App credentials:
```
NEXT_PUBLIC_FARCASTER_APP_ID=your_app_id_here
NEXT_PUBLIC_FARCASTER_APP_SECRET=your_app_secret_here
NEXT_PUBLIC_FARCASTER_REDIRECT_URI=your_redirect_uri_here

# Quick Auth Configuration
JWT_SECRET=your_jwt_secret_here_minimum_32_characters
NEXT_PUBLIC_APP_DOMAIN=localhost:3000

# Neynar API Configuration
NEYNAR_API_KEY=your_neynar_api_key_here
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Development with Tunnels

For Farcaster Mini App development, you'll need to use a tunnel to expose your local server with HTTPS. See [TUNNEL_SETUP.md](./TUNNEL_SETUP.md) for detailed instructions.

Quick start:
```bash
# Start development server
npm run dev:tunnel

# In another terminal, start ngrok
ngrok http 3000

# Update .env.local with the tunnel URL
# Then test in Farcaster Mini App Preview tool
```

## Pages

- `/` - Landing page with game instructions
- `/play` - Blackjack game with user profile display
- `/account` - User account and settings

## API Endpoints

- `GET /api/profile?fid={fid}` - Fetch Farcaster profile data using Neynar API
  - Returns: FID, username, display name, avatar, bio, follower/following counts
  - Cached for 5 minutes to improve performance

## Authentication

This app implements a comprehensive authentication system:

- **Quick Auth**: Primary authentication method using Farcaster's Quick Auth service
- **SIWF Fallback**: Sign In With Farcaster as fallback when Quick Auth is unavailable
- **JWT Sessions**: Secure server-side session management with httpOnly cookies
- **Auto-authentication**: Automatic sign-in on first visit

### Authentication Flow

1. On first visit, the app attempts Quick Auth
2. If Quick Auth fails, falls back to SIWF with `acceptAuthAddress: true`
3. Server verifies the authentication and creates a secure JWT session
4. Session is stored in an httpOnly cookie for security

## Available Scripts

- `npm run dev` - Start development server on localhost:3000
- `npm run dev:tunnel` - Start development server for tunnel usage (same as dev, explicit port)
- `npm run build` - Build the application for production
- `npm run start` - Start the production server
- `npm run lint` - Run ESLint

## Tech Stack

- Next.js 14
- TypeScript
- Farcaster Mini App SDK
- @farcaster/quick-auth
- @farcaster/auth-client
- @neynar/nodejs-sdk
- JWT (jose library)
- React 18
