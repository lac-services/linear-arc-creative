import type { Metadata, Viewport } from 'next'
import { Orbitron, Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({ variable: '--font-jakarta', subsets: ['latin'], weight: 'variable' })
const orbitron = Orbitron({ variable: '--font-orbitron', subsets: ['latin'], weight: 'variable' })

export const metadata: Metadata = {
  metadataBase: new URL('https://lineararccreative.com'),
  title: 'Linear Arc Creative: Engineering what comes next',
  description:
    'Linear Arc Creative is an applied intelligence and advanced systems studio in Los Angeles. We set up AI, build software and keep it secure for small businesses, creators and individuals.',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'Linear Arc Creative',
    url: 'https://lineararccreative.com/',
    title: 'Linear Arc Creative: Engineering what comes next',
    description: 'AI, software and security for small businesses, creators and individuals. Built in Los Angeles.'
  },
  twitter: { card: 'summary_large_image' }
}

export const viewport: Viewport = { themeColor: '#ffffff' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en' className={`${jakarta.variable} ${orbitron.variable}`}>
      <body>{children}</body>
    </html>
  )
}
