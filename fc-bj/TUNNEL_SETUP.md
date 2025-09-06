# Tunnel Setup for Farcaster Mini App Development

This guide explains how to set up tunneling for local development of your Farcaster Mini App using ngrok or cloudflared.

## Why Use Tunnels?

Farcaster Mini Apps require HTTPS and a publicly accessible URL for testing. Since local development typically runs on `localhost:3000` (HTTP), you need a tunnel to:

1. Expose your local development server to the internet
2. Provide HTTPS access for Farcaster Mini App requirements
3. Test the Mini App in the Farcaster client

## Prerequisites

- Node.js and npm installed
- Your Farcaster Mini App credentials configured in `.env.local`
- One of the following tunneling services:
  - [ngrok](https://ngrok.com/) (recommended)
  - [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/)

## Setup Instructions

### Option 1: Using ngrok (Recommended)

1. **Install ngrok:**
   ```bash
   # macOS (using Homebrew)
   brew install ngrok/ngrok/ngrok
   
   # Or download from https://ngrok.com/download
   ```

2. **Sign up and get your auth token:**
   - Go to [ngrok.com](https://ngrok.com) and create an account
   - Get your auth token from the dashboard
   - Configure ngrok: `ngrok config add-authtoken YOUR_TOKEN`

3. **Start your development server:**
   ```bash
   npm run dev:tunnel
   ```

4. **In a new terminal, create a tunnel:**
   ```bash
   ngrok http 3000
   ```

5. **Copy the HTTPS URL:**
   - ngrok will display something like: `https://abc123.ngrok.io`
   - Copy this URL for the next steps

### Option 2: Using cloudflared

1. **Install cloudflared:**
   ```bash
   # macOS (using Homebrew)
   brew install cloudflared
   
   # Or download from https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/
   ```

2. **Start your development server:**
   ```bash
   npm run dev:tunnel
   ```

3. **In a new terminal, create a tunnel:**
   ```bash
   cloudflared tunnel --url http://localhost:3000
   ```

4. **Copy the HTTPS URL:**
   - cloudflared will display something like: `https://random-words.trycloudflare.com`
   - Copy this URL for the next steps

## Farcaster Mini App Preview Setup

### Step 1: Update Environment Variables

Update your `.env.local` file with the tunnel URL:

```bash
# Replace with your actual tunnel URL
NEXT_PUBLIC_APP_DOMAIN=abc123.ngrok.io
# or
NEXT_PUBLIC_APP_DOMAIN=random-words.trycloudflare.com
```

### Step 2: Access Farcaster Mini App Preview

1. **Open the Farcaster Mini App Preview tool:**
   - Go to [https://warpcast.com/~/developers](https://warpcast.com/~/developers)
   - Or use the direct URL: `https://warpcast.com/~/developers/miniapps`

2. **Add your Mini App:**
   - Click "Add Mini App" or "Create Mini App"
   - Enter your tunnel URL: `https://your-tunnel-url.ngrok.io`
   - Fill in the required fields:
     - **App Name**: Your app name (e.g., "FC BJ Blackjack")
     - **Description**: Brief description of your app
     - **Icon URL**: URL to your app icon (optional)

3. **Configure Mini App Settings:**
   - **Manifest URL**: `https://your-tunnel-url.ngrok.io/manifest.json`
   - **Home URL**: `https://your-tunnel-url.ngrok.io`
   - **Permissions**: Configure as needed for your app

### Step 3: Test Your Mini App

1. **Open the Mini App in Warpcast:**
   - Go to your Mini App in the developers dashboard
   - Click "Open in Warpcast" or "Preview"
   - The Mini App should load in the Warpcast client

2. **Test Authentication:**
   - Try the Quick Auth flow
   - Test the SIWF fallback if needed
   - Verify profile data loads correctly

## Important Limitations

### ⚠️ Tunnel Limitations

1. **addMiniApp Won't Work:**
   - The `addMiniApp` function from the Farcaster Mini App SDK will not work with tunnel URLs
   - This is because Farcaster validates the domain against registered Mini Apps
   - You must manually add the Mini App through the developers dashboard

2. **Manifest Domain Must Match:**
   - The domain in your manifest.json must exactly match the tunnel URL
   - If you restart ngrok/cloudflared and get a new URL, you must:
     - Update your `.env.local` file
     - Restart your development server
     - Update the Mini App configuration in the developers dashboard

3. **Session Persistence:**
   - JWT sessions may not persist across tunnel URL changes
   - Users may need to re-authenticate when the tunnel URL changes

4. **Rate Limiting:**
   - Free ngrok accounts have rate limits
   - Free cloudflared tunnels may have bandwidth limitations

5. **Security Considerations:**
   - Tunnel URLs are publicly accessible
   - Don't expose sensitive data in development
   - Use environment variables for all secrets

### 🔧 Troubleshooting

1. **"Invalid domain" errors:**
   - Ensure your tunnel URL is HTTPS
   - Check that the domain in `.env.local` matches exactly
   - Restart your development server after changing the domain

2. **Authentication failures:**
   - Verify your Farcaster app credentials in `.env.local`
   - Check that the redirect URI matches your tunnel URL
   - Ensure your Mini App is properly configured in the developers dashboard

3. **CORS errors:**
   - Add your tunnel domain to CORS settings if applicable
   - Check that all API calls use the correct domain

4. **Tunnel connection issues:**
   - Restart the tunnel service
   - Check your internet connection
   - Try a different tunnel service if one fails

## Development Workflow

1. **Start development:**
   ```bash
   npm run dev:tunnel
   ```

2. **Start tunnel (in new terminal):**
   ```bash
   ngrok http 3000
   # or
   cloudflared tunnel --url http://localhost:3000
   ```

3. **Update environment:**
   - Copy the tunnel URL to `.env.local`
   - Restart the dev server if needed

4. **Test in Farcaster:**
   - Open the developers dashboard
   - Update Mini App URL if needed
   - Test the Mini App in Warpcast

## Production Deployment

For production, you'll need:
- A real domain with HTTPS
- Proper DNS configuration
- SSL certificate
- Update all environment variables with the production domain

The tunnel setup is only for development and testing purposes.
