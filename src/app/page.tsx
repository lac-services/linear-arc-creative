import SiteNav from '@/components/site/SiteNav'
import Hero from '@/components/site/Hero'
import HeroVideo from '@/components/site/HeroVideo'
import StackHero from '@/components/ui/stack-hero'
import StackTools from '@/components/site/StackTools'
import Safe from '@/components/site/Safe'
import { Book, WhyNow } from '@/components/site/Sections'
import Footer from '@/components/site/Footer'
import OffscreenPause from '@/components/site/OffscreenPause'

/**
 * The page, in six parts:
 * 1 Hero  2 Your stack  3 Why now  4 Proof (waiting on real material)  5 Security  6 Book
 */
export default function Home() {
  return (
    <>
      <HeroVideo />
      <SiteNav />
      <Hero />
      <main>
        <StackHero />
        <StackTools />
        <WhyNow />
        {/* 4. Proof: add a real case story, the founder and credentials here once they are ready */}
        <Safe />
        <Book />
      </main>
      <Footer />
      <OffscreenPause />
    </>
  )
}
