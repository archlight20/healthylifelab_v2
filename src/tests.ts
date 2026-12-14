import { useCallback, useEffect, useState } from 'react'

export type Test = { name: string; price: number; key: string }

export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')

/* Change #14: every rate-list price is shown as 30% off an MRP. The MRP is chosen so that 30% off it
   gives back the rate-list price exactly (₹399 → MRP ₹570), so what the patient pays does not change. */
export const OFF = 30
export const mrp = (price: number) => Math.round(price / (1 - OFF / 100))
export const FREE_OVER = 500
export const HOME_FEE = 99

/* Change #10 (speed): the 3,028-test list is its own file, fetched only when it is needed
   (the finder comes near, or someone searches), so the first screen loads without it. */
let cache: Promise<Test[]> | null = null
export function loadTests() {
  cache ??= import('./rateList.json').then((m) =>
    (m.default as [string, number][]).map(([name, price]) => ({ name, price, key: name.toLowerCase() })),
  )
  return cache
}
export function useTests(wanted: boolean) {
  const [tests, setTests] = useState<Test[] | null>(null)
  useEffect(() => {
    if (!wanted || tests) return
    let live = true
    loadTests().then((t) => live && setTests(t))
    return () => {
      live = false
    }
  }, [wanted, tests])
  return tests
}

/* Change #6: browse by concern. The words are the client's own ("Vast menu of tests" on their report). */
export const CONCERNS: { label: string; re: RegExp; not?: RegExp }[] = [
  { label: 'Diabetes', re: /glucose|\bsugar|hba1c|insulin|c-peptide|\bgtt\b|fructosamine/i, not: /allerg|body fluid|synovial|csf/i },
  { label: 'Thyroid', re: /thyroid|\btsh\b|\bt3\b|\bt4\b|\bft3\b|\bft4\b|\btpo\b|thyroglobulin/i, not: /parathyroid|parathormone/i },
  { label: 'Heart', re: /lipid|cholesterol|troponin|cardiac|ck-?mb|homocysteine|apolipo|\bbnp\b|lp ?\(a\)|hscrp/i },
  { label: 'Liver', re: /liver|\blft\b|sgot|sgpt|bilirubin|alkaline phosphatase|\bggt\b|hepatitis|hbsag|albumin/i },
  { label: 'Kidney', re: /kidney|\bkft\b|creatinine|\burea\b|uric acid|microalbumin|electrolyte|cystatin/i },
  { label: 'Anemia', re: /hemogram|blood count|ha?emoglobin|\biron\b|ferritin|\bb12\b|folate|folic|reticulocyte|peripheral smear/i },
  { label: 'Vitamin', re: /vitamin/i },
  { label: 'Fever', re: /fever|dengue|malaria|widal|typhoid|chikungunya|\bcrp\b|\besr\b|procalcitonin|blood culture/i },
  { label: 'Infections', re: /culture|\bhiv\b|hbsag|\bhcv\b|vdrl|\bafb\b|tuberculosis|\btb\b|covid|influenza|scrub typhus|leptospira/i },
  { label: 'Hormone', re: /hormone|testosterone|estradiol|prolactin|\blh\b|\bfsh\b|cortisol|progesterone|\bamh\b|dhea|insulin/i, not: /allerg/i },
  { label: 'Pregnancy', re: /beta ?hcg|\bhcg\b|pregnan|double marker|triple marker|quadruple|torch|prenatal|\bnipt\b/i },
  { label: 'Infertility', re: /\bamh\b|semen|sperm|infertil|prolactin|\bfsh\b|\blh\b/i },
  { label: 'Allergy', re: /allerg|\bige\b/i },
  { label: 'Cancer', re: /cancer|tumou?r|\bpsa\b|\bcea\b|ca[- ]?125|ca[- ]?19|ca[- ]?15|\bafp\b|oncosense/i },
  { label: 'Metabolic Disorders', re: /metabolic|newborn|amino acid|organic acid|g6pd|lysosomal/i },
  { label: 'Preventive Packages', re: /package|swasthya mitra|panel basic|advance panel|gym health/i },
]

/* The request: tests picked from the site, kept on this device until it is sent. */
export type Line = { name: string; price: number }
export function useCart() {
  const [lines, setLines] = useState<Line[]>(() => {
    try {
      const v = JSON.parse(localStorage.getItem('hl2-cart') || '[]')
      return Array.isArray(v) ? v.filter((x) => x && typeof x.name === 'string' && typeof x.price === 'number') : []
    } catch {
      return []
    }
  })
  useEffect(() => {
    localStorage.setItem('hl2-cart', JSON.stringify(lines))
  }, [lines])
  const has = useCallback((name: string) => lines.some((l) => l.name === name), [lines])
  const toggle = useCallback((l: Line) => setLines((s) => (s.some((x) => x.name === l.name) ? s.filter((x) => x.name !== l.name) : [...s, l])), [])
  const subtotal = lines.reduce((s, l) => s + l.price, 0)
  return { lines, has, toggle, clear: () => setLines([]), subtotal }
}
export type Cart = ReturnType<typeof useCart>

export function totals(subtotal: number, home: boolean) {
  const fee = home && subtotal > 0 && subtotal < FREE_OVER ? HOME_FEE : 0
  return { fee, total: subtotal + fee }
}
