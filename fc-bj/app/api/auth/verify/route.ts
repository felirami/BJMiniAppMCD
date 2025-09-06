import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@farcaster/quick-auth'
import { verifySignInMessage, createAppClient, viemConnector } from '@farcaster/auth-client'
import { SignJWT, jwtVerify } from 'jose'

const quickAuthClient = createClient()

// Create auth client for SIWF verification
const authClient = createAppClient({
  ethereum: viemConnector(),
  relay: 'https://relay.farcaster.xyz'
})

// Helper function to get user information from FID
async function resolveUser(fid: number) {
  try {
    const res = await fetch(
      `https://api.farcaster.xyz/fc/primary-address?fid=${fid}&protocol=ethereum`,
    )
    if (res.ok) {
      const data = await res.json() as {
        result: {
          address: {
            fid: number
            protocol: 'ethereum' | 'solana'
            address: string
          }
        }
      }
      const { result } = data
      return {
        fid,
        primaryAddress: result.address.address,
      }
    }
  } catch (error) {
    console.error('Failed to resolve user address:', error)
  }
  
  return {
    fid,
    primaryAddress: undefined,
  }
}

// Helper function to create a session JWT
async function createSessionJWT(fid: number, primaryAddress?: string) {
  const secret = new TextEncoder().encode(process.env.JWT_SECRET!)
  const now = Math.floor(Date.now() / 1000)
  
  return await new SignJWT({
    fid,
    primaryAddress,
    type: 'session'
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(now)
    .setExpirationTime(now + 7 * 24 * 60 * 60) // 7 days
    .setIssuer(process.env.NEXT_PUBLIC_APP_DOMAIN!)
    .setAudience(process.env.NEXT_PUBLIC_APP_DOMAIN!)
    .setSubject(fid.toString())
    .sign(secret)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { token, message, signature, nonce } = body

    // Try Quick Auth first if token is provided
    if (token) {
      try {
        const payload = await quickAuthClient.verifyJwt({
          token,
          domain: process.env.NEXT_PUBLIC_APP_DOMAIN!,
        })

        const user = await resolveUser(payload.sub)
        const sessionJWT = await createSessionJWT(user.fid, user.primaryAddress)

        const response = NextResponse.json({ 
          success: true, 
          user: {
            fid: user.fid,
            primaryAddress: user.primaryAddress
          }
        })

        // Set httpOnly session cookie
        response.cookies.set('session', sessionJWT, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 7 * 24 * 60 * 60, // 7 days
          path: '/'
        })

        return response
      } catch (error) {
        console.error('Quick Auth verification failed:', error)
        // Fall through to SIWF verification
      }
    }

    // Fallback to SIWF verification
    if (message && signature && nonce) {
      try {
        const verifyResult = await verifySignInMessage(authClient, {
          message,
          signature,
          domain: process.env.NEXT_PUBLIC_APP_DOMAIN!,
          nonce,
          acceptAuthAddress: true
        })

        if (!verifyResult.isError) {
          const user = await resolveUser(verifyResult.fid)
          const sessionJWT = await createSessionJWT(user.fid, user.primaryAddress)

          const response = NextResponse.json({ 
            success: true, 
            user: {
              fid: user.fid,
              primaryAddress: user.primaryAddress
            }
          })

          // Set httpOnly session cookie
          response.cookies.set('session', sessionJWT, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60, // 7 days
            path: '/'
          })

          return response
        }
      } catch (error) {
        console.error('SIWF verification failed:', error)
      }
    }

    return NextResponse.json(
      { success: false, error: 'Invalid authentication credentials' },
      { status: 401 }
    )
  } catch (error) {
    console.error('Auth verification error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// GET endpoint to check current session
export async function GET(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session')
    
    if (!sessionCookie) {
      return NextResponse.json(
        { success: false, error: 'No session found' },
        { status: 401 }
      )
    }

    // Verify the session JWT
    const secret = new TextEncoder().encode(process.env.JWT_SECRET!)
    const { payload } = await jwtVerify(sessionCookie.value, secret, {
      issuer: process.env.NEXT_PUBLIC_APP_DOMAIN!,
      audience: process.env.NEXT_PUBLIC_APP_DOMAIN!,
    })

    if (payload.type !== 'session') {
      return NextResponse.json(
        { success: false, error: 'Invalid session type' },
        { status: 401 }
      )
    }

    return NextResponse.json({
      success: true,
      user: {
        fid: payload.fid,
        primaryAddress: payload.primaryAddress
      }
    })
  } catch (error) {
    console.error('Session verification error:', error)
    return NextResponse.json(
      { success: false, error: 'Invalid session' },
      { status: 401 }
    )
  }
}

// DELETE endpoint to sign out (clear session)
export async function DELETE() {
  const response = NextResponse.json({ success: true })
  
  // Clear the session cookie
  response.cookies.set('session', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/'
  })

  return response
}
