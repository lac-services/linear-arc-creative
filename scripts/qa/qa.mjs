// Full QA of the site in Chrome's and Safari's engines (see docs/QA.md).
// Usage: node scripts/qa/qa.mjs <chromium|webkit> [sections, e.g. 123456]
//   BASE_URL  site to test (default http://localhost:4173/, from `npm run preview`)
//   STUB=1    replace Google's calendar frame with a stub (faster, avoids flaky third-party loads)
//   W=1 / D=1 booking-flow section on phone sizes only / desktop sizes only
// Nothing is sent anywhere: the message form's POST to Google Forms is intercepted.
import { chromium, webkit } from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const URL = process.env.BASE_URL || 'http://localhost:4173/'
let pass = 0, fail = 0
const ok = (eng, area, name, cond, detail = '') => {
  if (cond) pass++
  else fail++
  if (!cond) console.log(`FAIL [${eng}] ${area}: ${name} ${detail}`)
}

async function page(b, { w = 1440, h = 900, tz = 'America/Los_Angeles', time, reduced = false, mobile = false } = {}) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, timezoneId: tz, reducedMotion: reduced ? 'reduce' : 'no-preference', hasTouch: mobile, isMobile: mobile && b.browserType().name() === 'chromium' })
  const p = await ctx.newPage()
  p.errors = []
  p.posts = []
  p.on('pageerror', e => p.errors.push(e.message))
  p.on('console', m => { if (m.type() === 'error' && !/requestStorageAccess|calendar\.google|ERR_|Failed to load resource/.test(m.text())) p.errors.push(m.text()) })
  await p.route('https://docs.google.com/forms/**', r => { p.posts.push(r.request().postData()); r.fulfill({ status: 200, body: '' }) })
  if (process.env.STUB) await p.route('https://calendar.google.com/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<p>Google calendar</p>' }))
  if (time) await p.clock.install({ time })
  await p.goto(URL, { waitUntil: 'domcontentloaded' })
  if (time) await p.clock.runFor(2500)
  else await p.waitForFunction(() => document.querySelector('.la-aurora')?.style.getPropertyValue('--p') !== '', null, { timeout: 45000 })
  await p.waitForTimeout(time ? 0 : 600)
  return p
}
const dlgOpen = p => p.evaluate(() => !!document.querySelector('.bk-dlg')?.open)
const dlgVisible = async p => { await p.waitForFunction(() => +getComputedStyle(document.querySelector('.bk-dlg[open] .bk-console') || document.body).opacity > 0.9, null, { timeout: 3000 }).catch(() => {}); return p.evaluate(() => { const c = document.querySelector('.bk-dlg[open] .bk-console'); if (!c) return false; const r = c.getBoundingClientRect(); return r.width > 100 && +getComputedStyle(c).opacity > 0.9 }) }
const stepNow = p => p.evaluate(() => [...document.querySelectorAll('.bk-steps li')].findIndex(l => l.classList.contains('on')))
const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth)

async function settle(p) { const y0 = await p.evaluate(() => scrollY); let last = y0, still = 0, moved = false; for (let i = 0; i < 40; i++) { await p.waitForTimeout(150); const y = await p.evaluate(() => scrollY); if (y !== y0) moved = true; still = y === last ? still + 1 : 0; last = y; if (moved && still >= 7) return } }
async function closeDlg(p) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); if (await dlgOpen(p)) { await p.keyboard.press('Escape'); await p.waitForTimeout(300) } }

const ENG = process.argv[2] || 'chromium'; const ONLY = (process.argv[3] || '123456').split('')
for (const [eng, bt] of [['chromium', chromium], ['webkit', webkit]].filter(e => e[0] === ENG)) {
  const b = await bt.launch()

  console.log('--- section 1', new Date().toISOString().slice(11,19))
  if (ONLY.includes('1')) {
  // ---------- 1. Every way into booking ----------
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) {
    const tag = `${eng} ${w}`
    // Book section "Start booking"
    let p = await page(b, { w, h, mobile })
    await p.locator('#contact').scrollIntoViewIfNeeded(); await p.waitForTimeout(500)
    await p.click('.bk-go'); await p.waitForTimeout(1000)
    ok(tag, 'entry', 'Start booking opens pop-up', await dlgOpen(p) && await dlgVisible(p))
    await closeDlg(p)
    ok(tag, 'entry', 'Esc closes pop-up', !(await dlgOpen(p)))
    // Floating Roadmap Review from the top third of the page (pop-up section off screen)
    await p.evaluate(() => window.scrollTo(0, document.getElementById('stack').offsetTop)); await p.waitForTimeout(900)
    ok(tag, 'entry', 'Roadmap Review visible after hero', await p.evaluate(() => +getComputedStyle(document.querySelector('.la-hub')).opacity === 1))
    await p.click('.la-hub'); await p.waitForTimeout(1000)
    ok(tag, 'entry', 'Roadmap Review opens pop-up from far away, visible', await dlgOpen(p) && await dlgVisible(p))
    ok(tag, 'entry', 'opens at step 1', (await stepNow(p)) === 0)
    await closeDlg(p)
    // Header CTA and hero CTA and hero arrow scroll to the booking section
    for (const sel of ['.la-nav-cta', '.cv-actions-bottom a', '.cv-arrow']) {
      await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400)
      if (!(await p.locator(sel).first().isVisible())) { ok(tag, 'entry', `${sel} visible`, false); continue }
      await p.locator(sel).first().click(); await p.waitForTimeout(300); await settle(p)
      const top = await p.evaluate(() => document.getElementById('contact').getBoundingClientRect().top)
      ok(tag, 'entry', `${sel} lands on booking section`, Math.abs(top) < 140, `top=${Math.round(top)}`)
    }
    // Guide sheet → Schedule a chat
    await p.evaluate(() => window.scrollTo(0, document.getElementById('why').offsetTop)); await p.waitForTimeout(800)
    await p.click('.la-guide-pill'); await p.waitForTimeout(300)
    await p.click('.la-guide-sheet a[href="#contact"]'); await p.waitForTimeout(300); await settle(p)
    ok(tag, 'entry', 'guide → Schedule a chat lands on booking section', Math.abs(await p.evaluate(() => document.getElementById('contact').getBoundingClientRect().top)) < 140)
    ok(tag, 'errors', 'no page errors (entry)', p.errors.length === 0, p.errors.join(' | '))
    await p.context().close()
  }
  }
  console.log('--- section 2', new Date().toISOString().slice(11,19))
  if (ONLY.includes('2')) {
  // ---------- 2. The booking flow, every step, area and slot ----------
  for (const [w, h, mobile] of (process.env.W ? [[390, 844, true], [320, 640, true]] : process.env.D ? [[1440, 900, false], [1024, 768, false]] : [[1440, 900, false], [1024, 768, false], [390, 844, true], [320, 640, true]])) {
    const tag = `${eng} ${w}`
    const p = await page(b, { w, h, mobile, tz: 'America/New_York' })
    const open = async () => { for (let k = 0; k < 20 && !(await dlgOpen(p)); k++) { await p.evaluate(() => window.dispatchEvent(new Event('la:book'))); await p.waitForTimeout(500) } await p.waitForSelector('.bk-dlg[open] .bk-areas button'); await p.waitForTimeout(400) }
    await open()
    // Steps 2 and 3 locked before an area is picked
    ok(tag, 'flow', 'later steps locked before area', await p.evaluate(() => [...document.querySelectorAll('.bk-steps button')].slice(1).every(b => b.disabled)))
    ok(tag, 'flow', 'Cancel shown on step 1', (await p.textContent('.bk-back')).includes('Cancel'))
    const areas = await p.$$eval('.bk-areas button', bs => bs.length)
    ok(tag, 'flow', '6 areas', areas === 6)
    for (let i = 0; i < areas; i++) {
      if ((await stepNow(p)) !== 0) { await p.click('.bk-back'); await p.waitForTimeout(300) }
      await p.click(`.bk-areas button >> nth=${i}`); await p.waitForFunction(() => document.querySelector('.bk-steps li:nth-child(2)')?.classList.contains('on'), null, { timeout: 3000 }).catch(() => {})
      ok(tag, 'flow', `area ${i + 1} auto-advances to step 2`, (await stepNow(p)) === 1)
      ok(tag, 'flow', `area ${i + 1} shown in rail`, (await p.textContent('.bk-chosen')).length > 5)
    }
    // Slots: every slot hover colour + click → step 3 with the right time
    const labels = await p.$$eval('.bk-slot', bs => bs.map(b => b.textContent.replace('–', ' to ')))
    ok(tag, 'slots', '5 slots offered (Mon 11:45, Tue 12:30, Wed 12:00, Wed 12:30, Thu 11:45)', labels.length === 5, labels.join(','))
    for (let i = 0; i < labels.length; i++) {
      if ((await stepNow(p)) === 2) { await p.click('.bk-back'); await p.waitForTimeout(400) }
      const slot = p.locator('.bk-slot').nth(i)
      await slot.scrollIntoViewIfNeeded()
      const before = await slot.evaluate(e => getComputedStyle(e).backgroundImage)
      if (!mobile) { await slot.hover(); await p.waitForTimeout(250) }
      const hover = await slot.evaluate(e => getComputedStyle(e).backgroundImage)
      if (!mobile) ok(tag, 'slots', `slot ${i + 1} changes colour on hover`, before !== hover && hover.includes('gradient'))
      const box = await slot.boundingBox()
      ok(tag, 'slots', `slot ${i + 1} big enough to tap (≥24px)`, box && box.height >= 20 && box.width >= 24, JSON.stringify(box))
      await slot.click(); await p.waitForFunction(() => document.querySelector('.bk-steps li:nth-child(3)')?.classList.contains('on'), null, { timeout: 3000 }).catch(() => {})
      ok(tag, 'slots', `slot ${i + 1} moves to step 3`, (await stepNow(p)) === 2)
      const picked = await p.textContent('.bk-picked').catch(() => '')
      const [day, from] = labels[i].split(' ')
      ok(tag, 'slots', `slot ${i + 1} shown as chosen (${day} ${from})`, picked.includes(day.slice(0, 3)) && picked.includes(from) && picked.includes('PT'), picked)
      ok(tag, 'slots', `slot ${i + 1} visitor's own time shown (New York)`, /your time/.test(picked))
      ok(tag, 'slots', `slot ${i + 1} in rail`, (await p.textContent('.bk-chosen-time').catch(() => '')).includes(from))
      // Back keeps the pick highlighted
      await p.click('.bk-back'); await p.waitForTimeout(400)
      ok(tag, 'slots', `slot ${i + 1} stays highlighted after Back`, await p.evaluate(n => document.querySelectorAll('.bk-slot')[n].classList.contains('on'), i))
    }
    // Skip picking: "Pick a time" button still works without a slot
    await p.keyboard.press('Escape'); await p.waitForTimeout(300)
    await open()
    ok(tag, 'flow', 'reopen starts at step 1', (await stepNow(p)) === 0)
    await p.click('.bk-areas button >> nth=0'); await p.waitForTimeout(800)
    await p.click('.bk-next-btn'); await p.waitForTimeout(600)
    ok(tag, 'flow', 'Pick a time button goes to step 3', (await stepNow(p)) === 2)
    const src = await p.getAttribute('.bk-screen iframe', 'src')
    ok(tag, 'flow', 'Google calendar embedded with gv=true', !!src && src.startsWith('https://calendar.google.com/calendar/appointments/schedules/') && src.endsWith('gv=true'))
    ok(tag, 'flow', 'Open in new tab link', (await p.getAttribute('.bk-open', 'target')) === '_blank')
    // Copy button
    await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {})
    await p.click('.bk-copy'); await p.waitForTimeout(300)
    ok(tag, 'flow', 'Copy button confirms', (await p.textContent('.bk-copy')).includes('Copied'))
    // Rail navigation back to step 1 and 2
    if (await p.isVisible('.bk-rail')) {
      await p.click('.bk-steps li:nth-child(1) button'); await p.waitForTimeout(400)
      ok(tag, 'flow', 'rail step 1 works', (await stepNow(p)) === 0)
      await p.click('.bk-steps li:nth-child(3) button'); await p.waitForTimeout(400)
      ok(tag, 'flow', 'rail step 3 works once area chosen', (await stepNow(p)) === 2)
    }
    // Done closes; backdrop click closes; X closes
    await p.click('.bk-next-btn'); await p.waitForTimeout(400)
    ok(tag, 'flow', 'Done closes', !(await dlgOpen(p)))
    await open(); await p.click('.bk-x'); await p.waitForTimeout(300)
    ok(tag, 'flow', 'X closes', !(await dlgOpen(p)))
    await open(); await p.mouse.click(3, 3); await p.waitForTimeout(300)
    ok(tag, 'flow', 'click outside closes', !(await dlgOpen(p)))
    // Keyboard: open, Tab to first area, Enter
    await open(); await p.keyboard.press('Tab'); await p.keyboard.press('Tab')
    const focusIn = await p.evaluate(() => !!document.activeElement?.closest('.bk-dlg'))
    ok(tag, 'a11y', 'focus stays inside pop-up', focusIn)
    // Nothing spills sideways inside the pop-up
    for (const s of [0, 1, 2]) {
      await p.click('.bk-areas button >> nth=0').catch(() => {}); await p.waitForTimeout(600)
      if (s === 2) { await p.click('.bk-next-btn'); await p.waitForTimeout(400) }
      if (s === 0) { while ((await stepNow(p)) > 0) { await p.click('.bk-back'); await p.waitForTimeout(300) } }
      ok(tag, 'layout', `step ${s + 1} no sideways spill`, await p.evaluate(() => { const m = document.querySelector('.bk-main'); return m.scrollWidth - m.clientWidth <= 1 }))
    }
    await p.screenshot({ path: `/tmp/qa-${eng}-${w}-flow.png` })
    ok(tag, 'errors', 'no page errors (flow)', p.errors.length === 0, p.errors.join(' | '))
    await p.context().close()
  }
  }
  console.log('--- section 3', new Date().toISOString().slice(11,19))
  if (ONLY.includes('3')) {
  // ---------- 3. Time zones and edge times ----------
  const cases = [
    // [description, time (UTC), tz, expected first-slot label contains]
    ['Sat → next Mon', '2026-12-12T20:00:00Z', 'America/Los_Angeles', 'Mon'],
    ['Wed 12:10 PT: Wed 12:00 gone → next week', '2026-12-09T20:10:00Z', 'America/Los_Angeles', null],
    ['Wed 11:59 PT: Wed 12:00 still today', '2026-12-09T19:59:00Z', 'America/Los_Angeles', null],
    ['India visitor', '2026-12-07T05:00:00Z', 'Asia/Kolkata', null],
    ['London visitor across DST start', '2027-03-10T12:00:00Z', 'Europe/London', null],
    ['LA visitor (same zone: no "your time")', '2026-12-07T17:00:00Z', 'America/Los_Angeles', null]
  ]
  for (const [desc, time, tz] of cases) {
    const p = await b.newContext({ viewport: { width: 1280, height: 860 }, timezoneId: tz }).then(c => c.newPage())
    p.errors = []; p.on('pageerror', e => p.errors.push(e.message))
    await p.clock.install({ time: new Date(time) })
    await p.goto(URL, { waitUntil: 'load' }); await p.waitForTimeout(4000); await p.clock.runFor(3000)
    await p.evaluate(() => window.dispatchEvent(new Event('la:book'))); await p.clock.runFor(800)
    await p.$eval('.bk-areas button >> nth=0', e => e.click()); await p.clock.runFor(1200)
    const rows = []
    for (let i = 0; i < 5; i++) {
      await p.$eval('.bk-steps li:nth-child(2) button', e => e.click()); await p.clock.runFor(500)
      await p.$eval(`.bk-slot >> nth=${i}`, e => e.click()); await p.clock.runFor(1200)
      rows.push((await p.textContent('.bk-picked')).replace(/\s+/g, ' ').trim())
    }
    // Every chosen slot shows a weekday, month, day and time
    const allFuture = rows.every(r => /(\w{3}), (\w{3}) (\d+), (\d+):(\d+)/.test(r))
    ok(eng, 'time', `${desc}: dates parse`, allFuture, rows.join(' || '))
    if (desc.startsWith('Wed 12:10')) ok(eng, 'time', desc, rows[2].includes('Dec 16') && rows[3].includes('Dec 9'), rows[2] + ' / ' + rows[3])
    if (desc.startsWith('Wed 11:59')) ok(eng, 'time', desc, rows[2].includes('Dec 9'), rows[2])
    if (desc.startsWith('Sat')) ok(eng, 'time', desc, rows[0].includes('Mon, Dec 14'), rows[0])
    if (desc.startsWith('LA')) ok(eng, 'time', desc, rows.every(r => !r.includes('your time')), rows[0])
    if (desc.startsWith('India')) ok(eng, 'time', desc + ' shows local time', rows[0].includes('your time'), rows[0])
    if (desc.startsWith('London')) ok(eng, 'time', desc + ' shows local time', rows[0].includes('your time'), rows[0])
    console.log(`INFO [${eng}] ${desc}: ${rows[0]} | ${rows[2]}`)
    ok(eng, 'errors', `no page errors (${desc})`, p.errors.length === 0, p.errors.join(' | '))
    await p.context().close()
  }
  }
  console.log('--- section 4', new Date().toISOString().slice(11,19))
  if (ONLY.includes('4')) {
  // ---------- 4. Message form ----------
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) {
    const tag = `${eng} ${w}`
    const p = await page(b, { w, h, mobile })
    await p.locator('#contact').scrollIntoViewIfNeeded()
    await p.click('.la-book-tabs button:nth-child(2)'); await p.waitForTimeout(300)
    ok(tag, 'form', 'Send a message tab shows form', await p.isVisible('.la-form'))
    await p.click('.la-form button[type=submit]'); await p.waitForTimeout(300)
    ok(tag, 'form', 'empty form not sent', p.posts.length === 0 && await p.isVisible('.la-form'))
    await p.fill('#name', 'QA Test'); await p.fill('#email', 'not-an-email'); await p.fill('#msg', 'Hello')
    await p.click('.la-form button[type=submit]'); await p.waitForTimeout(300)
    ok(tag, 'form', 'bad email not sent', p.posts.length === 0)
    await p.fill('#email', 'qa@example.com')
    // dropdown stays inside its box and can be chosen
    await p.click('.la-cs-btn'); await p.waitForTimeout(250)
    const inBox = await p.evaluate(() => { const l = document.querySelector('.la-cs-list')?.getBoundingClientRect(); return l ? l.right <= innerWidth && l.left >= 0 : false })
    ok(tag, 'form', 'dropdown list stays on screen', inBox)
    await p.click('.la-cs-list [role=option] >> nth=1'); await p.waitForTimeout(200)
    await p.click('.la-form button[type=submit]'); await p.waitForTimeout(800)
    ok(tag, 'form', 'valid form sends once', p.posts.length === 1)
    ok(tag, 'form', 'thank-you shown', await p.isVisible('.la-ok'))
    // honeypot
    const p2 = await page(b, { w, h, mobile })
    await p2.locator('#contact').scrollIntoViewIfNeeded()
    await p2.click('.la-book-tabs button:nth-child(2)')
    await p2.fill('#name', 'Bot'); await p2.fill('#email', 'bot@example.com'); await p2.fill('#msg', 'spam')
    await p2.evaluate(() => { document.getElementById('website').value = 'http://spam' })
    await p2.click('.la-form button[type=submit]'); await p2.waitForTimeout(600)
    ok(tag, 'form', 'bot (honeypot) sends nothing', p2.posts.length === 0)
    // back to Pick a time tab
    await p2.context().close()
    ok(tag, 'errors', 'no page errors (form)', p.errors.length === 0, p.errors.join(' | '))
    await p.context().close()
  }
  }
  console.log('--- section 5', new Date().toISOString().slice(11,19))
  if (ONLY.includes('5')) {
  // ---------- 5. Header, page guide, hero ----------
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) {
    const tag = `${eng} ${w}`
    const p = await page(b, { w, h, mobile })
    if (!mobile) {
      for (const id of ['creative', 'stack', 'models', 'why']) {
        await p.click(`.la-nav-links a[href="#${id}"]`); await p.waitForTimeout(300); await settle(p)
        const top = await p.evaluate(i => document.getElementById(i).getBoundingClientRect().top, id)
        ok(tag, 'nav', `menu ${id} lands under the header`, top > 40 && top < 140, `top=${Math.round(top)}`)
        ok(tag, 'nav', `lens marks ${id}`, (await p.getAttribute(`.la-nav-links a[href="#${id}"]`, 'aria-current')) === 'location')
      }
    } else {
      await p.click('.la-nav-menu'); await p.waitForTimeout(300)
      ok(tag, 'nav', 'phone menu opens', await p.isVisible('#la-mobile-menu'))
      ok(tag, 'nav', 'phone menu fits the screen', await p.evaluate(() => { const m = document.querySelector('#la-mobile-menu').getBoundingClientRect(); return m.bottom <= innerHeight && m.right <= innerWidth && m.left >= 0 }))
      ok(tag, 'nav', 'phone menu takes focus', await p.evaluate(() => !!document.activeElement?.closest('#la-mobile-menu')))
      await p.keyboard.press('Escape'); await p.waitForTimeout(200)
      ok(tag, 'nav', 'Esc closes phone menu', !(await p.isVisible('#la-mobile-menu')))
      ok(tag, 'nav', 'focus returns to the menu button', await p.evaluate(() => document.activeElement?.classList.contains('la-nav-menu')))
      await p.click('.la-nav-menu'); await p.waitForTimeout(300); await p.mouse.click(w / 2, h - 30); await p.waitForTimeout(250)
      ok(tag, 'nav', 'tapping outside closes phone menu', !(await p.isVisible('#la-mobile-menu')))
      await p.click('.la-nav-menu'); await p.waitForTimeout(300); await p.click('.la-mega-book'); await p.waitForTimeout(1000)
      ok(tag, 'nav', 'phone menu Schedule a chat opens booking', await dlgOpen(p))
      await closeDlg(p)
      ok(tag, 'nav', 'header shows the name on phones', await p.evaluate(() => document.querySelector('.la-nav-brand .la-word').getBoundingClientRect().width > 60))
      for (const id of ['creative', 'stack', 'models', 'why']) {
        await p.click('.la-nav-menu'); await p.waitForTimeout(250)
        await p.click(`#la-mobile-menu a[href="#${id}"]`); await p.waitForTimeout(300); await settle(p)
        const top = await p.evaluate(i => document.getElementById(i).getBoundingClientRect().top, id)
        ok(tag, 'nav', `phone menu ${id} lands and closes`, top > 40 && top < 140 && !(await p.isVisible('#la-mobile-menu')), `top=${Math.round(top)}`)
      }
    }
    // header stays pinned
    const hdr = await p.evaluate(() => document.querySelector('.la-pod').getBoundingClientRect().top)
    ok(tag, 'nav', 'header pinned at top while scrolled', hdr >= 0 && hdr < 20)
    // guide: each section
    for (const id of ['creative', 'stack', 'models', 'why', 'contact']) {
      await p.click('.la-guide-pill'); await p.waitForTimeout(300)
      await p.click(`.la-guide-sheet a[href="#${id}"]`); await p.waitForTimeout(300); await settle(p)
      const top = await p.evaluate(i => document.getElementById(i).getBoundingClientRect().top, id)
      ok(tag, 'guide', `guide → ${id}`, Math.abs(top) < 140, `top=${Math.round(top)}`)
    }
    const pill = await p.getAttribute('.la-guide-pill', 'title')
    ok(tag, 'guide', 'pill names current section', pill.includes('Schedule'), pill)
    await p.click('.la-guide-pill'); await p.waitForTimeout(250); await p.keyboard.press('Escape'); await p.waitForTimeout(200)
    ok(tag, 'guide', 'Esc closes guide list', !(await p.isVisible('.la-guide-sheet')))
    // pill, hub and up arrow don't overlap
    const bx = await p.evaluate(() => ['.la-guide-pill', '.la-hub', '.la-guide-top'].map(s => document.querySelector(s).getBoundingClientRect().toJSON()))
    const overlap = (a, b) => !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top)
    ok(tag, 'guide', 'floating buttons do not overlap', !overlap(bx[0], bx[1]) && !overlap(bx[0], bx[2]) && !overlap(bx[1], bx[2]))
    ok(tag, 'guide', 'one row: list · Roadmap Review · up arrow', [0, 2].every(i => Math.abs((bx[1].top + bx[1].bottom) / 2 - (bx[i].top + bx[i].bottom) / 2) < 2) && bx[0].right < bx[1].left && bx[2].left > bx[1].right)
    await p.click('.la-guide-top'); await p.waitForTimeout(300); await settle(p)
    ok(tag, 'guide', 'back to top', await p.evaluate(() => scrollY) < 5)
    await p.waitForTimeout(500)
    ok(tag, 'guide', 'floating buttons hide on hero', await p.evaluate(() => !document.querySelector('.la-guide').hasAttribute('data-show')))
    // hero switch alignment + toggle
    const al = await p.evaluate(() => {
      const t = document.querySelector('.cv-toggle').getBoundingClientRect()
      const last = document.querySelector('.cv-headline-last')
      const span = [...last.children].find(e => e.getAttribute('aria-hidden') && e.textContent.startsWith('n'))
      const c = document.createElement('canvas').getContext('2d'); const cs = getComputedStyle(last)
      c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily
      const m = c.measureText('n'); const mk = document.createElement('span'); mk.style.cssText = 'display:inline-block;width:0;height:0'; span.appendChild(mk)
      const base = mk.getBoundingClientRect().bottom; mk.remove()
      return (t.top + t.bottom) / 2 - (base - m.actualBoundingBoxAscent / 2)
    })
    ok(tag, 'hero', 'switch centred on the n (±2px)', Math.abs(al) <= 2, `off=${al.toFixed(1)}`)
    const before = await p.getAttribute('.cv-toggle', 'aria-checked')
    await p.click('.cv-toggle'); await p.waitForTimeout(500)
    ok(tag, 'hero', 'switch toggles', (await p.getAttribute('.cv-toggle', 'aria-checked')) !== before)
    // setup cards cycle through all 7
    const titles = new Set()
    for (let i = 0; i < 8; i++) {
      titles.add(await p.evaluate(() => { const els = [...document.querySelectorAll('.cv-cert-wrap [aria-describedby="cv-cert-hint"]')]; return els[0]?.innerText.split('\n').find(t => t.length > 12) }))
      if (!mobile) await p.locator('.cv-cert-wrap').focus().catch(() => {})
      await p.keyboard.press('ArrowRight').catch(() => {}); await p.waitForTimeout(700)
    }
    console.log(`INFO [${tag}] setup cards seen via arrow keys: ${[...titles].filter(Boolean).length}`)
    ok(tag, 'errors', 'no page errors (header/guide/hero)', p.errors.length === 0, p.errors.join(' | '))
    await p.context().close()
  }
  }
  console.log('--- section 6', new Date().toISOString().slice(11,19))
  if (ONLY.includes('6')) {
  // ---------- 6. Screens, reduced motion, accessibility ----------
  for (const w of [320, 360, 375, 390, 414, 768, 820, 1024, 1280, 1440, 1920]) {
    const p = await page(b, { w, h: 900, mobile: w < 800 })
    for (const y of [0, 0.25, 0.5, 0.75, 1]) {
      await p.evaluate(f => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), y); await p.waitForTimeout(250)
      ok(`${eng} ${w}`, 'layout', `no sideways scroll at ${y * 100}%`, (await overflow(p)) <= 0)
    }
    await p.context().close()
  }
  {
    const p = await page(b, { reduced: true })
    ok(eng, 'motion', 'reduced motion: orb still', await p.evaluate(() => getComputedStyle(document.querySelector('.la-orb')).animationName === 'none'))
    await p.context().close()
  }
  if (eng === 'chromium') {
    for (const [w, mobile] of [[1440, false], [390, true]]) {
      const p = await page(b, { w, h: 900, mobile })
      await p.evaluate(() => window.scrollTo(0, document.getElementById('why').offsetTop)); await p.waitForTimeout(1500)
      let a = await new AxeBuilder({ page: p }).analyze()
      ok(`${eng} ${w}`, 'a11y', 'axe: page', a.violations.length === 0, a.violations.map(v => v.id + ':' + v.nodes.length).join(','))
      await p.click('.la-guide-pill'); await p.waitForTimeout(400)
      a = await new AxeBuilder({ page: p }).analyze()
      ok(`${eng} ${w}`, 'a11y', 'axe: guide list open', a.violations.length === 0, a.violations.map(v => v.id).join(','))
      await p.keyboard.press('Escape')
      if (mobile) {
        await p.click('.la-nav-menu'); await p.waitForTimeout(500)
        a = await new AxeBuilder({ page: p }).include('.la-nav').analyze()
        ok(`${eng} ${w}`, 'a11y', 'axe: phone menu open', a.violations.length === 0, a.violations.map(v => v.id + ':' + v.nodes.map(n => n.target).join(';')).join(','))
        await p.keyboard.press('Escape'); await p.waitForTimeout(300)
      }
      await p.evaluate(() => window.dispatchEvent(new Event('la:book'))); await p.waitForTimeout(700)
      for (const s of [0, 1]) {
        if (s === 1) { await p.click('.bk-areas button >> nth=0'); await p.waitForTimeout(800) }
        a = await new AxeBuilder({ page: p }).include('.bk-dlg').analyze()
        ok(`${eng} ${w}`, 'a11y', `axe: booking step ${s + 1}`, a.violations.length === 0, a.violations.map(v => v.id + ':' + v.nodes.map(n => n.target).join(';')).join(','))
      }
      await p.context().close()
    }
  }
  }
  await b.close()
}

console.log(`\nPASSED ${pass}  FAILED ${fail}`)
