import SiteNav from '@/components/site/SiteNav'
import Hero from '@/components/site/Hero'
import HeroVideo from '@/components/site/HeroVideo'
import StackHero from '@/components/ui/stack-hero'
import { Book } from '@/components/site/Sections'
import Footer from '@/components/site/Footer'
import OffscreenPause from '@/components/site/OffscreenPause'
import PageGuide from '@/components/site/PageGuide'
import Router from '@/components/v2/Router'
import Gap from '@/components/v2/Gap'
import Clock from '@/components/v2/Clock'
import V2Video from '@/components/v2/V2Video'
import '@/components/v2/v2.css'

/**
 * The page: hero, your stack, then the signal layer (router, gap readout, encryption clock), booking, footer
 */
export default function Home() {
  return (
    <>
      <HeroVideo />
      <SiteNav />
      <main>
        <Hero />
        <StackHero />
        <div className='v2'>
          <V2Video />
          <Router />
          <Gap />
          {/* Proof: add a real case story, the founder and credentials here once they are ready */}
          <Clock />
          <Book />
        </div>
      </main>
      <Footer />
      <PageGuide />
      <OffscreenPause />
    </>
  )
}
