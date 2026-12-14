/* Change #9: the Healthylife Lab logo, more expressive.
   - The wordmark is set in Outfit (rounded geometric, close to the supplied logo's lettering).
   - The mark draws itself once on load; the leaf sways when you hover the logo.
   - Tones: "light" (on pine/video), "dark" (on paper). */

const CROSS = 'M28 41H8.5A3.5 3.5 0 0 1 5 37.5v-11A3.5 3.5 0 0 1 8.5 23H23V8.5A3.5 3.5 0 0 1 26.5 5h11A3.5 3.5 0 0 1 41 8.5V23h14.5a3.5 3.5 0 0 1 3.5 3.5v11a3.5 3.5 0 0 1-3.5 3.5H41v14.5a3.5 3.5 0 0 1-3.5 3.5H26'
const LEAF = 'M23 58.5V50c0-14 6-24 17-28.5 2.6 13.4-3.7 23-15.6 24'
const RIB = 'M27.5 42.5C29.5 37 33 31.5 37 27.5'

export type Tone = 'light' | 'dark'

export function BrandMark({ tone = 'dark', className = 'size-8', animate = true }: { tone?: Tone; className?: string; animate?: boolean }) {
  const leaf = tone === 'light' ? 'text-mint-deep' : 'text-sage'
  return (
    <svg viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} className={className} aria-hidden="true" focusable="false">
      <path d={CROSS} stroke="currentColor" className={animate ? 'mark-cross' : ''} />
      <g className={`${leaf} mark-sway`} stroke="currentColor">
        <path d={LEAF} className={animate ? 'mark-leaf' : ''} />
        <path d={RIB} className={animate ? 'mark-leaf' : ''} />
      </g>
    </svg>
  )
}

export function Logo({ tone = 'dark', className = '', size = 'md', animate = true }: { tone?: Tone; className?: string; size?: 'md' | 'lg'; animate?: boolean }) {
  const lab = tone === 'light' ? 'text-mint-deep' : 'text-sage'
  const big = size === 'lg'
  return (
    <span className={`logo-hover inline-flex items-center gap-2 ${className}`}>
      <BrandMark tone={tone} animate={animate} className={big ? 'size-11' : 'size-8'} />
      <span aria-hidden="true" className={`font-display whitespace-nowrap font-semibold leading-none tracking-[-0.03em] ${big ? 'text-[30px]' : 'text-[21px]'}`}>
        healthylife<span className={`font-normal ${lab}`}>lab</span>
      </span>
      <span className="sr-only">Healthylife Lab</span>
    </span>
  )
}
