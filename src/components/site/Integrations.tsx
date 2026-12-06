'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useReduce, useSeen } from './fx'
import {
  siAirtable,
  siAsana,
  siCalendly,
  siClaude,
  siCloudflare,
  siDocker,
  siDropbox,
  siFigma,
  siFirebase,
  siGithub,
  siGmail,
  siGoogle,
  siGooglecloud,
  siGooglegemini,
  siGooglesheets,
  siHubspot,
  siInstagram,
  siMailchimp,
  siMeta,
  siNotion,
  siPaypal,
  siPostgresql,
  siQuickbooks,
  siShopify,
  siSquare,
  siSquarespace,
  siStripe,
  siSupabase,
  siTiktok,
  siVercel,
  siWhatsapp,
  siWordpress,
  siX,
  siYoutube,
  siZapier,
  siZoom,
  siAuth0,
  siBehance,
  siBigcommerce,
  siCashapp,
  siClickup,
  siDiscord,
  siDoordash,
  siDribbble,
  siEtsy,
  siFramer,
  siGoogleads,
  siGoogleanalytics,
  siGooglecalendar,
  siGoogledrive,
  siGooglemaps,
  siGooglemeet,
  siGumroad,
  siHotjar,
  siIntercom,
  siJira,
  siLoom,
  siMake,
  siMedium,
  siMiro,
  siN8n,
  siOkta,
  siPatreon,
  siPerplexity,
  siPinterest,
  siReddit,
  siSemrush,
  siSnapchat,
  siSpotify,
  siSubstack,
  siTelegram,
  siThreads,
  siTrello,
  siTwitch,
  siTypeform,
  siUber,
  siVenmo,
  siWebflow,
  siWix,
  siWoocommerce,
  siXero,
  siYelp,
  siZendesk
} from 'simple-icons'
import type { SimpleIcon } from 'simple-icons'

type Tool = { name: string; icon?: SimpleIcon; mono?: string; group: Group }
type Group = 'AI' | 'Cloud and code' | 'Workspace and CRM' | 'Payments and commerce' | 'Social and creator'

// Logos come from Simple Icons. Brands that don't publish an icon there get a clean lettered tile instead.
const TOOLS: Tool[] = [
  { name: 'Claude', icon: siClaude, group: 'AI' },
  { name: 'OpenAI', mono: 'OA', group: 'AI' },
  { name: 'Gemini', icon: siGooglegemini, group: 'AI' },
  { name: 'Zapier', icon: siZapier, group: 'AI' },

  { name: 'Google Cloud', icon: siGooglecloud, group: 'Cloud and code' },
  { name: 'AWS', mono: 'aws', group: 'Cloud and code' },
  { name: 'Azure', mono: 'Az', group: 'Cloud and code' },
  { name: 'Firebase', icon: siFirebase, group: 'Cloud and code' },
  { name: 'Cloudflare', icon: siCloudflare, group: 'Cloud and code' },
  { name: 'Vercel', icon: siVercel, group: 'Cloud and code' },
  { name: 'GitHub', icon: siGithub, group: 'Cloud and code' },
  { name: 'Docker', icon: siDocker, group: 'Cloud and code' },
  { name: 'Supabase', icon: siSupabase, group: 'Cloud and code' },
  { name: 'PostgreSQL', icon: siPostgresql, group: 'Cloud and code' },

  { name: 'Google Workspace', icon: siGoogle, group: 'Workspace and CRM' },
  { name: 'Gmail', icon: siGmail, group: 'Workspace and CRM' },
  { name: 'Google Sheets', icon: siGooglesheets, group: 'Workspace and CRM' },
  { name: 'Microsoft 365', mono: '365', group: 'Workspace and CRM' },
  { name: 'Slack', mono: 'S', group: 'Workspace and CRM' },
  { name: 'Notion', icon: siNotion, group: 'Workspace and CRM' },
  { name: 'Airtable', icon: siAirtable, group: 'Workspace and CRM' },
  { name: 'Asana', icon: siAsana, group: 'Workspace and CRM' },
  { name: 'HubSpot', icon: siHubspot, group: 'Workspace and CRM' },
  { name: 'Salesforce', mono: 'SF', group: 'Workspace and CRM' },
  { name: 'Mailchimp', icon: siMailchimp, group: 'Workspace and CRM' },
  { name: 'Calendly', icon: siCalendly, group: 'Workspace and CRM' },
  { name: 'Zoom', icon: siZoom, group: 'Workspace and CRM' },
  { name: 'Dropbox', icon: siDropbox, group: 'Workspace and CRM' },

  { name: 'Stripe', icon: siStripe, group: 'Payments and commerce' },
  { name: 'Shopify', icon: siShopify, group: 'Payments and commerce' },
  { name: 'QuickBooks', icon: siQuickbooks, group: 'Payments and commerce' },
  { name: 'PayPal', icon: siPaypal, group: 'Payments and commerce' },
  { name: 'Square', icon: siSquare, group: 'Payments and commerce' },
  { name: 'Squarespace', icon: siSquarespace, group: 'Payments and commerce' },
  { name: 'WordPress', icon: siWordpress, group: 'Payments and commerce' },

  { name: 'YouTube', icon: siYoutube, group: 'Social and creator' },
  { name: 'Instagram', icon: siInstagram, group: 'Social and creator' },
  { name: 'TikTok', icon: siTiktok, group: 'Social and creator' },
  { name: 'Meta', icon: siMeta, group: 'Social and creator' },
  { name: 'X', icon: siX, group: 'Social and creator' },
  { name: 'WhatsApp', icon: siWhatsapp, group: 'Social and creator' },
  { name: 'Twilio', mono: 'Tw', group: 'Social and creator' },
  { name: 'Figma', icon: siFigma, group: 'Social and creator' },
  { name: 'Perplexity', icon: siPerplexity, group: 'AI' },
  { name: 'Make', icon: siMake, group: 'AI' },
  { name: 'n8n', icon: siN8n, group: 'AI' },
  { name: 'Okta', icon: siOkta, group: 'Cloud and code' },
  { name: 'Auth0', icon: siAuth0, group: 'Cloud and code' },
  { name: 'Google Drive', icon: siGoogledrive, group: 'Workspace and CRM' },
  { name: 'Google Calendar', icon: siGooglecalendar, group: 'Workspace and CRM' },
  { name: 'Google Meet', icon: siGooglemeet, group: 'Workspace and CRM' },
  { name: 'Trello', icon: siTrello, group: 'Workspace and CRM' },
  { name: 'ClickUp', icon: siClickup, group: 'Workspace and CRM' },
  { name: 'Jira', icon: siJira, group: 'Workspace and CRM' },
  { name: 'Miro', icon: siMiro, group: 'Workspace and CRM' },
  { name: 'Loom', icon: siLoom, group: 'Workspace and CRM' },
  { name: 'Intercom', icon: siIntercom, group: 'Workspace and CRM' },
  { name: 'Zendesk', icon: siZendesk, group: 'Workspace and CRM' },
  { name: 'Typeform', icon: siTypeform, group: 'Workspace and CRM' },
  { name: 'Xero', icon: siXero, group: 'Payments and commerce' },
  { name: 'Google Analytics', icon: siGoogleanalytics, group: 'Workspace and CRM' },
  { name: 'Google Ads', icon: siGoogleads, group: 'Social and creator' },
  { name: 'Semrush', icon: siSemrush, group: 'Social and creator' },
  { name: 'Hotjar', icon: siHotjar, group: 'Workspace and CRM' },
  { name: 'Webflow', icon: siWebflow, group: 'Payments and commerce' },
  { name: 'Wix', icon: siWix, group: 'Payments and commerce' },
  { name: 'Framer', icon: siFramer, group: 'Payments and commerce' },
  { name: 'WooCommerce', icon: siWoocommerce, group: 'Payments and commerce' },
  { name: 'BigCommerce', icon: siBigcommerce, group: 'Payments and commerce' },
  { name: 'Etsy', icon: siEtsy, group: 'Payments and commerce' },
  { name: 'Gumroad', icon: siGumroad, group: 'Payments and commerce' },
  { name: 'Venmo', icon: siVenmo, group: 'Payments and commerce' },
  { name: 'Cash App', icon: siCashapp, group: 'Payments and commerce' },
  { name: 'Google Maps', icon: siGooglemaps, group: 'Payments and commerce' },
  { name: 'Yelp', icon: siYelp, group: 'Payments and commerce' },
  { name: 'Uber', icon: siUber, group: 'Payments and commerce' },
  { name: 'DoorDash', icon: siDoordash, group: 'Payments and commerce' },
  { name: 'Patreon', icon: siPatreon, group: 'Social and creator' },
  { name: 'Substack', icon: siSubstack, group: 'Social and creator' },
  { name: 'Medium', icon: siMedium, group: 'Social and creator' },
  { name: 'Pinterest', icon: siPinterest, group: 'Social and creator' },
  { name: 'Snapchat', icon: siSnapchat, group: 'Social and creator' },
  { name: 'Threads', icon: siThreads, group: 'Social and creator' },
  { name: 'Twitch', icon: siTwitch, group: 'Social and creator' },
  { name: 'Spotify', icon: siSpotify, group: 'Social and creator' },
  { name: 'Discord', icon: siDiscord, group: 'Social and creator' },
  { name: 'Telegram', icon: siTelegram, group: 'Social and creator' },
  { name: 'Reddit', icon: siReddit, group: 'Social and creator' },
  { name: 'Behance', icon: siBehance, group: 'Social and creator' },
  { name: 'Dribbble', icon: siDribbble, group: 'Social and creator' }
]

const GROUPS: ('All' | Group)[] = ['All', 'AI', 'Cloud and code', 'Workspace and CRM', 'Payments and commerce', 'Social and creator']

// Very dark brand colours would vanish on the dark hover tile, so they fall back to white there
const isDark = (hex: string) => {
  const n = parseInt(hex, 16)

  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 60
}

// Plain examples of what a connection does; any other pair gets a general sentence
const EXAMPLES: Record<string, string> = {
  'QuickBooks|Stripe': 'Paid invoices land in your books on their own.',
  'Mailchimp|Shopify': 'New customers join your email list with their first order.',
  'Claude|Notion': 'Answers drawn from your own docs, written in your voice.',
  'Gmail|HubSpot': 'Every email logged against the right contact.',
  'Calendly|Zoom': 'Each booking creates the meeting link and the reminder.',
  'Google Sheets|Slack': 'The numbers you watch, posted to your team every morning.',
  'Gemini|Google Workspace': 'Drafts and summaries inside the documents you already use.',
  'Instagram|Shopify': 'Tagged products sell straight from your posts.',
  'WordPress|YouTube': 'Each new video posts to your site with a written summary.',
  'Airtable|Zapier': 'Form entries become records and trigger the next step.',
  'GitHub|Vercel': 'Every approved change goes live on its own.'
}

const exampleFor = (a: string, b: string) =>
  EXAMPLES[[a, b].sort().join('|')] ?? `${a} and ${b}: we connect them so the data you choose flows between them, with no copy-paste.`

// In the collage every tool shows as a small tile; these few get a large tile and these a wide one
const BIG = ['Claude', 'Gemini', 'OpenAI', 'Google Workspace', 'Stripe', 'Shopify', 'QuickBooks', 'Instagram']
const WIDE = ['Gmail', 'Notion', 'HubSpot', 'Zoom', 'YouTube', 'Mailchimp', 'Calendly', 'Slack', 'Google Drive', 'Webflow', 'TikTok', 'Zapier']
const size = (n: string) => (BIG.includes(n) ? 'big' : WIDE.includes(n) ? 'wide' : 'small')

export { TOOLS }
export type { Tool }

export default function Integrations({ compact = false }: { compact?: boolean }) {
  const [group, setGroup] = useState<'All' | Group>('All')
  const [sel, setSel] = useState<string[]>([])
  const [line, setLine] = useState<{ d: string; mx: number; my: number } | null>(null)
  const gridRef = useRef<HTMLUListElement>(null)
  const seen = useSeen(gridRef, 0.3)
  const reduce = useReduce()
  const touched = useRef(false)

  const shown = compact ? TOOLS : group === 'All' ? TOOLS : TOOLS.filter(t => t.group === group)

  // Shows the idea once on its own: Stripe wired to QuickBooks
  useEffect(() => {
    if (!seen || touched.current) return

    const t = window.setTimeout(() => !touched.current && setSel(['Stripe', 'QuickBooks']), reduce ? 0 : 900)

    return () => window.clearTimeout(t)
  }, [seen, reduce])

  // Draws the wire between the two picked tiles, bowed upward, and keeps it right when the grid reflows
  useLayoutEffect(() => {
    const grid = gridRef.current

    const measure = () => {
      if (!grid || sel.length < 2) return setLine(null)

      const box = grid.getBoundingClientRect()
      const pts = sel.map(n => grid.querySelector<HTMLElement>(`[data-tool="${CSS.escape(n)}"]`)?.getBoundingClientRect())

      if (!pts[0] || !pts[1]) return setLine(null)

      const [ax, ay] = [pts[0].left + pts[0].width / 2 - box.left, pts[0].top + pts[0].height / 2 - box.top]
      const [bx, by] = [pts[1].left + pts[1].width / 2 - box.left, pts[1].top + pts[1].height / 2 - box.top]
      const mx = (ax + bx) / 2
      const my = Math.min(ay, by) - 40 - Math.abs(ax - bx) * 0.08

      setLine({ d: `M${ax} ${ay} Q${mx} ${my} ${bx} ${by}`, mx, my: (ay + by) / 4 + my / 2 })
    }

    measure()

    const ro = new ResizeObserver(measure)

    if (grid) ro.observe(grid)

    return () => ro.disconnect()
  }, [sel, group])

  const pick = (name: string) => {
    touched.current = true
    setSel(prev => (prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name].slice(-2)))
  }

  const tabs = (
    <div className='la-tabs' role='tablist' aria-label='Filter integrations'>
      {GROUPS.map(g => {
        const count = g === 'All' ? TOOLS.length : TOOLS.filter(t => t.group === g).length

        return (
          <button
            key={g}
            type='button'
            role='tab'
            aria-selected={g === group}
            className={g === group ? 'on' : ''}
            onClick={() => {
              touched.current = true
              setSel([])
              setGroup(g)
            }}
          >
            {g} <span>{count}</span>
          </button>
        )
      })}
    </div>
  )

  const body = (
    <>
        {!compact && <div className='la-connect' aria-live='polite'>
          {sel.length === 2 ? (
            <>
              <b>{sel[0]} + {sel[1]}</b> {exampleFor(sel[0], sel[1])}
            </>
          ) : sel.length === 1 ? (
            <>
              <b>{sel[0]}</b> picked. Now pick a second tool.
            </>
          ) : (
            'Pick any two tools to see what connecting them does.'
          )}
        </div>}

        <div className='la-logos-wrap'>
          <ul className={`${compact ? 'la-collage' : 'la-logos'} ${sel.length === 2 ? 'linked' : ''}`} ref={gridRef}>
            {shown.map(t => (
              <li
                key={t.name}
                className={`la-logo ${compact ? size(t.name) : ''} ${sel.includes(t.name) ? 'sel' : ''}`}
                style={t.icon ? ({ '--brand': `#${t.icon.hex}`, '--brand-dark': isDark(t.icon.hex) ? '#ffffff' : `#${t.icon.hex}` } as React.CSSProperties) : undefined}
              >
                <button type='button' data-tool={t.name} aria-pressed={sel.includes(t.name)} aria-label={t.name} title={t.name} onClick={() => pick(t.name)}>
                  {t.icon ? (
                    <svg viewBox='0 0 24 24' aria-hidden>
                      <path d={t.icon.path} />
                    </svg>
                  ) : (
                    <span className='la-mono' aria-hidden>{t.mono}</span>
                  )}
                  <span className='la-logo-name'>{t.name}</span>
                </button>
              </li>
            ))}
            <li className='la-logo la-logo-custom wide'>
              <span className='la-mono' aria-hidden>{'{ }'}</span>
              <span className='la-logo-name'>{compact ? 'Custom API' : 'Your custom API'}</span>
            </li>
          </ul>
          {line && (
            <svg className='la-wire' aria-hidden>
              <motion.path
                key={line.d}
                d={line.d}
                className='la-wire-path'
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              />
              {!reduce && (
                <circle r='4.5' className='la-wire-dot'>
                  <animateMotion key={line.d} dur='1.6s' repeatCount='indefinite' path={line.d} begin='0.7s' />
                </circle>
              )}
              <g transform={`translate(${line.mx} ${line.my})`}>
                <circle r='17' className='la-wire-hub' />
                <g transform='translate(-10 -9) scale(0.026)'>
                  <path d='M265 705A300 300 0 0 1 741 456' fill='none' stroke='#fff' strokeWidth='70' strokeLinecap='round' />
                  <line x1='512' y1='718' x2='862' y2='298' stroke='#fff' strokeWidth='56' strokeLinecap='round' />
                  <circle cx='600' cy='230' r='52' fill='#fff' />
                </g>
              </g>
            </svg>
          )}
        </div>
        <p className='la-note-small'>Product names and logos belong to their owners and are shown to name the tools we work with, not as endorsements.</p>
    </>
  )

  if (compact) return <div className='la-tools'>{body}</div>

  return (
    <section className='la la-band' id='integrations'>
      <div className='la-wrap'>
        <h2>Every tool you use, switched on and talking to each other.</h2>
        <p className='la-lede'>Pick any two tools to see them connected.</p>
        {tabs}
        {body}
      </div>
    </section>
  )
}
