import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Logo } from './Brand'
import { BOOKING_EMAIL, CLINIC_ADDRESS, CLINIC_PHONES, mailtoUrl, whatsappUrl } from './booking'
import { PACKAGES, POPULAR, TEST_COUNT } from './featured'
import { CONCERNS, FREE_OVER, OFF, inr, mrp, totals, useCart, useTests, type Cart } from './tests'

/* Healthylife Lab v2. Every change from the client's feedback carries a number: the same number is in
   CHANGES.md, in a comment where it is built, and on the page itself when the URL has ?changes. */

const wrap = 'mx-auto w-full max-w-[1280px] px-5 md:px-10'
const phoneFmt = (p: string) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`
const COUNT = TEST_COUNT.toLocaleString('en-IN')
const saved = (c: Cart) => c.lines.reduce((s, l) => s + mrp(l.price) - l.price, 0)
const POP_RANK = new Map(POPULAR.map((t, i) => [t.name, i]))
const img = (k: string) => ({ src: `media/v2/${k}-960.webp`, srcSet: `media/v2/${k}-480.webp 480w, media/v2/${k}-960.webp 960w` })

function Tag({ n }: { n: number }) {
  return <span className="change-tag" aria-hidden="true">#{n}</span>
}

function useReducedMotion() {
  const q = '(prefers-reduced-motion: reduce)'
  const [r, setR] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setR(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return r
}

function useScrolled(px = 24) {
  const [s, setS] = useState(false)
  useEffect(() => {
    const on = () => setS(window.scrollY > px)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [px])
  return s
}

function useNear(ref: React.RefObject<HTMLElement | null>, margin = '900px') {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || near) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin, near])
  return near
}

/* #14 the price with its struck MRP and the 30% off label */
function Price({ price, size = 'md', align = 'end' }: { price: number; size?: 'sm' | 'md' | 'lg'; align?: 'start' | 'end' }) {
  const big = { sm: 'text-[17px]', md: 'text-[20px]', lg: 'text-[36px]' }[size]
  return (
    <span className={`inline-flex flex-col leading-none ${align === 'end' ? 'items-end text-right' : 'items-start'}`}>
      <span className={`font-display font-semibold tabular-nums text-ink ${big}`}>{inr(price)}</span>
      <span className={`${size === 'lg' ? 'mt-2 text-[15px]' : 'mt-1 text-[12px]'} whitespace-nowrap tabular-nums`}>
        <s className="text-ink/45" aria-label={`MRP ${inr(mrp(price))}`}>{inr(mrp(price))}</s>{' '}
        <span className="font-semibold text-offer">{OFF}% off</span>
      </span>
    </span>
  )
}

function AddButton({ on, onClick, name, small }: { on: boolean; onClick: () => void; name: string; small?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={`${on ? 'Remove' : 'Add'} ${name}`}
      className={`press inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full font-medium ${small ? 'px-4 text-[14px]' : 'px-5 text-[15px]'} ${on ? 'border border-sage/40 bg-mint text-sage' : 'bg-pine text-white hover:bg-pine-3'}`}
    >
      <span aria-hidden className={`${on ? 'icon-[solar--check-circle-bold]' : 'icon-[solar--add-circle-linear]'} size-[18px]`} />
      {on ? 'Added' : 'Add'}
    </button>
  )
}

function SectionHead({ title, sub, light, action }: { title: ReactNode; sub?: ReactNode; light?: boolean; action?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <h2 className={`font-display text-[32px] font-semibold leading-[1.08] md:text-[48px] ${light ? 'text-white' : 'text-pine'}`}>{title}</h2>
        {sub && <p className={`mt-3 text-[16px] leading-relaxed md:text-[18px] ${light ? 'text-white/75' : 'text-ink/70'}`}>{sub}</p>}
      </div>
      {action}
    </div>
  )
}

/* ---------- #16 header: offer strip, a white row (location, support, cart) and the teal category bar ---------- */

const NAV = [
  ['Offers', '#offers'],
  ['How it works', '#journey'],
  ['Tests', '#tests'],
  ['Book', '#book'],
] as const

/* India's 28 states, for the location picker (#16) and the booking form (#20). */
export const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal']

export function useStateChoice() {
  const [st, setSt] = useState(() => localStorage.getItem('hl3-state') || 'Maharashtra')
  useEffect(() => localStorage.setItem('hl3-state', st), [st])
  return [st, setSt] as const
}

/* The category bar: the client's concerns, each opening the tests for it. */
const CATS = [
  { label: 'Full body checkup', concern: 'Preventive Packages', icon: 'icon-[solar--health-linear]' },
  { label: 'Diabetes', concern: 'Diabetes', icon: 'icon-[solar--waterdrop-linear]' },
  { label: 'Thyroid', concern: 'Thyroid', icon: 'icon-[solar--atom-linear]' },
  { label: 'Heart', concern: 'Heart', icon: 'icon-[solar--heart-pulse-linear]' },
  { label: 'Liver', concern: 'Liver', icon: 'icon-[solar--shield-plus-linear]' },
  { label: 'Kidney', concern: 'Kidney', icon: 'icon-[solar--filter-linear]' },
  { label: 'Vitamins', concern: 'Vitamin', icon: 'icon-[solar--sun-2-linear]' },
  { label: 'Fever', concern: 'Fever', icon: 'icon-[solar--temperature-linear]' },
  { label: 'Pregnancy', concern: 'Pregnancy', icon: 'icon-[solar--user-heart-linear]' },
  { label: 'Allergy', concern: 'Allergy', icon: 'icon-[solar--leaf-linear]' },
  { label: 'Cancer', concern: 'Cancer', icon: 'icon-[solar--dna-linear]' },
]

function rank(list: { name: string; price: number }[]) {
  return [...list].sort((x, y) => (POP_RANK.get(x.name) ?? 99) - (POP_RANK.get(y.name) ?? 99) || x.price - y.price)
}

function CategoryBar({ onPick, cart }: { onPick: (concern: string) => void; cart: Cart }) {
  const [open, setOpen] = useState<{ label: string; x: number } | null>(null)
  const [warm, setWarm] = useState(false)
  const tests = useTests(warm)
  const timer = useRef(0)
  const nav = useRef<HTMLElement>(null)
  const show = (label: string | null, el?: HTMLElement) => {
    window.clearTimeout(timer.current)
    if (!label) {
      timer.current = window.setTimeout(() => setOpen(null), 160)
      return
    }
    setWarm(true)
    const x = el && nav.current ? el.getBoundingClientRect().left - nav.current.getBoundingClientRect().left : 0
    timer.current = window.setTimeout(() => setOpen({ label, x: Math.max(8, Math.min(x, window.innerWidth - 356)) }), 90)
  }
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])
  const cat = CATS.find((c) => c.label === open?.label)
  const c2 = cat && CONCERNS.find((x) => x.label === cat.concern)
  const top = tests && c2 ? rank(tests.filter((t) => c2.re.test(t.name) && !c2.not?.test(t.name))).slice(0, 6) : []
  return (
    <nav ref={nav} aria-label="Tests by health concern" className="relative bg-pine text-white" onMouseLeave={() => show(null)}>
      <ul className={`${wrap} no-scrollbar flex h-12 items-stretch gap-0.5 overflow-x-auto xl:justify-between`} onScroll={() => setOpen(null)}>
        {CATS.map((c) => {
          const on = open?.label === c.label
          return (
            <li key={c.label} className="shrink-0" onMouseEnter={(e) => window.matchMedia('(hover: hover) and (min-width: 1024px)').matches && show(c.label, e.currentTarget)}>
              <button
                type="button"
                onClick={() => { setOpen(null); onPick(c.concern) }}
                className={`flex h-full min-h-11 items-center gap-1.5 whitespace-nowrap rounded-t-lg px-2.5 text-[14px] font-medium transition-colors ${on ? 'bg-white text-pine' : 'hover:bg-white/10'}`}
              >
                <span aria-hidden className={`${c.icon} size-[18px]`} />
                {c.label}
              </button>
            </li>
          )
        })}
      </ul>
      {open && cat && (
        <div className="absolute top-full z-50 hidden w-[340px] rounded-b-2xl rounded-tr-2xl bg-white p-3 text-ink shadow-[0_24px_48px_-20px_rgb(3_60_70/0.45)] lg:block" style={{ left: open.x }} onMouseEnter={() => window.clearTimeout(timer.current)}>
          {!tests ? (
            <p className="p-3 text-[14px] text-ink/60">Loading tests…</p>
          ) : (
            <ul>
              {top.map((t) => (
                <li key={t.name} className="flex items-center justify-between gap-3 rounded-xl px-3 py-1.5 hover:bg-mint">
                  <span className="min-w-0 text-[14px] leading-snug">{t.name}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="text-[14px] font-semibold tabular-nums">{inr(t.price)}</span>
                    <button type="button" onClick={() => cart.toggle({ name: t.name, price: t.price })} aria-label={`${cart.has(t.name) ? 'Remove' : 'Add'} ${t.name}`} className={`press inline-flex size-9 items-center justify-center rounded-full ${cart.has(t.name) ? 'bg-mint text-sage' : 'bg-pine text-white'}`}>
                      <span aria-hidden className={`${cart.has(t.name) ? 'icon-[solar--check-circle-bold]' : 'icon-[solar--add-circle-linear]'} size-[18px]`} />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <button type="button" onClick={() => { setOpen(null); onPick(cat.concern) }} className="link-grow mx-3 mb-1 mt-2 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold text-pine">
            See all {cat.label.toLowerCase()} tests<span aria-hidden className="icon-[solar--arrow-right-linear] size-4" />
          </button>
        </div>
      )}
    </nav>
  )
}

function Header({ cart, onPick, place, setPlace }: { cart: Cart; onPick: (concern: string) => void; place: string; setPlace: (s: string) => void }) {
  const scrolled = useScrolled()
  const [open, setOpen] = useState(false)
  const toggleMenu = () => setOpen((o) => !o)
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* #2 offers on top, #14 30% off */}
      <div className={`relative overflow-hidden bg-offer text-white transition-[height] duration-300 ${scrolled ? 'h-0' : 'h-9'}`}>
        <Tag n={2} />
        <p className={`${wrap} flex h-9 items-center justify-center gap-2 text-center text-[13px] font-medium`}>
          <span aria-hidden className="icon-[solar--sale-linear] size-4 shrink-0" />
          <span className="truncate">{OFF}% off every test<span className="hidden min-[380px]:inline"> · Home collection in 28 states</span><span className="hidden md:inline"> · Free collection above {inr(FREE_OVER)}</span></span>
        </p>
      </div>
      <div className={`relative z-10 bg-white transition-shadow duration-300 ${scrolled ? 'shadow-[0_1px_0_rgb(3_132_154/0.12)]' : ''}`}>
        <Tag n={16} />
        <div className={`${wrap} flex h-16 items-center justify-between gap-3 md:h-[72px]`}>
          <a href="#top" aria-label="Healthylife Lab, back to top" className="flex min-h-11 shrink-0 items-center">
            <Logo tone="dark" />
          </a>
          <label className="group hidden min-h-11 items-center gap-2 rounded-full border border-pine/15 bg-paper pl-3 pr-2 md:flex">
            <span aria-hidden className="icon-[solar--map-point-linear] size-5 text-pine" />
            <span className="flex flex-col leading-tight">
              <span className="text-[11px] text-ink/55">Collecting in</span>
              <select value={place} onChange={(e) => setPlace(e.target.value)} className="-ml-1 cursor-pointer bg-transparent text-[14px] font-semibold text-ink outline-none" aria-label="Your state">
                {STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </span>
          </label>
          <div className="hidden items-center gap-2.5 xl:flex">
            <span aria-hidden className="icon-[solar--phone-calling-rounded-linear] size-6 text-pine" />
            <span className="flex flex-col leading-tight">
              <span className="text-[11px] text-ink/55">Call the lab</span>
              <span className="text-[14px] font-semibold tabular-nums">
                <a href={`tel:+91${CLINIC_PHONES[0]}`} className="link-grow">{CLINIC_PHONES[0]}</a> · <a href={`tel:+91${CLINIC_PHONES[1]}`} className="link-grow">{CLINIC_PHONES[1]}</a>
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <a href="#book" aria-label={`Your tests, ${cart.lines.length} added`} className="press relative inline-flex size-11 items-center justify-center rounded-full bg-mint text-pine">
              <span aria-hidden className="icon-[solar--test-tube-linear] size-5" />
              {cart.lines.length > 0 && <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-offer px-1 text-[11px] font-semibold leading-5 text-white">{cart.lines.length}</span>}
            </a>
            <a href={whatsappUrl('Hello Healthylife Lab, I would like to book a test.')} target="_blank" rel="noopener noreferrer" className="press hidden min-h-11 items-center gap-2 rounded-full bg-whatsapp px-5 text-[15px] font-medium text-white sm:inline-flex">
              <span aria-hidden className="icon-[solar--chat-round-dots-linear] size-5" />Book on WhatsApp
            </a>
            <button type="button" onClick={toggleMenu} aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} className="press inline-flex size-11 items-center justify-center rounded-full bg-pine text-white lg:hidden">
              <span aria-hidden className={`${open ? 'icon-[solar--close-circle-linear]' : 'icon-[solar--hamburger-menu-linear]'} size-6`} />
            </button>
          </div>
        </div>
      </div>
      <CategoryBar onPick={onPick} cart={cart} />
      <div
        id="menu"
        inert={!open}
        aria-hidden={!open}
        className={`fixed inset-x-0 bottom-0 overflow-y-auto bg-paper ${scrolled ? 'top-16 md:top-[72px]' : 'top-[100px] md:top-[108px]'} px-5 pb-28 pt-5 shadow-[0_-1px_0_rgb(3_132_154/0.12)] transition-[opacity,transform,visibility] duration-300 ease-[var(--ease-soft)] lg:hidden ${open ? 'visible translate-y-0 opacity-100' : 'pointer-events-none invisible -translate-y-3 opacity-0'}`}
      >
          <div className={`transition-[opacity,transform] duration-500 ease-[var(--ease-soft)] ${open ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'}`} style={{ transitionDelay: open ? '60ms' : '0ms' }}>
          <label className="flex min-h-14 items-center gap-3 rounded-2xl border border-pine/15 bg-white px-4">
            <span aria-hidden className="icon-[solar--map-point-linear] size-5 text-pine" />
            <span className="text-[14px] text-ink/60">Collecting in</span>
            <select value={place} onChange={(e) => setPlace(e.target.value)} className="min-w-0 flex-1 bg-transparent text-[16px] font-semibold outline-none" aria-label="Your state">
              {STATES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          </div>
          <div className={`mt-6 transition-[opacity,transform] duration-500 ease-[var(--ease-soft)] ${open ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'}`} style={{ transitionDelay: open ? '110ms' : '0ms' }}>
          <ul className="divide-y divide-pine/10 border-y border-pine/10">
            {NAV.map(([l, h]) => (
              <li key={h}><a href={h} onClick={() => setOpen(false)} className="flex min-h-16 items-center justify-between font-display text-[28px] font-medium text-pine">{l}<span aria-hidden className="icon-[solar--arrow-right-linear] size-6" /></a></li>
            ))}
          </ul>
          </div>
          <div className={`mt-8 grid gap-3 transition-[opacity,transform] duration-500 ease-[var(--ease-soft)] ${open ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'}`} style={{ transitionDelay: open ? '160ms' : '0ms' }}>
            <a href={whatsappUrl('Hello Healthylife Lab, I would like to book a test.')} target="_blank" rel="noopener noreferrer" className="press inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-whatsapp text-[16px] font-medium text-white"><span aria-hidden className="icon-[solar--chat-round-dots-linear] size-5" />Book on WhatsApp</a>
            {CLINIC_PHONES.map((p) => (
              <a key={p} href={`tel:+91${p}`} className="press inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-pine/25 text-[16px] font-medium text-pine"><span aria-hidden className="icon-[solar--phone-calling-linear] size-5" />Call {phoneFmt(p)}</a>
            ))}
          </div>
          <p className={`mt-8 text-[14px] leading-relaxed text-ink/65 transition-[opacity,transform] duration-500 ease-[var(--ease-soft)] ${open ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'}`} style={{ transitionDelay: open ? '210ms' : '0ms' }}>Corporate office: {CLINIC_ADDRESS}</p>
      </div>
    </header>
  )
}

/* ---------- #17 light hero: the lab film in a sample-tube frame; #18 all-India copy ---------- */

const QUICK = ['Thyroid', 'Sugar', 'Lipid', 'HbA1c', 'Vitamin D', 'CBC', 'Dengue']

const PROMISES = [
  ['icon-[solar--alarm-linear]', 'Collection from 6 am'],
  ['icon-[solar--map-point-wave-linear]', '28 states covered'],
  ['icon-[solar--chat-round-check-linear]', 'Report on WhatsApp'],
  ['icon-[solar--sale-linear]', `${OFF}% off every test`],
] as const

function Hero({ onSearch, reduced, place }: { onSearch: (q: string) => void; reduced: boolean; place: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [wide] = useState(() => !window.matchMedia('(min-width: 1024px)').matches)
  const [playing, setPlaying] = useState(false)
  const [q, setQ] = useState('')
  const src = wide ? 'media/v2/hero-wide' : 'media/v2/hero-tall'
  const toggle = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden bg-paper pt-[172px] md:pt-[180px]">
      <Tag n={17} />
      <div className={`${wrap} grid grid-cols-1 items-center gap-8 pb-24 md:pb-20 lg:grid-cols-12 lg:gap-12`}>
        <div className="lg:col-span-7">
          <p className="inline-flex animate-up items-center gap-2 rounded-full border border-pine/15 bg-white px-3.5 py-1.5 text-[13px] font-medium text-pine" style={{ animationDelay: '80ms' }}>
            <span aria-hidden className="size-2 rounded-full bg-leaf" />Now collecting in {place}
          </p>
          <h1 id="hero-title" className="mt-5 max-w-[15ch] animate-up font-display text-[42px] font-semibold leading-[1.03] text-ink sm:text-[56px] lg:text-[68px]" style={{ animationDelay: '160ms' }}>
            Blood tests at home, <span className="text-pine">in 28 states</span>
          </h1>
          <p className="mt-5 max-w-[36rem] animate-up text-[17px] leading-relaxed text-ink/75 md:text-[19px]" style={{ animationDelay: '240ms' }}>
            A trained phlebotomist collects your sample at home through our partner lab network. Every test is {OFF}% off MRP, and the report comes to your WhatsApp.
          </p>

          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              onSearch(q)
            }}
            className="mt-7 flex max-w-2xl animate-up items-center gap-2 rounded-2xl border border-pine/15 bg-white p-2 shadow-[0_18px_40px_-24px_rgb(3_100_115/0.45)]"
            style={{ animationDelay: '320ms' }}
          >
            <span aria-hidden className="icon-[solar--magnifer-linear] ml-2 size-5 shrink-0 text-ink/50" />
            <label htmlFor="hero-q" className="sr-only">Search {COUNT} tests</label>
            <input id="hero-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${COUNT} tests`} className="min-w-0 flex-1 bg-transparent py-2.5 text-[16px] outline-none placeholder:text-ink/45" />
            <button type="submit" className="press min-h-11 shrink-0 rounded-xl bg-pine px-5 text-[15px] font-medium text-white hover:bg-pine-3">Search</button>
          </form>
          <ul className="no-scrollbar -mx-5 mt-4 flex animate-up gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0" style={{ animationDelay: '380ms' }} aria-label="Popular searches">
            {QUICK.map((w) => (
              <li key={w} className="shrink-0">
                <button type="button" onClick={() => onSearch(w)} className="press min-h-11 rounded-full border border-pine/20 bg-white px-4 text-[14px] font-medium text-pine hover:border-pine">{w}</button>
              </li>
            ))}
          </ul>
          <ul className="mt-8 grid animate-up grid-cols-2 gap-x-4 gap-y-3 border-t border-pine/15 pt-6 sm:grid-cols-4" style={{ animationDelay: '440ms' }}>
            {PROMISES.map(([ic, t]) => (
              <li key={t} className="flex items-center gap-2 text-[14px] font-medium text-ink/80">
                <span aria-hidden className={`${ic} size-6 shrink-0 text-pine`} />{t}
              </li>
            ))}
          </ul>
        </div>

        {/* the signature: the film inside a sample-tube frame (wide card on phones) */}
        <div className="relative animate-up lg:col-span-5" style={{ animationDelay: '260ms' }}>
          <div className="relative mx-auto overflow-hidden rounded-[28px] bg-mint-deep max-lg:aspect-[16/10] lg:aspect-[9/15] lg:max-w-[380px] lg:rounded-b-[190px] lg:rounded-t-[22px] lg:border-[10px] lg:border-white lg:shadow-[0_40px_80px_-40px_rgb(3_100_115/0.55)]">
            <video
              ref={ref}
              className="absolute inset-0 h-full w-full object-cover"
              src={`${src}.mp4`}
              poster={`${src}-poster.webp`}
              muted
              loop
              playsInline
              autoPlay={!reduced || undefined}
              preload={reduced ? 'none' : 'auto'}
              aria-hidden="true"
              tabIndex={-1}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
            />
            <button type="button" onClick={toggle} aria-pressed={playing} aria-label={playing ? 'Pause the film' : 'Play the film'} className="press absolute bottom-4 right-4 inline-flex size-11 items-center justify-center rounded-full bg-white/90 text-pine lg:bottom-auto lg:right-4 lg:top-4">
              <span aria-hidden className={`${playing ? 'icon-[solar--pause-linear]' : 'icon-[solar--play-linear]'} size-5`} />
            </button>
          </div>
          <div aria-hidden className="absolute -left-3 top-8 hidden h-[78%] w-2 rounded-full bg-pine/10 lg:block" />
          <p className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[13px] font-semibold text-ink shadow-[0_12px_30px_-16px_rgb(3_100_115/0.6)] lg:bottom-16 lg:left-0">
            <span aria-hidden className="icon-[solar--buildings-2-linear] size-[18px] text-pine" />Corporate office, Yavatmal
          </p>
        </div>
      </div>
    </section>
  )
}

/* ---------- #2 offers: packages from the rate list, swipe row on phones ---------- */

function Offers({ cart }: { cart: Cart }) {
  return (
    <section id="offers" aria-labelledby="offers-title" className="relative bg-grid py-16 md:py-24">
      <Tag n={2} />
      <div className={wrap}>
        <SectionHead
          title={<span id="offers-title">Health packages and offers</span>}
          sub="Package prices are from our rate list. Ask on WhatsApp what each one includes before you book."
        />
      </div>
      <ul className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 md:mx-auto md:grid md:max-w-[1280px] md:grid-cols-3 md:gap-5 md:overflow-visible md:px-10 lg:grid-cols-4" aria-label="Offers">
        <li className="w-[78vw] max-w-[320px] shrink-0 snap-start md:w-auto md:max-w-none">
          <div className="flex h-full flex-col justify-between rounded-3xl bg-pine p-6 text-white">
            <div>
              <span aria-hidden className="icon-[solar--sale-linear] size-8" />
              <h3 className="mt-5 font-display text-[26px] font-semibold leading-tight">{OFF}% off every test</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/85">Every price on this page is already {OFF}% below MRP. Home collection is free on bills above {inr(FREE_OVER)}; below that it costs ₹99.</p>
            </div>
            <a href="#tests" className="press mt-6 inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full bg-white px-5 text-[15px] font-medium text-pine">Choose tests<span aria-hidden className="icon-[solar--arrow-right-linear] size-4" /></a>
          </div>
        </li>
        {PACKAGES.map((p) => (
          <li key={p.name} className="w-[78vw] max-w-[320px] shrink-0 snap-start md:w-auto md:max-w-none">
            <div className="flex h-full flex-col justify-between rounded-3xl border border-pine/10 bg-white p-6 transition-transform duration-300 hover:-translate-y-0.5">
              <div>
                <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-sage">Package</p>
                <h3 className="mt-2 font-display text-[22px] font-semibold leading-tight text-pine">{p.label}</h3>
                <p className="mt-4"><Price price={p.price} size="lg" align="start" /></p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <AddButton on={cart.has(p.name)} onClick={() => cart.toggle({ name: p.name, price: p.price })} name={p.label} small />
                <a href={whatsappUrl(`Hello Healthylife Lab, which tests are included in ${p.name} (${inr(p.price)})?`)} target="_blank" rel="noopener noreferrer" className="link-grow inline-flex min-h-11 items-center text-[14px] font-medium text-sage">What's included?</a>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- #4 the sample's trip: pinned while you scroll, a tube fills as it goes ---------- */

const STEPS = [
  { k: 'collection', t: 'We take the sample at home', p: 'A trained phlebotomist comes at the time you picked, from 6 am.', alt: 'Gloved hands tying a tourniquet on a forearm at a kitchen table.' },
  { k: 'transport', t: 'It travels to the lab chilled', p: 'The tubes are sealed, labelled with your name and carried in a cool box.', alt: 'Sealed sample tubes inside a small cool box on a scooter seat.' },
  { k: 'lab', t: 'The lab runs your tests', p: 'Analysers at our partner lab measure each value. Some special tests go to an NABL-accredited lab.', alt: 'A blood analyser and racks of sample tubes on a lab bench.' },
  { k: 'report', t: 'The report comes on WhatsApp', p: 'A PDF on your phone, every value beside its normal range. Share it with your doctor.', alt: 'A printed lab report beside a phone.' },
]

function Tube({ fill }: { fill: number }) {
  const h = 196
  return (
    <svg viewBox="0 0 44 240" className="h-full w-auto" aria-hidden="true">
      <defs>
        <clipPath id="tube-in">
          <path d="M8 34h28v176a14 14 0 0 1-28 0z" />
        </clipPath>
      </defs>
      <rect x="4" y="6" width="36" height="26" rx="5" className="fill-leaf" />
      <g clipPath="url(#tube-in)">
        <rect x="0" y={224 - h * fill} width="44" height={h * fill + 2} className="fill-blood" style={{ transition: 'y 120ms linear, height 120ms linear' }} />
      </g>
      <path d="M8 34h28v176a14 14 0 0 1-28 0z" fill="none" stroke="currentColor" strokeOpacity="0.6" strokeWidth="2" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1="30" x2="36" y1={78 + i * 40} y2={78 + i * 40} stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" />
      ))}
    </svg>
  )
}

function Journey({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const [p, setP] = useState(0)
  useEffect(() => {
    if (reduced) return
    const on = () => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const span = r.height - window.innerHeight
      setP(Math.round(Math.min(1, Math.max(0, -r.top / (span || 1))) * 200) / 200)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [reduced])
  const step = Math.min(STEPS.length - 1, Math.floor(p * STEPS.length))

  if (reduced) {
    return (
      <section id="journey" aria-labelledby="journey-title" className="relative bg-mint py-16 md:py-24">
        <Tag n={4} />
        <div className={wrap}>
          <SectionHead title={<span id="journey-title">What happens to your sample</span>} />
          <ol className="mt-10 grid gap-8 md:grid-cols-2">
            {STEPS.map((s, i) => (
              <li key={s.k}>
                <img {...img(s.k)} sizes="(min-width: 768px) 50vw, 100vw" alt={s.alt} loading="lazy" className="aspect-[4/3] w-full rounded-3xl object-cover" />
                <h3 className="mt-4 font-display text-[24px] font-semibold">{i + 1}. {s.t}</h3>
                <p className="mt-2 text-ink/70">{s.p}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    )
  }

  return (
    <section ref={ref} id="journey" aria-labelledby="journey-title" className="relative bg-mint text-ink" style={{ height: `${STEPS.length * 85 + 15}svh` }}>
      <Tag n={4} /><Tag n={19} />
      <div className="bg-mint sticky top-0 flex h-svh items-center overflow-hidden">
        <div className={`${wrap} grid h-full grid-cols-1 content-start gap-5 pb-24 pt-[124px] md:grid-cols-12 md:grid-rows-1 md:items-center md:gap-10 md:pb-0 md:pt-[120px]`}>
          <div className="relative order-2 md:order-1 md:col-span-5">
            <h2 id="journey-title" className="font-display text-[28px] font-semibold leading-tight text-ink md:text-[48px]">What happens to your sample</h2>
            <div className="mt-5 flex gap-4 md:mt-10 md:gap-6">
              <div className="h-[190px] shrink-0 text-pine md:h-[300px]">
                <Tube fill={0.12 + p * 0.88} />
              </div>
              <ol className="flex-1 space-y-3 md:space-y-5">
                {STEPS.map((s, i) => (
                  <li key={s.k} aria-current={i === step ? 'step' : undefined} className={`transition-opacity duration-500 ${i === step ? 'opacity-100' : 'opacity-45'}`}>
                    <h3 className="flex items-baseline gap-2 font-display text-[18px] font-semibold leading-snug md:text-[24px]">
                      <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[12px] md:size-7 md:text-[13px] ${i <= step ? 'bg-pine text-white' : 'border border-pine/30 text-pine'}`}>{i + 1}</span>
                      {s.t}
                    </h3>
                    <p className={`grid pl-8 text-[14px] leading-relaxed text-ink/70 transition-[grid-template-rows,opacity] duration-500 md:pl-9 md:text-[16px] ${i === step ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                      <span className="overflow-hidden">{s.p}</span>
                    </p>
                  </li>
                ))}
              </ol>
            </div>
            <a href="#popular" className={`press mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-pine px-5 text-[15px] font-medium text-white transition-opacity duration-500 md:mt-10 ${step === STEPS.length - 1 ? 'opacity-100' : 'pointer-events-none opacity-0'}`} tabIndex={step === STEPS.length - 1 ? 0 : -1}>
              See the tests we run<span aria-hidden className="icon-[solar--arrow-down-linear] size-4" />
            </a>
          </div>
          <div className="relative order-1 h-[30svh] overflow-hidden rounded-3xl md:order-2 md:col-span-7 md:aspect-[5/4] md:h-auto">
            {STEPS.map((s, i) => (
              <img key={s.k} {...img(s.k)} sizes="(min-width: 768px) 58vw, 100vw" alt={i === step ? s.alt : ''} aria-hidden={i !== step} loading={i ? 'lazy' : 'eager'} className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ${i === step ? 'scale-100 opacity-100' : 'scale-105 opacity-0'}`} />
            ))}
            <p className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-[12px] font-semibold tabular-nums text-pine backdrop-blur" aria-hidden="true">Step {step + 1} of {STEPS.length}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- #3 main tests on top: lipid, sugar, thyroid, HbA1c first ---------- */

function Popular({ cart, onSeeAll }: { cart: Cart; onSeeAll: () => void }) {
  const [all, setAll] = useState(false)
  const list = all ? POPULAR : POPULAR.slice(0, 8)
  return (
    <section id="popular" aria-labelledby="popular-title" className="relative bg-grid py-16 md:py-24">
      <Tag n={3} />
      <div className={wrap}>
        <SectionHead
          title={<span id="popular-title">Most booked tests</span>}
          sub="Prices include the test. Fasting tests are marked, so you know before we come."
          action={<button type="button" onClick={onSeeAll} className="link-grow inline-flex min-h-11 items-center self-start text-[15px] font-medium text-sage md:self-auto">Search all {COUNT} tests</button>}
        />
        <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {list.map((t) => {
            const fasting = t.prep.startsWith('Fast')
            return (
              <li key={t.name} className="flex flex-col justify-between rounded-2xl border border-pine/10 bg-white p-5 transition-transform duration-300 hover:-translate-y-0.5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-[20px] font-semibold leading-tight text-pine">{t.label}</h3>
                    <p className="shrink-0"><Price price={t.price} /></p>
                  </div>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink/70">{t.checks}</p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium ${fasting ? 'bg-amber/30 text-ink' : 'bg-mint text-sage'}`}>
                    <span aria-hidden className={`${fasting ? 'icon-[solar--moon-linear]' : 'icon-[solar--check-circle-linear]'} size-3.5`} />
                    {t.prep}
                  </span>
                  <AddButton on={cart.has(t.name)} onClick={() => cart.toggle({ name: t.name, price: t.price })} name={t.label} small />
                </div>
              </li>
            )
          })}
        </ul>
        {!all && (
          <button type="button" onClick={() => setAll(true)} className="press mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-pine/20 bg-white text-[15px] font-medium text-pine sm:w-auto sm:px-8">
            Show {POPULAR.length - 8} more common tests
          </button>
        )}
      </div>
    </section>
  )
}

/* ---------- #5 services as a carousel ---------- */

const SERVICES = [
  { k: 'kit', t: 'Home sample collection', p: `In 28 states through our partner labs, from 6 am. Free above ${inr(FREE_OVER)}.`, alt: 'A home collection kit laid out on a table.' },
  { k: 'bench', t: 'Pathology lab', p: `${COUNT} blood, urine and special tests, each with a listed price.`, alt: 'Sample tubes in a rack on a lab bench.' },
  { k: 'ecg', t: 'ECG at the centre', p: 'Come to our centre in Gedam Nagar. Message us first to pick a time.', alt: 'An ECG strip beside a stethoscope.' },
  { k: 'paper', t: 'Reports on WhatsApp', p: 'The PDF comes to the WhatsApp number you booked with.', alt: 'A printed report on a table.' },
  { k: 'clinic', t: 'Corporate office, Yavatmal', p: 'Shree Sai Residency, Gedam Nagar. Bookings from all 28 states are handled here.', alt: 'The reception counter of the centre.' },
]

function Services() {
  const track = useRef<HTMLUListElement>(null)
  const [i, setI] = useState(0)
  const go = (d: number) => {
    const el = track.current
    if (!el) return
    const card = el.querySelector('li') as HTMLElement | null
    el.scrollBy({ left: d * ((card?.offsetWidth ?? 300) + 16), behavior: 'smooth' })
  }
  const onScroll = () => {
    const el = track.current
    if (!el) return
    const card = el.querySelector('li') as HTMLElement | null
    setI(Math.round(el.scrollLeft / ((card?.offsetWidth ?? 300) + 16)))
  }
  return (
    <section id="services" aria-labelledby="services-title" className="relative bg-mint py-16 md:py-24">
      <Tag n={5} />
      <div className={wrap}>
        <SectionHead
          title={<span id="services-title">What we do at Healthylife Lab</span>}
          action={
            <div className="flex gap-2">
              <button type="button" onClick={() => go(-1)} aria-label="Previous service" disabled={i === 0} className="press inline-flex size-12 items-center justify-center rounded-full border border-pine/25 text-pine disabled:opacity-35"><span aria-hidden className="icon-[solar--arrow-left-linear] size-5" /></button>
              <button type="button" onClick={() => go(1)} aria-label="Next service" disabled={i >= SERVICES.length - 1} className="press inline-flex size-12 items-center justify-center rounded-full bg-pine text-white disabled:opacity-35"><span aria-hidden className="icon-[solar--arrow-right-linear] size-5" /></button>
            </div>
          }
        />
      </div>
      <ul ref={track} onScroll={onScroll} className="no-scrollbar mx-auto mt-8 flex max-w-[1280px] snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 md:scroll-px-10 md:px-10" aria-label="Services" tabIndex={0}>
        {SERVICES.map((s) => (
          <li key={s.k} className="group w-[82vw] max-w-[380px] shrink-0 snap-start">
            <div className="overflow-hidden rounded-3xl bg-pine/5">
              <img {...img(s.k)} sizes="(min-width: 768px) 380px, 82vw" alt={s.alt} loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
            </div>
            <h3 className="mt-4 font-display text-[22px] font-semibold text-pine">{s.t}</h3>
            <p className="mt-1 text-[15px] leading-relaxed text-ink/70">{s.p}</p>
          </li>
        ))}
      </ul>
      <div className={`${wrap} mt-6 flex justify-center gap-2`} aria-hidden="true">
        {SERVICES.map((s, n) => (
          <span key={s.k} className={`h-1.5 rounded-full transition-all duration-300 ${n === i ? 'w-6 bg-pine' : 'w-1.5 bg-pine/25'}`} />
        ))}
      </div>
    </section>
  )
}

/* ---------- #6 the full rate list: search + the client's concern categories ---------- */

function Finder({ cart, query, setQuery, concern, setConcern }: { cart: Cart; query: string; setQuery: (q: string) => void; concern: string | null; setConcern: (c: string | null) => void }) {
  const ref = useRef<HTMLElement>(null)
  const near = useNear(ref)
  const tests = useTests(near || query !== '' || concern !== null)
  const [shown, setShown] = useState(12)
  const results = useMemo(() => {
    if (!tests) return []
    let r = tests
    const c = CONCERNS.find((x) => x.label === concern)
    if (c) r = r.filter((t) => c.re.test(t.name) && !c.not?.test(t.name))
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    if (words.length) r = r.filter((t) => words.every((w) => t.key.includes(w)))
    // Most booked first, then cheaper (usually the common) tests, so the right one is near the top.
    if (c || words.length) r = [...r].sort((x, y) => (POP_RANK.get(x.name) ?? 99) - (POP_RANK.get(y.name) ?? 99) || x.price - y.price)
    return r
  }, [tests, query, concern])
  const reset = () => setShown(12)
  const list = results.slice(0, shown)
  return (
    <section ref={ref} id="tests" aria-labelledby="tests-title" className="relative bg-grid py-16 md:py-24">
      <Tag n={6} />
      <div className={wrap}>
        <SectionHead title={<span id="tests-title">Search all {COUNT} tests</span>} sub="Type the name from your prescription, or pick what it is for." />

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <div className="flex items-center gap-3 rounded-2xl border border-pine/15 bg-white px-4 focus-within:border-pine">
              <span aria-hidden className="icon-[solar--magnifer-linear] size-5 shrink-0 text-ink/50" />
              <label htmlFor="finder-q" className="sr-only">Search tests</label>
              <input id="finder-q" value={query} onChange={(e) => { setQuery(e.target.value); reset() }} placeholder="e.g. thyroid, HbA1c, vitamin" className="min-h-14 min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-ink/40" />
              {query && <button type="button" onClick={() => { setQuery(''); reset() }} aria-label="Clear search" className="inline-flex size-11 items-center justify-center"><span aria-hidden className="icon-[solar--close-circle-linear] size-5 text-ink/55" /></button>}
            </div>
            <ul className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0" aria-label="Browse by concern">
              {CONCERNS.map((c) => {
                const on = concern === c.label
                return (
                  <li key={c.label} className="shrink-0">
                    <button type="button" aria-pressed={on} onClick={() => { setConcern(on ? null : c.label); reset() }} className={`press min-h-11 rounded-full px-4 text-[14px] font-medium ${on ? 'bg-pine text-white' : 'border border-pine/15 bg-white text-pine hover:border-pine/50'}`}>{c.label}</button>
                  </li>
                )
              })}
            </ul>

            <p className="mt-6 text-[14px] text-ink/60" aria-live="polite">
              {!tests ? 'Loading the rate list…' : results.length === 0 ? 'No test with that name. Send us the prescription on WhatsApp and we will find it.' : `${results.length.toLocaleString('en-IN')} tests${concern ? ` for ${concern.toLowerCase()}` : ''}`}
            </p>
            <ul className="mt-3 grid gap-2">
              {list.map((t) => (
                <li key={t.name} className="flex items-center justify-between gap-4 rounded-2xl border border-pine/10 bg-white px-4 py-3 md:px-5">
                  <span className="min-w-0 text-[15px] leading-snug md:text-[16px]">{t.name}</span>
                  <span className="flex shrink-0 items-center gap-3">
                    <Price price={t.price} size="sm" />
                    <AddButton on={cart.has(t.name)} onClick={() => cart.toggle({ name: t.name, price: t.price })} name={t.name} small />
                  </span>
                </li>
              ))}
            </ul>
            {shown < results.length && (
              <button type="button" onClick={() => setShown((s) => s + 12)} className="press mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full border border-pine/20 bg-white text-[15px] font-medium text-pine sm:w-auto sm:px-8">Show 12 more</button>
            )}
          </div>
          <aside className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-28"><Summary cart={cart} home cta /></div>
          </aside>
        </div>
      </div>
    </section>
  )
}

function Summary({ cart, home, cta }: { cart: Cart; home: boolean; cta?: boolean }) {
  const t = totals(cart.subtotal, home)
  return (
    <div className="rounded-3xl border border-pine/10 bg-white p-6">
      <div className="flex items-baseline justify-between">
        <h3 className="font-display text-[20px] font-semibold text-pine">Your tests</h3>
        {cart.lines.length > 0 && <button type="button" onClick={cart.clear} className="link-grow inline-flex min-h-11 items-center text-[13px] text-ink/60">Clear all</button>}
      </div>
      {cart.lines.length === 0 ? (
        <p className="mt-3 text-[14px] leading-relaxed text-ink/60">Nothing added yet. You can also send us a photo of your prescription.</p>
      ) : (
        <ul className="mt-3 divide-y divide-pine/10">
          {cart.lines.map((l) => (
            <li key={l.name} className="flex items-start justify-between gap-3 py-2.5 text-[14px]">
              <span className="min-w-0">{l.name}</span>
              <span className="flex shrink-0 items-center gap-1 tabular-nums">
                <span className="text-right leading-tight">{inr(l.price)}<s className="block text-[11px] text-ink/45">{inr(mrp(l.price))}</s></span>
                <button type="button" onClick={() => cart.toggle(l)} aria-label={`Remove ${l.name}`} className="-my-2 inline-flex size-11 items-center justify-center"><span aria-hidden className="icon-[solar--close-circle-linear] size-4 text-ink/45" /></button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {cart.lines.length > 0 && (
        <div className="mt-2 border-t border-pine/15 pt-3">
          {home && <p className="flex justify-between text-[14px] text-ink/70"><span>Home collection</span><span>{t.fee ? inr(t.fee) : 'Free'}</span></p>}
          <p className="mt-2 flex items-baseline justify-between"><span className="text-[14px] font-medium">Total</span><span className="font-display text-[30px] font-semibold tabular-nums">{inr(t.total)}</span></p>
          <p className="mt-1 flex justify-between text-[14px] font-semibold text-offer"><span>You save ({OFF}% off MRP)</span><span className="tabular-nums">{inr(saved(cart))}</span></p>
          {home && t.fee > 0 && <p className="mt-1 text-[12px] text-ink/55">Add {inr(FREE_OVER - cart.subtotal)} more for free collection.</p>}
        </div>
      )}
      {cta && <a href="#book" className="press mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-pine text-[15px] font-medium text-white hover:bg-pine-3">Book these tests</a>}
      <p className="mt-3 text-[12px] leading-relaxed text-ink/55">Pay when the sample is taken, at home or at the centre.</p>
    </div>
  )
}

/* ---------- #7 plain copy: preparation facts ---------- */

function Prepare() {
  const items = [
    { i: 'icon-[solar--moon-linear]', t: 'Fasting tests', p: 'Lipid profile and fasting sugar need 10–12 hours without food. Water is fine. Book the 6–8 am slot.' },
    { i: 'icon-[solar--pills-3-linear]', t: 'Your medicines', p: 'Keep taking them unless your doctor says otherwise. Tell the phlebotomist what you take.' },
    { i: 'icon-[solar--cup-hot-linear]', t: 'Sugar after a meal (PP)', p: 'Eat your normal meal and give the sample exactly 2 hours later. Tell us the meal time when you book.' },
    { i: 'icon-[solar--document-text-linear]', t: 'Prescription', p: 'Keep it ready, or send a photo on WhatsApp and we will add the right tests for you.' },
  ]
  return (
    <section id="prepare" aria-labelledby="prepare-title" className="relative bg-white py-16 md:py-24">
      <Tag n={7} />
      <div className={wrap}>
        <SectionHead title={<span id="prepare-title">Before your test</span>} />
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((x) => (
            <li key={x.t} className="rounded-2xl bg-mint/60 p-5">
              <span aria-hidden className={`${x.i} size-7 text-sage`} />
              <h3 className="mt-3 font-display text-[19px] font-semibold text-pine">{x.t}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink/75">{x.p}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------- booking form (#11 mobile: big fields, 16px so phones do not zoom) ---------- */

const HOME_SLOTS = ['6–7 am', '7–8 am', '8–9 am', '9–10 am', '10–11 am']
const CENTRE_SLOTS = ['8–10 am', '10 am–12 pm', '12–2 pm', '2–5 pm', '5–8 pm']
const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const field = 'min-h-12 w-full rounded-xl border border-pine/15 bg-white px-4 py-3 text-[16px] text-ink outline-none transition-colors focus:border-pine'
const fl = 'mb-1.5 block text-[13px] font-medium text-ink/70'

function Book({ cart, place }: { cart: Cart; place: string }) {
  const [mode, setMode] = useState<'home' | 'centre'>('home')
  const [f, setF] = useState({ name: '', age: '', gender: 'Female', phone: '', address: '', city: '', state: place, pincode: '', date: today(), slot: HOME_SLOTS[1], tests: '', notes: '' })
  const [err, setErr] = useState('')
  const [sent, setSent] = useState<'' | 'whatsapp' | 'email' | 'copied'>('')
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }))
  const digits = (k: 'age' | 'phone' | 'pincode', n: number) => (e: React.ChangeEvent<HTMLInputElement>) => setF((s) => ({ ...s, [k]: e.target.value.replace(/\D/g, '').slice(0, n) }))
  const t = totals(cart.subtotal, mode === 'home')
  const pick = (m: 'home' | 'centre') => {
    setMode(m)
    setF((s) => ({ ...s, slot: (m === 'home' ? HOME_SLOTS : CENTRE_SLOTS)[1] }))
  }
  function message() {
    const p = ['Hello Healthylife Lab, I would like to book:', '']
    if (cart.lines.length) {
      cart.lines.forEach((l, i) => p.push(`${i + 1}. ${l.name} — ${inr(l.price)} (MRP ${inr(mrp(l.price))}, ${OFF}% off)`))
      if (mode === 'home') p.push(`Home collection: ${t.fee ? inr(t.fee) : 'Free'}`)
      p.push(`Total: ${inr(t.total)}`, `You save: ${inr(saved(cart))}`)
    }
    if (f.tests.trim()) p.push(cart.lines.length ? `Also: ${f.tests.trim()}` : `Tests: ${f.tests.trim()}`)
    p.push('', `Name: ${f.name.trim()}`, `Age / Gender: ${f.age} yrs · ${f.gender}`, `Mobile: +91 ${f.phone}`)
    const date = new Date(f.date + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
    if (mode === 'home') p.push('', 'Home collection', `Address: ${f.address.trim()}`, `City: ${f.city.trim()}, ${f.state}`, `Pincode: ${f.pincode}`, `Time: ${date}, ${f.slot}`)
    else p.push('', 'Centre visit', `Time: ${date}, ${f.slot}`)
    if (f.notes.trim()) p.push('', `Note: ${f.notes.trim()}`)
    return p.join('\n')
  }
  function validate() {
    if (!cart.lines.length && !f.tests.trim()) return 'Add a test above, or write the test names here.'
    if (!f.name.trim()) return 'Please write the patient’s name.'
    if (!/^\d{1,3}$/.test(f.age)) return 'Please write the patient’s age.'
    if (!/^[6-9]\d{9}$/.test(f.phone)) return 'Please check the mobile number: 10 digits.'
    if (mode === 'home' && f.address.trim().length < 8) return 'Please write the full address for collection.'
    if (mode === 'home' && f.city.trim().length < 2) return 'Please write the city or town.'
    if (mode === 'home' && !/^\d{6}$/.test(f.pincode)) return 'Please write the 6-digit pincode.'
    if (f.date < today()) return 'Please pick today or a later date.'
    return ''
  }
  async function send(c: 'whatsapp' | 'email' | 'copy') {
    const e = validate()
    setErr(e)
    setSent('')
    if (e) return
    const msg = message()
    if (c === 'whatsapp') {
      window.open(whatsappUrl(msg), '_blank', 'noopener,noreferrer')
      setSent('whatsapp')
    } else if (c === 'email') {
      window.location.href = mailtoUrl(`Test booking — ${f.name.trim()}`, msg)
      setSent('email')
    } else {
      try {
        await navigator.clipboard.writeText(msg)
        setSent('copied')
      } catch {
        setErr('Copy did not work on this phone. Please use WhatsApp or email.')
      }
    }
  }
  return (
    <section id="book" aria-labelledby="book-title" className="relative bg-mint py-16 md:py-24">
      <Tag n={11} /><Tag n={20} />
      <div className={wrap}>
        <SectionHead title={<span id="book-title">Book a test</span>} sub="Fill this in and it opens WhatsApp with everything written. Press send there, and we confirm your time." />
        <form className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12" onSubmit={(e) => { e.preventDefault(); send('whatsapp') }} noValidate>
          <div className="space-y-6 rounded-3xl bg-white p-5 md:p-8 lg:col-span-7">
            <fieldset>
              <legend className="font-display text-[18px] font-semibold text-pine">Where should we take the sample?</legend>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {([['home', 'At my home', 'icon-[solar--home-2-linear]'], ['centre', 'At our Yavatmal office', 'icon-[solar--hospital-linear]']] as const).map(([k, l, ic]) => (
                  <button key={k} type="button" aria-pressed={mode === k} onClick={() => pick(k)} className={`press inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl text-[15px] font-medium ${mode === k ? 'bg-pine text-white' : 'border border-pine/15 text-pine'}`}>
                    <span aria-hidden className={`${ic} size-5`} />{l}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="grid gap-4 sm:grid-cols-2">
              <legend className="mb-1 font-display text-[18px] font-semibold text-pine">Patient</legend>
              <label className="sm:col-span-2"><span className={fl}>Full name</span><input className={field} value={f.name} onChange={set('name')} autoComplete="name" /></label>
              <label><span className={fl}>Age</span><input className={field} value={f.age} onChange={digits('age', 3)} inputMode="numeric" /></label>
              <label><span className={fl}>Gender</span><select className={field} value={f.gender} onChange={set('gender')}><option>Female</option><option>Male</option><option>Other</option></select></label>
              <label className="sm:col-span-2"><span className={fl}>Mobile number (WhatsApp)</span><input className={field} value={f.phone} onChange={digits('phone', 10)} inputMode="tel" autoComplete="tel-national" placeholder="10 digits" /></label>
            </fieldset>
            <fieldset className="grid gap-4 sm:grid-cols-2">
              <legend className="mb-1 font-display text-[18px] font-semibold text-pine">{mode === 'home' ? 'Address and time' : 'Time'}</legend>
              {mode === 'home' && (
                <>
                  <label className="sm:col-span-2"><span className={fl}>Address</span><textarea className={`${field} min-h-24`} value={f.address} onChange={set('address')} autoComplete="street-address" /></label>
                  <label><span className={fl}>City or town</span><input className={field} value={f.city} onChange={set('city')} autoComplete="address-level2" /></label>
                  <label><span className={fl}>State</span><select className={field} value={f.state} onChange={set('state')} autoComplete="address-level1">{STATES.map((x) => <option key={x}>{x}</option>)}</select></label>
                  <label><span className={fl}>Pincode</span><input className={field} value={f.pincode} onChange={digits('pincode', 6)} inputMode="numeric" autoComplete="postal-code" /></label>
                </>
              )}
              <label><span className={fl}>Date</span><input className={field} type="date" min={today()} value={f.date} onChange={set('date')} /></label>
              <label className={mode === 'home' ? 'sm:col-span-2' : ''}><span className={fl}>Time</span><select className={field} value={f.slot} onChange={set('slot')}>{(mode === 'home' ? HOME_SLOTS : CENTRE_SLOTS).map((s) => <option key={s}>{s}</option>)}</select></label>
            </fieldset>
            <label className="block"><span className={fl}>{cart.lines.length ? 'Other tests (optional)' : 'Tests you need'}</span><input className={field} value={f.tests} onChange={set('tests')} placeholder="As written on the prescription" /></label>
            <label className="block"><span className={fl}>Note (optional)</span><input className={field} value={f.notes} onChange={set('notes')} placeholder="e.g. my father needs the test too" /></label>
          </div>
          <aside className="lg:col-span-5">
            <div className="space-y-4 lg:sticky lg:top-28">
              <Summary cart={cart} home={mode === 'home'} />
              {err && <p role="alert" className="rounded-2xl border border-blood/30 bg-blood/5 px-4 py-3 text-[14px] text-blood">{err}</p>}
              <button type="submit" className="press inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-whatsapp text-[16px] font-medium text-white">
                <span aria-hidden className="icon-[solar--chat-round-dots-linear] size-5" />Send on WhatsApp
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => send('email')} className="press inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-pine/25 bg-white text-[14px] font-medium text-pine"><span aria-hidden className="icon-[solar--letter-linear] size-4" />Send by email</button>
                <button type="button" onClick={() => send('copy')} className="press inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-pine/25 bg-white text-[14px] font-medium text-pine"><span aria-hidden className="icon-[solar--copy-linear] size-4" />Copy message</button>
              </div>
              <p aria-live="polite" className="text-[14px] text-ink/75">
                {sent === 'whatsapp' && 'WhatsApp is open with your booking. Press send there.'}
                {sent === 'email' && 'Your email app is open with your booking. Press send there.'}
                {sent === 'copied' && `Copied. Paste it to us on WhatsApp (${phoneFmt(CLINIC_PHONES[0])}) or email (${BOOKING_EMAIL}).`}
              </p>
            </div>
          </aside>
        </form>
      </div>
    </section>
  )
}

/* ---------- footer ---------- */

const CONDITIONS = [
  'Results are for the referring doctor to interpret and must be read with your clinical history.',
  'Results can differ between laboratories, and over time for the same person.',
  'An unexpected abnormal result should be confirmed with a repeat test.',
  'Reports are not valid for medico-legal use.',
  'A test may not be done if the sample is too little, haemolysed, clotted, lipemic or of the wrong type.',
  'Some samples are sent to other NABL-accredited laboratories.',
]

function Footer() {
  return (
    <footer className="relative bg-pine pb-28 pt-16 text-white md:pb-12 md:pt-24">
      <div className={wrap}>
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo tone="light" size="lg" animate={false} />
            <p className="mt-5 text-[13px] font-semibold uppercase tracking-[0.12em] text-white/70">Corporate office</p>
            <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-white/85">{CLINIC_ADDRESS}</p>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-white/85">Home collection in 28 states through our partner lab network.</p>
          </div>
          <div className="md:col-span-4">
            <h2 className="font-display text-[22px] font-semibold">Call or message us</h2>
            <ul className="mt-4 space-y-3 text-[15px]">
              <li><a href={whatsappUrl('Hello Healthylife Lab, I have a question.')} target="_blank" rel="noopener noreferrer" className="link-grow inline-flex min-h-11 items-center gap-2"><span aria-hidden className="icon-[solar--chat-round-dots-linear] size-5 text-white/80" />WhatsApp {phoneFmt(CLINIC_PHONES[0])}</a></li>
              <li><a href={`tel:+91${CLINIC_PHONES[1]}`} className="link-grow inline-flex min-h-11 items-center gap-2"><span aria-hidden className="icon-[solar--phone-calling-linear] size-5 text-white/80" />{phoneFmt(CLINIC_PHONES[1])}</a></li>
              <li><a href={`mailto:${BOOKING_EMAIL}`} className="link-grow inline-flex min-h-11 items-center gap-2 break-all"><span aria-hidden className="icon-[solar--letter-linear] size-5 shrink-0 text-white/80" />{BOOKING_EMAIL}</a></li>
            </ul>
          </div>
          <nav aria-label="Footer" className="md:col-span-3">
            <h2 className="font-display text-[22px] font-semibold">On this page</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 text-[15px] md:grid-cols-1">
              {[['Offers', '#offers'], ['Most booked', '#popular'], ['All tests', '#tests'], ['Before your test', '#prepare'], ['Book', '#book']].map(([l, h]) => (
                <li key={h}><a href={h} className="link-grow inline-flex min-h-11 items-center">{l}</a></li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-12 border-t border-white/15 pt-6">
          <h2 className="text-[15px] font-medium text-white">Conditions of reporting</h2>
          <ol className="mt-4 grid list-decimal gap-x-10 gap-y-2 pl-5 text-[14px] leading-relaxed text-white/70 md:grid-cols-2">
            {CONDITIONS.map((c) => <li key={c}>{c}</li>)}
          </ol>
        </div>
        <p className="mt-8 border-t border-white/15 pt-6 text-[13px] text-white/55">© 2026 Healthylife Lab. Corporate office: Yavatmal, Maharashtra. A report is not a diagnosis: please discuss it with your doctor.</p>
      </div>
    </footer>
  )
}

/* ---------- #11 phone action bar ---------- */

function PhoneBar({ cart }: { cart: Cart }) {
  const t = totals(cart.subtotal, true)
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-pine/10 bg-paper/95 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden">
      <Tag n={11} />
      <div className="grid grid-cols-[auto_auto_1fr] gap-2">
        <a href={`tel:+91${CLINIC_PHONES[0]}`} aria-label="Call the lab" className="press inline-flex size-12 items-center justify-center rounded-full border border-pine/20 text-pine"><span aria-hidden className="icon-[solar--phone-calling-linear] size-5" /></a>
        <a href={whatsappUrl('Hello Healthylife Lab, I would like to book a test.')} target="_blank" rel="noopener noreferrer" aria-label="Message the lab on WhatsApp" className="press inline-flex size-12 items-center justify-center rounded-full bg-whatsapp text-white"><span aria-hidden className="icon-[solar--chat-round-dots-linear] size-5" /></a>
        <a href="#book" className="press inline-flex min-h-12 items-center justify-between gap-2 rounded-full bg-pine pl-5 pr-2 text-[15px] font-medium text-white">
          <span>{cart.lines.length ? `${cart.lines.length} test${cart.lines.length > 1 ? 's' : ''} · ${inr(t.total)}` : 'Book a test'}</span>
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-white/15"><span aria-hidden className="icon-[solar--arrow-right-linear] size-5" /></span>
        </a>
      </div>
    </div>
  )
}

export default function App() {
  const reduced = useReducedMotion()
  const cart = useCart()
  const [query, setQuery] = useState('')
  const [concern, setConcern] = useState<string | null>(null)
  const [place, setPlace] = useStateChoice()
  const search = (q: string) => {
    setQuery(q.trim())
    setConcern(null)
    requestAnimationFrame(() => document.getElementById('tests')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }))
  }
  return (
    <>
      <a href="#main" className="sr-only z-[80] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-[14px] focus:font-medium focus:text-pine">Skip to content</a>
      <Header cart={cart} place={place} setPlace={setPlace} onPick={(c) => {
        setConcern(c)
        setQuery('')
        requestAnimationFrame(() => document.getElementById('tests')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }))
      }} />
      <main id="main">
        <Hero onSearch={search} reduced={reduced} place={place} />
        <Offers cart={cart} />
        <Journey reduced={reduced} />
        <Popular cart={cart} onSeeAll={() => search('')} />
        <Services />
        <Finder cart={cart} query={query} setQuery={setQuery} concern={concern} setConcern={setConcern} />
        <Prepare />
        <Book cart={cart} place={place} />
      </main>
      <Footer />
      <PhoneBar cart={cart} />
    </>
  )
}
