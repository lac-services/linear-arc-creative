'use client'

import Provably from '@/components/ui/provably'
import type { ProvablyCredential } from '@/components/ui/provably'
import { CTA } from './SiteNav'

// Sample setups, one per kind of help we give. Illustrations, not client work.
const CREDENTIALS: ProvablyCredential[] = [
  {
    title: 'AI on your own documents',
    recipient: 'Claude + Google Drive',
    before: 'Answers buried in folders and old emails',
    accent: '#6D28D9',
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
  {
    title: 'Encryption by default',
    recipient: 'Drive, mail and devices',
    before: 'Sensitive files readable by anyone holding them',
    accent: '#7C3AED',
    icon: 'lock',
    skills: ['Encryption at rest', 'Encrypted transport', 'Key custody plan', 'Post-quantum readiness']
  },
  {
    title: 'Security posture review',
    recipient: 'Accounts, devices and access',
    before: 'Unknown exposure, unreviewed permissions',
    accent: '#0E7490',
    icon: 'shield',
    skills: ['Threat model', 'Least-privilege access', 'Audit logging', 'Incident playbook']
  },
  {
    title: 'Data sovereignty',
    recipient: 'Your accounts, your keys',
    before: 'Your data held on terms you never read',
    accent: '#B45309',
    icon: 'key',
    skills: ['Ownership audit', 'Full data export', 'Retention policy', 'Vendor exit plan']
  }
]

export default function Hero() {
  return (
    <Provably
      hideNav
      copy={{
        eyebrow: 'Applied intelligence & advanced systems',
        lines: ['Your digital consciousness,', 'switched'],
        lastWord: 'on.',
        subtext:
          'We help individuals, creators and businesses navigate emerging technology, engineer intelligent digital systems, secure their digital assets and evolve with an AI-first world.¹'
      }}
      links={{
        explore: CTA,
        howItWorks: { label: '', href: '#' }
      }}
      toggle={{
        label: 'Switch your AI on',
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
          text: 'Every setup is documented, handed over and secured to current and post-quantum standards.',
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
