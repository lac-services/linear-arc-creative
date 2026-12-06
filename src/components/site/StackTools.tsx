'use client'

import CardStack from './CardStack'
import type { StackItem } from './CardStack'
import Integrations from './Integrations'
import { siClaude, siGooglegemini } from 'simple-icons'

/* ---------------------------------------------------------------------------------------------------------------
 * The rest of section 3: the AI models on call, and the tools we connect, under the stack core
 * ------------------------------------------------------------------------------------------------------------- */

const Glyph = ({ d }: { d: string }) => (
  <svg viewBox='0 0 24 24' width='1em' height='1em' fill='currentColor' aria-hidden>
    <path d={d} />
  </svg>
)

const MODELS: StackItem[] = [
  { id: 'claude', kicker: 'AI model', title: 'Claude', sub: 'by', subStrong: 'Anthropic', chips: ['Writing and analysis', 'Agents and code'], status: 'On call', accent: '#C15F3C', icon: <Glyph d={siClaude.path} /> },
  { id: 'gemini', kicker: 'AI model', title: 'Gemini', sub: 'by', subStrong: 'Google', chips: ['Google Workspace', 'Images and video'], status: 'On call', accent: '#3B6FE0', icon: <Glyph d={siGooglegemini.path} /> },
  { id: 'chatgpt', kicker: 'AI model', title: 'ChatGPT', sub: 'by', subStrong: 'OpenAI', chips: ['Everyday assistant', 'Custom GPTs'], status: 'On call', accent: '#0F8A62', icon: <b style={{ fontSize: '0.62em', fontWeight: 800 }}>AI</b> },
  { id: 'agent', kicker: 'Your agent', title: 'Built for you', sub: 'by', subStrong: 'Linear Arc', chips: ['Your data', 'Your rules'], status: 'Yours', accent: '#6D28D9', icon: <b style={{ fontSize: '0.62em', fontWeight: 800 }}>LA</b> }
]

export default function StackTools() {
  return (
    <section className='la la-band la-tools-band' aria-labelledby='la-tools-title'>
      <div className='la-wrap'>
        <div className='la-models'>
          <div className='la-glass'>
            <h3 id='la-tools-title'>Every major AI model, on call for you.</h3>
            <p>You don’t have to pick a side or keep up with every release. We match the right model to each job and connect it to your own tools.</p>
          </div>
          <CardStack items={MODELS} label='AI models we put to work' question='“Turn last month’s invoices into a cash-flow summary I can read in two minutes.”' />
        </div>
        <Integrations compact />
      </div>
    </section>
  )
}
