'use client'

import Provably from '@/components/ui/provably'
import type { ProvablyCredential } from '@/components/ui/provably'
import { CTA } from './SiteNav'

// Sample setups, one per kind of help we give: the creative side first, then business systems. Illustrations, not client work.
const CREDENTIALS: ProvablyCredential[] = [
  {
    title: 'Creator Match',
    recipient: 'Brands + creators',
    before: 'Guessing which creators fit, chasing DMs',
    accent: '#D9466F',
    icon: 'network',
    skills: ['Brief and audience fit', 'Hand-picked shortlist', 'Terms and disclosure', 'Campaign results']
  },
  {
    title: 'Brand and website',
    recipient: 'Your site and shop',
    before: 'A site that doesn’t sound or sell like you',
    accent: '#6D28D9',
    icon: 'globe',
    skills: ['Brand voice and look', 'Website or shop', 'Bookings and sign-ups', 'Found on search']
  },
  {
    title: 'Content system',
    recipient: 'Notion + YouTube + Instagram',
    before: 'Posting when there’s time, nothing reused',
    accent: '#B45309',
    icon: 'migrate',
    skills: ['Content calendar', 'One video, many posts', 'Asset library', 'Monthly results']
  },
  {
    title: 'AI on your own documents',
    recipient: 'Claude + Google Drive',
    before: 'Answers buried in folders and old emails',
    accent: '#0E7490',
    icon: 'globe',
    skills: ['Private AI assistant', 'Your files, your voice', 'Access controls', 'Team training']
  },
  {
    title: 'Inbox and follow-ups',
    recipient: 'Gmail + HubSpot',
    before: 'Leads and replies tracked by memory',
    accent: '#0F8A62',
    icon: 'network',
    skills: ['Automatic logging', 'Follow-up reminders', 'Reply drafts', 'Weekly summary']
  },
  {
    title: 'Accounts and brand',
    recipient: 'Passkeys + handle watch',
    before: 'Reused passwords, unwatched handles',
    accent: '#D9466F',
    icon: 'signature',
    skills: ['Passkeys and two-factor', 'Impersonation watch', 'Recovery plan', 'Quantum-safe settings']
  },
  {
    title: 'Systems migration',
    recipient: 'Legacy tools to Google Workspace',
    before: 'Years of records stranded in old systems',
    accent: '#2563EB',
    icon: 'migrate',
    skills: ['Data inventory', 'Mapped and verified transfer', 'Parallel run', 'Clean cutover']
  },
]

export default function Hero() {
  return (
    <Provably
      hideNav
      copy={{
        eyebrow: 'Creative studio · Creator Match · Business systems',
        lines: ['Your brand and business,', 'switched'],
        lastWord: 'on.',
        subtext:
          'For brands and creators: brand, marketing and Creator Match, where brands meet the right creators. For entrepreneurs and small businesses: the AI, integrations and systems that help you get ahead.'
      }}
      links={{
        explore: CTA,
        howItWorks: { label: '', href: '#' }
      }}
      toggle={{
        label: 'Switch it on',
        hint: { pointer: 'Switch it on', touch: 'Tap to switch on' }
      }}
      stats={{
        value: 66,
        suffix: '%',
        word: 'Small businesses',
        states: { off: 'trying AI', on: 'using AI' },
        note: 'Only 14% have it built into how they work (Thryv; Goldman Sachs, 2026)'
      }}
      certificate={{
        kicker: 'Setup',
        type: 'Sample setup',
        sampleLabel: 'Sample setup',
        demoNote: 'An illustration, not client work',
        recipientLabel: 'Runs on',
        recipientNote: 'example',
        status: { on: 'Switched on', off: 'Not set up' },
        statusDetail: {
          on: 'Live, documented, secured and handed over to you.',
          off: 'Still manual, scattered or exposed.'
        },
        hover: 'Inspect setup',
        share: { idle: CTA.label, locked: 'Switch on to see the plan', href: CTA.href },
        skillsLabel: 'What we set up',
        beforeLabel: 'Before',
        tilt: { rest: 9, verified: 4, hover: 0 }
      }}
      credentials={CREDENTIALS}
      float={{ stats: { x: -560, y: 50 } }}
      statusBadge={{
        off: 'NOT YET ON',
        on: 'SWITCHED ON',
        tail: 'LINEAR ARC CREATIVE',
        stampTilt: -6,
        hint: 'Inspect seal',
        back: {
          title: 'Set up and secured',
          text: 'Every project is documented, handed over, secured and yours to keep.',
          action: 'Back'
        }
      }}
      trust={{
        label: 'We put these to work for you',
        items: [
          { name: 'Claude', detail: 'Anthropic' },
          { name: 'Gemini', detail: 'Google' },
          { name: 'ChatGPT', detail: 'OpenAI' },
          { name: 'ML-KEM', detail: 'NIST FIPS 203' }
        ]
      }}
    />
  )
}
