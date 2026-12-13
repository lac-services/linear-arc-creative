'use client'

import { useState } from 'react'
import { PauseIcon, PlayIcon } from 'lucide-react'
import { siClaude, siElevenlabs, siGooglegemini, siPerplexity, siSuno } from 'simple-icons'
import TeamLanyardRail from '@/components/ui/team-lanyard-rail'
import type { LanyardMember } from '@/components/ui/team-lanyard-rail'
import './crew.css'

/* ---------------------------------------------------------------------------------------------------------------
 * The creative side, right under the hero: the AI tools from the leading AI companies that we set up for brands,
 * creators and content teams, hung as badges on a lanyard rail. Products, not people: no one on these badges
 * works with Linear Arc, and the note under the rail says the names and logos belong to their owners.
 * ------------------------------------------------------------------------------------------------------------- */

// A logo on a white disc, as a picture the badge can crop to a circle
const logo = (path: string, hex: string) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -14 52 52"><rect x="-14" y="-14" width="52" height="52" fill="#fff"/><path fill="#${hex}" d="${path}"/></svg>`
  )

// For a product without a published logo file: its initials in its colour
const mono = (text: string, hex: string) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52"><rect width="52" height="52" fill="#fff"/><text x="26" y="27" text-anchor="middle" dominant-baseline="central" font-family="Arial,sans-serif" font-weight="700" font-size="17" fill="#${hex}">${text}</text></svg>`
  )

const CREW: LanyardMember[] = [
  {
    id: 'claude',
    name: 'Claude',
    role: 'Scripts, captions, briefs',
    team: 'Anthropic · Writing',
    tone: 1,
    image: logo(siClaude.path, siClaude.hex),
    bio: 'Drafts scripts, captions and campaign briefs in your voice, from your own notes and past posts.',
    tags: ['Writing', 'Brand voice'],
    links: [{ label: 'claude.ai', href: 'https://claude.ai' }]
  },
  {
    id: 'gemini',
    name: 'Gemini',
    role: 'Images, video, Workspace',
    team: 'Google · Multimodal',
    tone: 4,
    image: logo(siGooglegemini.path, siGooglegemini.hex),
    bio: 'Works inside Docs, Gmail and Drive, and turns a brief into images and short video drafts.',
    tags: ['Images', 'Video', 'Workspace'],
    links: [{ label: 'gemini.google.com', href: 'https://gemini.google.com' }]
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    role: 'Ideas and custom GPTs',
    team: 'OpenAI · Assistant',
    tone: 3,
    image: mono('GPT', '10A37F'),
    bio: 'Brainstorms hooks and angles, and runs custom GPTs for the jobs your team repeats every week.',
    tags: ['Ideas', 'Custom GPTs'],
    links: [{ label: 'chatgpt.com', href: 'https://chatgpt.com' }]
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    role: 'Research with sources',
    team: 'Perplexity · Search',
    tone: 4,
    image: logo(siPerplexity.path, siPerplexity.hex),
    bio: 'Finds trends, competitors and facts for your next campaign, with links you can check.',
    tags: ['Research', 'Trends'],
    links: [{ label: 'perplexity.ai', href: 'https://www.perplexity.ai' }]
  },
  {
    id: 'elevenlabs',
    name: 'ElevenLabs',
    role: 'Voiceovers and dubbing',
    team: 'ElevenLabs · Voice',
    tone: 2,
    image: logo(siElevenlabs.path, siElevenlabs.hex),
    bio: 'Turns a script into a natural voiceover and dubs your videos into other languages.',
    tags: ['Voice', 'Dubbing'],
    links: [{ label: 'elevenlabs.io', href: 'https://elevenlabs.io' }]
  },
  {
    id: 'suno',
    name: 'Suno',
    role: 'Music and jingles',
    team: 'Suno · Music',
    tone: 5,
    image: logo(siSuno.path, siSuno.hex),
    bio: 'Makes original music beds and jingles for reels, ads and podcasts from a short prompt.',
    tags: ['Music', 'Audio'],
    links: [{ label: 'suno.com', href: 'https://suno.com' }]
  },
  {
    id: 'linear-arc',
    name: 'Your agent',
    role: 'Built by Linear Arc',
    team: 'Linear Arc',
    tone: 1,
    image: mono('LA', '7C3AED'),
    bio: 'Set up on your own files, voice and brand rules, and connected to the tools on this rail.',
    tags: ['Your data', 'Your rules'],
    links: [{ label: 'Schedule a chat', href: '#contact' }]
  }
]

export default function CreativeCrew() {
  // Visitors can stop the badges flipping on their own (anything that moves by itself for over 5 seconds needs a pause)
  const [auto, setAuto] = useState(true)

  return (
    <div className='la-crew' id='creative'>
      <header className='la-crew-intro'>
        <p className='la-crew-eyebrow'>Forward-deployed engineers · Forward-deployed creatives</p>
        <h2>Your brand and business, switched on.</h2>
        <p>
          For businesses, we’re your forward-deployed engineers: we work inside your tools with your team to connect your systems, set
          up AI and secure what matters. For brands, we’re your forward-deployed creatives: brand, content and Creative Link, where
          brands meet the right creators.
        </p>
      </header>
      <TeamLanyardRail
        items={CREW}
        heading='Your creative crew, on call.'
        caption='The AI tools from the leading AI companies, set up for your brand. Brush along the rail, pull a badge down, tap to flip it.'
        autoplay={auto}
        labels={{ flip: 'Tap or press Enter to flip the badge', back: 'Tap again or press Esc to turn it back', show: 'Show' }}
        action={
          <div className='la-crew-foot'>
            <button type='button' className='la-crew-pause' aria-pressed={!auto} onClick={() => setAuto(a => !a)}>
              {auto ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />}
              {auto ? 'Pause the badges' : 'Play the badges'}
            </button>
            <a className='la-crew-cta' href='#contact'>
              <span aria-hidden='true' />
              Find creators with Creative Link
            </a>
            <small>Product names and logos belong to their owners and name the tools we work with, not endorsements.</small>
          </div>
        }
      />
    </div>
  )
}
