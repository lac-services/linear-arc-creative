'use client'

import { useReduce } from './fx'

/**
 * The robot-head film from the old site, fixed behind the whole page as a faint silhouette while it scrolls.
 * People who turn off motion get the still frame instead.
 */
export default function HeroVideo() {
  const reduce = useReduce()

  return (
    <div className='la-hero-video' aria-hidden>
      {reduce ? (
        // eslint-disable-next-line @next/next/no-img-element -- a plain decorative still, no layout or optimisation needed
        <img src='media/lac-silhouette-v2.jpg' alt='' />
      ) : (
        <video src='media/lac-silhouette-v2.mp4' poster='media/lac-silhouette-v2.jpg' autoPlay muted loop playsInline preload='metadata' />
      )}
    </div>
  )
}
