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
    description: 'AI, software and security for small businesses, creators and individuals. Built in Los Angeles.',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Linear Arc Creative: Engineering what comes next.' }]
  },
  twitter: { card: 'summary_large_image', images: ['/og.jpg'] }
}

export const viewport: Viewport = { themeColor: '#140c2c' }

// What the page may load. GitHub Pages can't send security headers, so the policy rides in a meta tag.
// Google Calendar is the only framed site; the message form posts to Google Forms.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "media-src 'self'",
  "font-src 'self'",
  'frame-src https://calendar.google.com',
  "connect-src 'self' https://docs.google.com",
  "form-action 'self' https://docs.google.com",
  "base-uri 'self'",
  "object-src 'none'",
  'upgrade-insecure-requests'
].join('; ')

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en' className={`${jakarta.variable} ${orbitron.variable}`}>
      <head>
        <meta httpEquiv='Content-Security-Policy' content={CSP} />
        <meta name='referrer' content='strict-origin-when-cross-origin' />
        <link rel='preload' as='image' href='/media/lac-silhouette-v2.jpg' fetchPriority='high' />
      </head>
      <body>{children}</body>
    </html>
  )
}
