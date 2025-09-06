import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { FarcasterProvider } from './components/FarcasterProvider'
import { WagmiProviderWrapper } from './providers/WagmiProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'FC BJ - Blackjack Mini App',
  description: 'A Farcaster Mini App for playing Blackjack with friends',
  manifest: '/manifest.json',
  icons: {
    icon: '/icon-192.png',
    apple: '/icon-192.png',
  },
  openGraph: {
    title: 'FC BJ - Blackjack Mini App',
    description: 'A Farcaster Mini App for playing Blackjack with friends',
    type: 'website',
    images: [
      {
        url: '/screenshot-1.png',
        width: 1280,
        height: 720,
        alt: 'FC BJ - Blackjack Mini App Screenshot',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FC BJ - Blackjack Mini App',
    description: 'A Farcaster Mini App for playing Blackjack with friends',
    images: ['/screenshot-1.png'],
  },
  other: {
    'farcaster:app_id': process.env.NEXT_PUBLIC_FARCASTER_APP_ID || '',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://auth.farcaster.xyz" />
      </head>
      <body className={inter.className}>
        <FarcasterProvider>
          <WagmiProviderWrapper>
            {children}
          </WagmiProviderWrapper>
        </FarcasterProvider>
      </body>
    </html>
  )
}
