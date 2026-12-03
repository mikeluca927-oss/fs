import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'

type Exp = { title: string; firm: string; when: string; status: 'now' | 'incoming' | 'past' }
type Person = { name: string; headline: string; year: number | null; url: string; photo: string; exp?: Exp[]; bio?: string }
type Data = { scholars: Person[]; alumni: Person[] }

const surname = (n: string) => n.replace(/\(.*?\)/g, '').trim().split(/\s+/).pop()!.toLowerCase()
const byName = (a: Person, b: Person) => surname(a.name).localeCompare(surname(b.name)) || a.name.localeCompare(b.name)
const initials = (n: string) => n.replace(/\(.*?\)/g, '').split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase()

/* ---------- Official program content (sc.edu Finance Scholars page) ---------- */
const TIMELINE = [
  { when: 'Before the semester', what: ['Finance Scholars Boot Camp: three days in January on Excel, Bloomberg, CapIQ and problem solving'] },
  { when: 'Spring 2027', what: ['FINA 365 Corporate Financial Analysis (full semester)', 'Practicum 1: Financial Institutions and Capital Markets (first 7 weeks)', 'Practicum 2: Investment Banking (second 7 weeks)'] },
  { when: 'Summer 2027', what: ['Ideally an internship and active networking'] },
  { when: 'Fall 2027', what: ['FINA 469 Investments and FINA 470 Financial Statement Analysis (full semester)', 'Practicum 3: Risk Analysis in Finance and Risk Management (first 7 weeks)', 'Practicum 4: Portfolio Optimization with Python (second 7 weeks)'] },
  { when: 'Spring 2028', what: ['Study abroad or study on campus'] },
  { when: 'Summer 2028', what: ['Finance internship'] },
  { when: 'Fall 2028', what: ['Practicum 5: Public Policy, Ethical, and Philosophical Issues in Finance (second 7 weeks)'] },
]
const RATES = [['Banking', 60], ['Consulting', 20], ['Asset management', 10], ['Other', 10]] as const
const LOGOS: Record<string, string> = {"Goldman Sachs": "logos/goldman-sachs.svg", "Morgan Stanley": "logos/morgan-stanley.svg", "JPMorgan": "logos/jpmorgan.svg", "Evercore": "logos/evercore.svg", "Lazard": "logos/lazard.svg", "Bank of America": "logos/bank-of-america.svg", "Deutsche Bank": "logos/deutsche-bank.svg", "Wells Fargo": "logos/wells-fargo.svg", "Jefferies": "logos/jefferies.svg", "Piper Sandler": "logos/piper-sandler.gif", "William Blair": "logos/william-blair.svg", "Lincoln International": "logos/lincoln-international.png", "Truist": "logos/truist.svg", "Bain": "logos/bain.svg", "Deloitte": "logos/deloitte.svg", "EY": "logos/ey.svg", "KPMG": "logos/kpmg.svg", "FTI Consulting": "logos/fti-consulting.svg", "Bloomberg": "logos/bloomberg.svg", "IBM": "logos/ibm.svg", "Barings": "logos/barings.svg", "Federal Reserve": "logos/federal-reserve.svg", "McKinsey": "logos/mckinsey.svg", "424 Capital": "logos/li-424-capital.jpg", "AEA Investors": "logos/li-aea-investors.jpg", "AMG Resources": "logos/li-amg-resources.jpg", "ATI": "logos/li-ati.jpg", "Accenture": "logos/li-accenture.jpg", "Activate Consulting": "logos/li-activate-consulting.jpg", "AgFirst Farm Credit Bank": "logos/li-agfirst-farm-credit-bank.jpg", "Ameribrands": "logos/li-ameribrands.jpg", "Anheuser-Busch": "logos/li-anheuser-busch.jpg", "Arrow Financial Corporation": "logos/li-arrow-financial-corporation.jpg", "Asana Partners": "logos/li-asana-partners.jpg", "Asenti Diligence Partners": "logos/li-asenti-diligence-partners.jpg", "Atlas Holdings": "logos/li-atlas-holdings.jpg", "BJ's Restaurants": "logos/li-bj-s-restaurants.jpg", "Bain Capital": "logos/li-bain-capital.jpg", "Bayview Asset Management": "logos/li-bayview-asset-management.jpg", "Blackstone": "logos/li-blackstone.jpg", "Boeing": "logos/li-boeing.jpg", "Boston Children's Hospital": "logos/li-boston-children-s-hospital.jpg", "Boston Consulting Group": "logos/li-boston-consulting-group.jpg", "Breakwater": "logos/li-breakwater.jpg", "Brio Real Estate": "logos/li-brio-real-estate.jpg", "CHANEL": "logos/li-chanel.jpg", "Caerus Capital Group": "logos/li-caerus-capital-group.jpg", "Capital One": "logos/li-capital-one.jpg", "Cboe Global Markets": "logos/li-cboe-global-markets.jpg", "Chubb": "logos/li-chubb.jpg", "Cisco": "logos/li-cisco.jpg", "Citizens": "logos/li-citizens.jpg", "Commonwealth Bank": "logos/li-commonwealth-bank.jpg", "Country Walk Consulting": "logos/li-country-walk-consulting.jpg", "Credit Suisse": "logos/li-credit-suisse.jpg", "DCI, Inc.": "logos/li-dci-inc.jpg", "DLA Piper": "logos/li-dla-piper.jpg", "David Wealth Management Group": "logos/li-david-wealth-management-group.jpg", "Dentsply Sirona": "logos/li-dentsply-sirona.jpg", "Ellucian": "logos/li-ellucian.jpg", "Energy Innovation Capital": "logos/li-energy-innovation-capital.jpg", "Federal Reserve Bank of New York": "logos/li-federal-reserve-bank-of-new-york.jpg", "Fifth Third Bank": "logos/li-fifth-third-bank.jpg", "First Citizens Bank": "logos/li-first-citizens-bank.jpg", "First Command Financial Services": "logos/li-first-command-financial-services.jpg", "Five Peaks Capital Group": "logos/li-five-peaks-capital-group.jpg", "Forvis Mazars": "logos/li-forvis-mazars.jpg", "Founders Capital Network": "logos/li-founders-capital-network.jpg", "Frontier Growth": "logos/li-frontier-growth.jpg", "Frost": "logos/li-frost.jpg", "Fund Finance Partners": "logos/li-fund-finance-partners.jpg", "Global Infrastructure Partners": "logos/li-global-infrastructure-partners.jpg", "Google": "logos/li-google.jpg", "Grant Thornton": "logos/li-grant-thornton.jpg", "Grupo SPH": "logos/li-grupo-sph.jpg", "HDH Advisors": "logos/li-hdh-advisors.jpg", "HSBC": "logos/li-hsbc.jpg", "HUB International": "logos/li-hub-international.jpg", "Hg": "logos/li-hg.jpg", "Hillandale Advisors": "logos/li-hillandale-advisors.jpg", "Houlihan Lokey": "logos/li-houlihan-lokey.jpg", "Huntington National Bank": "logos/li-huntington-national-bank.jpg", "ICV Partners": "logos/li-icv-partners.jpg", "IMA Financial Group": "logos/li-ima-financial-group.jpg", "Insight Global": "logos/li-insight-global.jpg", "Invesco": "logos/li-invesco.jpg", "Invest Atlanta": "logos/li-invest-atlanta.jpg", "Joseph J. Blake and Associates": "logos/li-joseph-j-blake-and-associates.jpg", "KKR": "logos/li-kkr.jpg", "Kelso & Company": "logos/li-kelso-company.jpg", "Kroger": "logos/li-kroger.jpg", "L3Harris Technologies": "logos/li-l3harris-technologies.jpg", "LFM Capital": "logos/li-lfm-capital.jpg", "Landmark Properties": "logos/li-landmark-properties.jpg", "Lennox": "logos/li-lennox.jpg", "LinkedIn": "logos/li-linkedin.jpg", "Manulife John Hancock Investments": "logos/li-manulife-john-hancock-investments.jpg", "MarketAxess": "logos/li-marketaxess.jpg", "Merrymeeting Group": "logos/li-merrymeeting-group.jpg", "Mizuho": "logos/li-mizuho.jpg", "Moelis & Company": "logos/li-moelis-company.jpg", "NIBL Equity Partners": "logos/li-nibl-equity-partners.jpg", "New Wood Capital": "logos/li-new-wood-capital.jpg", "Nomura": "logos/li-nomura.jpg", "ORIX Corporation USA": "logos/li-orix-corporation-usa.jpg", "Omega Morgan": "logos/li-omega-morgan.jpg", "Oridian Capital Partners": "logos/li-oridian-capital-partners.jpg", "Outerlands Capital": "logos/li-outerlands-capital.jpg", "PGIM": "logos/li-pgim.jpg", "Paul, Weiss": "logos/li-paul-weiss.jpg", "Plexus Capital": "logos/li-plexus-capital.jpg", "Point72": "logos/li-point72.jpg", "Provariant Equity Partners": "logos/li-provariant-equity-partners.jpg", "PwC": "logos/li-pwc.jpg", "Raymond James": "logos/li-raymond-james.jpg", "Regions Bank": "logos/li-regions-bank.jpg", "RiverGlade Capital": "logos/li-riverglade-capital.jpg", "SC Retirement System Investment Commission": "logos/li-sc-retirement-system-investment-commission.jpg", "SMBC": "logos/li-smbc.jpg", "SS&C Technologies": "logos/li-ss-c-technologies.jpg", "SageGuard Financial Group": "logos/li-sageguard-financial-group.jpg", "Salesforce": "logos/li-salesforce.jpg", "Santander": "logos/li-santander.jpg", "Saratoga Investment Corp.": "logos/li-saratoga-investment-corp.jpg", "Scout Motors": "logos/li-scout-motors.jpg", "Service Logic": "logos/li-service-logic.jpg", "Societe Generale": "logos/li-societe-generale.jpg", "Solum Partners": "logos/li-solum-partners.jpg", "Sonoco": "logos/li-sonoco.jpg", "Starr Private Equity Partners": "logos/li-starr-private-equity-partners.jpg", "Syneos Health": "logos/li-syneos-health.jpg", "Third Coast Capital Advisors": "logos/li-third-coast-capital-advisors.jpg", "Tigbourne Capital": "logos/li-tigbourne-capital.jpg", "Trane Technologies": "logos/li-trane-technologies.jpg", "Trivest Partners": "logos/li-trivest-partners.jpg", "U.S. Department of Health and Human Services": "logos/li-u-s-department-of-health-and-human-services.jpg", "Unilever": "logos/li-unilever.jpg", "VMG Partners": "logos/li-vmg-partners.jpg", "Vinson & Elkins": "logos/li-vinson-elkins.jpg", "WJ Partners": "logos/li-wj-partners.jpg", "Western New York Law Center": "logos/li-western-new-york-law-center.jpg", "Truist Securities": "logos/truist.svg"}
const TIER1 = ['Goldman Sachs', 'Morgan Stanley', 'JPMorgan', 'Evercore', 'Lazard', 'Moelis & Company', 'Blackstone', 'KKR', 'Bain Capital', 'McKinsey', 'Bain', 'Boston Consulting Group', 'Point72', 'Federal Reserve', 'Federal Reserve Bank of New York']
const TIER2 = ['Bank of America', 'Jefferies', 'Deutsche Bank', 'Wells Fargo', 'Houlihan Lokey', 'William Blair', 'Piper Sandler', 'Credit Suisse', 'HSBC', 'Societe Generale', 'Mizuho', 'Nomura', 'Barings', 'PGIM', 'Raymond James', 'Lincoln International', 'Truist', 'Citizens', 'Santander', 'SMBC', 'Kelso & Company', 'AEA Investors', 'Hg', 'Global Infrastructure Partners', 'Invesco', 'Bloomberg', 'Cboe Global Markets', 'MarketAxess', 'Deloitte', 'EY', 'KPMG', 'PwC', 'Accenture', 'FTI Consulting', 'Capital One', 'Fifth Third Bank', 'Regions Bank', 'Huntington National Bank', 'First Citizens Bank', 'IBM', 'Google', 'Cisco', 'Salesforce', 'LinkedIn', 'Boeing', 'Unilever']
const tier = (f: string) => TIER1.includes(f) ? 0 : TIER2.includes(f) ? 1 : 2
const FIRMS = ['Goldman Sachs', 'Morgan Stanley', 'JPMorgan', 'Evercore', 'Lazard', 'Bank of America', 'Deutsche Bank', 'Wells Fargo', 'Jefferies', 'Piper Sandler', 'William Blair', 'Lincoln International', 'Truist', 'McKinsey', 'Bain', 'Deloitte', 'EY', 'KPMG', 'FTI Consulting', 'Bloomberg', 'IBM', 'Barings', 'Federal Reserve']

/* ---------- Pieces ---------- */
function Photo({ p, className = '' }: { p: Person; className?: string }) {
  return p.photo
    ? <img src={p.photo} alt={p.name} loading="lazy" width={640} height={640} className={'block aspect-square w-full object-cover object-top ' + className} />
    : <div className={'aspect-square w-full grid place-items-center bg-mist text-ink/40 font-serif text-4xl ' + className}>{initials(p.name)}</div>
}

const PAGES = [['Home', '#'], ['Scholars', '#scholars'], ['Alumni', '#alumni'], ['Program', '#program'], ['Placements', '#placements']] as const

function Nav({ solid, route, dim }: { solid: boolean; route: string; dim: boolean }) {
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [route])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = '' } }, [open])
  const dark = !solid || open
  return (
    <>
    <div aria-hidden={!open} className={`md:hidden fixed inset-0 z-40 bg-[#0b0909] text-white transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_0%,rgba(115,0,10,.45),transparent_60%)]" />
      <div className="relative h-full flex flex-col px-6 pt-28 pb-10">
        <div className="flex flex-col">
          {[['Home', '#'] as const, ...PAGES.filter(([, h]) => h !== '#')].map(([l, h], i) => {
            const active = route === '/' + h.slice(1) || (h === '#' && route === '/')
            return <a key={h} href={h} onClick={() => setOpen(false)} style={{ transitionDelay: open ? `${80 + i * 45}ms` : '0ms' }}
              className={`py-3 border-b border-white/10 font-serif text-[40px] leading-tight tracking-tight transition-all duration-500 ${open ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'} ${active ? 'text-white' : 'text-white/55'}`}>{l}</a>
          })}
        </div>
        <a href="#apply" onClick={() => setOpen(false)} className="mt-auto flex items-center justify-center gap-2 py-4 bg-white text-ink font-medium rounded-lg">How to apply <ArrowRight className="w-4 h-4" /></a>
      </div>
    </div>
    <nav className={`fixed top-0 left-0 right-0 z-50 px-5 sm:px-10 md:px-14 py-3 sm:py-3.5 flex items-center justify-between transition-colors duration-300 ${open ? '' : solid ? 'bg-white/90 backdrop-blur-md border-b border-gray-200' : dim ? 'bg-[#0b0909]/80 backdrop-blur-md border-b border-white/[0.06]' : ''}`}>
      <a href="#" aria-label="Carolina Finance Scholars home" className="flex items-center">
        <img src={dark ? 'logo-white.png' : 'logo-black.png'} alt="Carolina Finance Scholars" className="h-11 sm:h-12 w-auto" />
      </a>
      <div className="hidden md:flex items-center gap-8">
        {PAGES.map(([l, h]) => {
          const active = route === '/' + h.slice(1) || (h === '#' && route === '/')
          return <a key={h} href={h} aria-current={active ? 'page' : undefined}
            className={`text-sm transition-colors duration-200 ${dark ? (active ? 'text-white' : 'text-white/70 hover:text-white') : (active ? 'text-ink font-medium' : 'text-ink/70 hover:text-ink')}`}>{l}</a>
        })}
      </div>
      <div className="flex items-center gap-2">
        <a href="#apply" className={`hidden sm:inline-block px-5 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 ${dark ? 'bg-white text-ink hover:bg-white/90' : 'bg-ink text-white hover:bg-ink/90'}`}>How to apply</a>
        <button aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className={`md:hidden relative -mr-2 w-11 h-11 grid place-items-center rounded-lg ${dark ? 'text-white' : 'text-ink'}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} /></svg>
        </button>
      </div>
    </nav>
    </>
  )
}

function PageHeader({ title, intro }: { title: string; intro?: string }) {
  return (
    <header className="relative bg-[#0b0909] text-white overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_0%,rgba(115,0,10,.45),transparent_60%)]" />
      <img src="gc-white.png" alt="" aria-hidden="true" className="absolute -right-16 -bottom-24 w-[520px] opacity-[0.05] pointer-events-none" />
      <div className="relative px-6 sm:px-10 md:px-14 pt-36 pb-16 md:pt-44 md:pb-20 max-w-[1400px] mx-auto">
        <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl tracking-tighter leading-[1.05]">{title}</h1>
        {intro && <p className="mt-6 max-w-xl text-white/70 leading-relaxed md:text-lg">{intro}</p>}
      </div>
    </header>
  )
}

function useTicker(n: number, ms = 3200) {
  const [i, setI] = useState(0)
  useEffect(() => { if (n < 2) return; const t = setInterval(() => setI(x => (x + 1) % n), ms); return () => clearInterval(t) }, [n, ms])
  return i
}

function StripLogo({ f }: { f: string }) {
  const src = LOGOS[f]
  if (!src) return null
  return src.includes('/li-')
    ? <img src={src} alt={f} title={f} className="h-11 w-11 object-contain grayscale mix-blend-multiply opacity-70 hover:opacity-100 transition-opacity" />
    : <img src={src} alt={f} title={f} className="h-7 w-auto max-w-[130px] object-contain grayscale opacity-60 hover:opacity-100 transition-opacity" />
}

function Hero({ data }: { data: Data }) {
  const firms = useFirms(data)
  const strip = [...firms.keys()].filter(f => LOGOS[f] && !LOGOS[f].includes('/li-'))
    .sort((a, b) => tier(a) - tier(b) || (firms.get(b)!.length - firms.get(a)!.length)).slice(0, 36)
  const spotlight = useMemo(() => {
    const seen = new Set<string>(); const out: Row[] = []
    const rows = [...firms.entries()].filter(([f]) => tier(f) <= 1 && LOGOS[f]).flatMap(([, r]) => r).filter(r => r.e.status !== 'past' && r.p.photo)
    rows.sort((a, b) => RANK[a.e.status] - RANK[b.e.status] || tier(a.e.firm) - tier(b.e.firm))
    for (const r of rows) if (!seen.has(r.p.url)) { seen.add(r.p.url); out.push(r) }
    for (let i = out.length - 1; i > 0; i--) { const j = (i * 7919) % (i + 1); [out[i], out[j]] = [out[j], out[i]] }
    return out
  }, [firms])
  const k = useTicker(spotlight.length, 3600)
  const r = spotlight[k]
  const label = (e: Exp) => e.status === 'now' ? 'Now at' : e.when === 'Full-time' ? 'Incoming full-time' : `Incoming, ${e.when}`
  return (
    <section className="relative bg-[#0b0909] text-white overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_0%,rgba(115,0,10,.45),transparent_60%)]" />
      <img src="gc-white.png" alt="" aria-hidden="true" className="absolute -left-24 bottom-24 w-[620px] opacity-[0.04] pointer-events-none" />
      <div className="relative px-6 sm:px-10 md:px-14 pt-28 md:pt-40 pb-12 md:pb-24 max-w-[1400px] mx-auto grid lg:grid-cols-[1.2fr_1fr] gap-12 lg:gap-20 items-center">
        <div>
          <div className="flex items-center gap-3 text-sm text-white/60"><span className="w-8 h-px bg-garnet" />Darla Moore School of Business</div>
          <h1 className="mt-7 font-serif text-[56px] sm:text-7xl xl:text-[96px] tracking-tighter leading-[0.98]">Carolina Finance Scholars</h1>
          <p className="mt-6 font-serif text-2xl md:text-3xl text-white/65 tracking-tight">Built for high-trajectory finance careers.</p>
          <div className="mt-12 flex flex-wrap gap-3">
            <a href="#scholars" className="group inline-flex items-center gap-2 px-6 py-3.5 bg-white text-ink text-sm font-medium rounded-lg hover:bg-white/90 transition-colors">Meet the scholars <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" /></a>
            <a href="#placements" className="px-6 py-3.5 border border-white/20 text-white text-sm font-medium rounded-lg hover:bg-white/[0.06] transition-colors">View placements</a>
          </div>
        </div>

        <div className="w-full max-w-[440px] lg:ml-auto space-y-3">
          <div className="bg-white text-ink p-6 sm:p-7 shadow-2xl">
            <div className="text-[13px] font-medium text-garnet">Career placement</div>
            <div className="mt-4 grid grid-cols-2 gap-6">
              <div><div className="font-serif text-6xl tracking-tight leading-none">60%</div><div className="mt-2 text-sm text-ink/60">Banking</div></div>
              <div><div className="font-serif text-6xl tracking-tight leading-none">20%</div><div className="mt-2 text-sm text-ink/60">Consulting</div></div>
            </div>
            <div className="mt-6 flex h-1 bg-gray-200">
              <div className="bg-garnet" style={{ width: '60%' }} /><div className="bg-garnet/55" style={{ width: '20%' }} /><div className="bg-garnet/25" style={{ width: '10%' }} />
            </div>
            <div className="mt-2.5 flex justify-between text-[12px] text-ink/50"><span>Asset management 10%</span><span>Other 10%</span></div>
          </div>

          {r && (
            <button onClick={() => { location.hash = '#placements' }} className="w-full text-left bg-white text-ink p-6 sm:p-7 shadow-2xl group">
              <div className="relative h-[178px]">
                {spotlight.map((x, j) => (
                  <div key={x.p.url} aria-hidden={j !== k} className={`absolute inset-0 transition-all duration-700 ease-out ${j === k ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1.5 pointer-events-none'}`}>
                    <div className="text-[13px] font-medium text-garnet h-5">{label(x.e)}</div>
                    <div className="mt-5 h-12 flex items-center">
                      {LOGOS[x.e.firm].includes('/li-')
                        ? <div className="flex items-center gap-3 min-w-0"><img src={LOGOS[x.e.firm]} alt="" className="h-12 w-12 flex-none object-contain mix-blend-multiply" /><span className="font-serif text-2xl tracking-tight truncate">{x.e.firm}</span></div>
                        : <img src={LOGOS[x.e.firm]} alt={x.e.firm} className="h-9 w-auto max-w-[220px] object-contain object-left" />}
                    </div>
                    <div className="absolute bottom-0 inset-x-0 pt-5 border-t border-gray-100 flex items-center gap-3.5">
                      <img src={x.p.photo} alt="" loading="lazy" className="w-12 h-12 flex-none rounded-full object-cover object-top grayscale group-hover:grayscale-0 transition-[filter] duration-300" />
                      <div className="min-w-0 flex-1">
                        <div className="font-medium truncate">{x.p.name} <span className="text-ink/40 font-normal text-sm">· {x.alum ? 'Alum' : `Class of ${x.p.year}`}</span></div>
                        <div className="text-[13px] text-ink/60 truncate">{cleanTitle(x.e.title) || 'Summer Analyst'}</div>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="absolute top-1.5 right-0 flex gap-1.5">{Array.from({ length: 6 }, (_, j) => <span key={j} className={`w-1.5 h-1.5 rounded-full transition-colors duration-500 ${j === k % 6 ? 'bg-garnet' : 'bg-gray-200'}`} />)}</div>
              </div>
            </button>
          )}
        </div>
      </div>

      <div className="relative bg-white text-ink border-t border-gray-200">
        <div className="px-6 sm:px-10 md:px-14 py-8 max-w-[1400px] mx-auto flex items-center">
          <div className="flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
            <a href="#placements" className="marquee flex w-max items-center gap-14">
              {[...strip, ...strip].map((f, i) => <span key={i} className="flex-none"><StripLogo f={f} /></span>)}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

function SectionHead({ title, children }: { title?: string; children?: React.ReactNode }) {
  return (
    <div className={`flex flex-col md:flex-row md:items-end gap-6 mb-10 md:mb-14 ${title ? 'md:justify-between' : 'md:justify-end'}`}>
      {title && <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl tracking-tight leading-[1.05]">{title}</h2>}
      {children}
    </div>
  )
}

function Scholars({ list, onOpen }: { list: Person[]; onOpen: (p: Person) => void }) {
  const years = useMemo(() => [...new Set(list.map(p => p.year!))].sort((a, b) => b - a), [list])
  const [year, setYear] = useState<number | 'all'>('all')
  const shown = list.filter(p => year === 'all' || p.year === year).sort((a, b) => (b.year! - a.year!) || byName(a, b))
  return (
    <section id="scholars" className="px-6 sm:px-10 md:px-14 py-16 md:py-24 max-w-[1400px] mx-auto">
      <SectionHead>
        <div role="tablist" className="flex flex-wrap gap-1.5">
          {(['all', ...years] as const).map(y => (
            <button key={y} role="tab" aria-selected={year === y} onClick={() => setYear(y)}
              className={`px-4 py-2 text-sm rounded-lg transition-colors duration-200 ${year === y ? 'bg-ink text-white' : 'bg-mist text-ink/70 hover:bg-[#eaeaea]'}`}>
              {y === 'all' ? `All ${list.length}` : y === 2026 ? 'Dec 2026' : `Class of ${y}`}
            </button>
          ))}
        </div>
      </SectionHead>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-5 gap-y-8">
        {shown.map((p, i) => (
          <button key={p.url} onClick={() => onOpen(p)} className="group text-left flex flex-col justify-start self-start w-full rise" style={{ animationDelay: `${Math.min(i * 20, 400)}ms` }}>
            <div className="overflow-hidden bg-mist">
              <Photo p={p} className="grayscale group-hover:grayscale-0 group-hover:scale-[1.03] transition-all duration-500" />
            </div>
            <div className="mt-3 text-[13px] font-medium text-garnet">Class of {p.year}</div>
            <div className="mt-0.5 font-medium leading-snug">{p.name}</div>
          </button>
        ))}
      </div>
    </section>
  )
}

function Alumni({ list }: { list: Person[] }) {
  const [q, setQ] = useState('')
  const f = q.trim().toLowerCase()
  const shown = list.filter(p => !f || (p.name + ' ' + p.headline).toLowerCase().includes(f))
  const groups = new Map<string, Person[]>()
  shown.forEach(p => { const k = p.year ? String(p.year) : 'Year not listed'; groups.set(k, [...(groups.get(k) || []), p]) })
  const keys = [...groups.keys()].sort((a, b) => (a === 'Year not listed' ? 1 : 0) - (b === 'Year not listed' ? 1 : 0) || +b - +a)
  return (
    <section id="alumni" className="bg-mist">
      <div className="px-6 sm:px-10 md:px-14 py-16 md:py-24 max-w-[1400px] mx-auto">
        <SectionHead>
          <input value={q} onChange={e => setQ(e.target.value)} type="search" placeholder="Search by name or firm"
            className="w-full md:w-80 bg-white border border-gray-200 rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-ink/20" />
        </SectionHead>
        {keys.length === 0 && <p className="text-ink/60">No alumni match “{q}”.</p>}
        {keys.map(k => (
          <div key={k} className="grid md:grid-cols-[160px_1fr] gap-4 md:gap-10 py-8 border-t border-gray-300/70">
            <h3 className="font-serif text-3xl tracking-tight">{k}</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5">
              {groups.get(k)!.sort(byName).map(p => (
                <a key={p.url} href={p.url} target="_blank" rel="noopener" className="group flex items-center gap-3.5">
                  <div className="w-12 h-12 flex-none rounded-full overflow-hidden bg-white"><Photo p={p} className="grayscale text-base" /></div>
                  <div className="min-w-0">
                    <div className="font-medium leading-tight group-hover:underline underline-offset-2">{p.name}</div>
                    <div className="text-[13px] text-ink/60 leading-snug line-clamp-2">{p.headline}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Program() {
  return (
    <section id="program" className="px-6 sm:px-10 md:px-14 py-16 md:py-24 max-w-[1400px] mx-auto">
      <SectionHead>
        <div className="max-w-md"><div className="font-serif text-2xl tracking-tight">Class of 2029</div><p className="mt-2 text-ink/70 leading-relaxed">Tentative timeline for the cohort beginning in Spring 2027, as published by the Moore School. Later classes follow the same sequence a year later.</p></div>
      </SectionHead>
      <div className="border-t border-gray-200">
        {TIMELINE.map(t => (
          <div key={t.when} className="grid md:grid-cols-[240px_1fr] gap-2 md:gap-10 py-6 border-b border-gray-200">
            <div className="font-serif text-2xl tracking-tight">{t.when}</div>
            <ul className="space-y-1.5 text-ink/75 leading-relaxed">{t.what.map(w => <li key={w}>{w}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  )
}

const RANK = { now: 0, incoming: 1, past: 2 } as const
type Row = { p: Person; e: Exp; alum: boolean; group: 'working' | 'worked' }

function useFirms(data: Data) {
  return useMemo(() => {
    const m = new Map<string, Map<string, Row>>()
    for (const [list, alum] of [[data.scholars, false], [data.alumni, true]] as const)
      for (const p of list) for (const e of p.exp || []) {
        const byPerson = m.get(e.firm) || new Map<string, Row>()
        const prev = byPerson.get(p.url)
        if (!prev || RANK[e.status] < RANK[prev.e.status])
          byPerson.set(p.url, { p, e, alum, group: e.status === 'past' ? 'worked' : 'working' })
        m.set(e.firm, byPerson)
      }
    const out = new Map<string, Row[]>()
    m.forEach((v, k) => out.set(k, [...v.values()]))
    return out
  }, [data])
}

const whenLabel = (e: Exp) => e.status === 'now' ? 'Current' : e.status === 'incoming' ? (e.when === 'Full-time' ? 'Starting full-time' : `Starting ${e.when}`) : e.when

function cleanTitle(t: string) {
  return t.replace(/^Incoming\s+(Summer\s+)?(20\d\d\s+)?/i, '').replace(/\s*\(return offer\)/i, '').replace(/^Summer 2027 offer$/i, '').trim()
}

function FirmPanel({ name, rows, onClose, onOpen }: { name: string | null; rows: Row[]; onClose: () => void; onOpen: (p: Person) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (name) ref.current?.showModal(); else ref.current?.close() }, [name])
  const groups = ([['working', 'Working there'], ['worked', 'Worked there']] as const).map(([g, label]) => [label, rows.filter(r => r.group === g).sort((a, b) => RANK[a.e.status] - RANK[b.e.status] || byName(a.p, b.p))] as const).filter(([, r]) => r.length)
  return (
    <dialog ref={ref} onClose={onClose} onClick={e => { if (e.target === ref.current) onClose() }} className="p-0 w-[min(680px,94vw)] max-h-[86vh] bg-white text-ink rounded-2xl shadow-2xl overscroll-contain">
      {name && (
        <div className="p-7 md:p-9">
          <div className="flex items-start justify-between gap-6">
            <div className="flex items-center gap-4">
              {LOGOS[name] && <div className="group"><Logo f={name} small /></div>}
              <div>
                <h3 className="font-serif text-3xl tracking-tight leading-tight">{name}</h3>
                <p className="text-sm text-ink/60 mt-1">{rows.length} Finance Scholars</p>
              </div>
            </div>
            <button onClick={onClose} aria-label="Close" className="w-10 h-10 grid place-items-center rounded-lg bg-mist hover:bg-[#eaeaea] text-lg">×</button>
          </div>
          {groups.length === 0 && <p className="mt-8 text-ink/60">No scholars in this directory have listed this firm yet.</p>}
          {groups.map(([label, list]) => (
            <div key={label} className="mt-8">
              <div className="flex items-baseline justify-between mb-2"><div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-garnet">{label}</div><div className="text-[12px] text-ink/40">{list.length}</div></div>
              <div className="divide-y divide-gray-100 border-t border-gray-100">
                {list.map((r, i) => (
                  <button key={i} onClick={() => onOpen(r.p)} className="w-full grid grid-cols-[44px_1fr] sm:grid-cols-[48px_1fr_auto] items-center gap-3.5 sm:gap-4 py-4 text-left text-ink hover:bg-mist/70 px-3 -mx-3 rounded-lg transition-colors">
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden bg-mist"><Photo p={r.p} className="text-sm" /></div>
                    <div className="min-w-0">
                      <div className="text-[15px] font-semibold text-ink leading-tight truncate">{r.p.name}</div>
                      <div className="mt-1 text-[13px] text-ink/60 leading-snug sm:truncate">{cleanTitle(r.e.title) || 'Summer Analyst'}</div>
                      <div className="sm:hidden mt-2 flex items-center gap-2">
                        <span className={`text-[11px] font-medium rounded-full px-2.5 py-0.5 ${r.e.status === 'now' ? 'bg-garnet text-white' : r.e.status === 'incoming' ? 'bg-garnet/10 text-garnet' : 'bg-mist text-ink/60'}`}>{whenLabel(r.e)}</span>
                        <span className="text-[11px] text-ink/45">{r.alum ? 'Alum' : 'Scholar'}{r.p.year ? ` '${String(r.p.year).slice(2)}` : ''}</span>
                      </div>
                    </div>
                    <div className="hidden sm:flex flex-col items-end gap-1.5">
                      <span className={`text-[11px] font-medium rounded-full px-2.5 py-1 whitespace-nowrap ${r.e.status === 'now' ? 'bg-garnet text-white' : r.e.status === 'incoming' ? 'bg-garnet/10 text-garnet' : 'bg-mist text-ink/60'}`}>{whenLabel(r.e)}</span>
                      <span className="text-[11px] text-ink/45 whitespace-nowrap">{r.alum ? 'Alum' : 'Scholar'}{r.p.year ? `, Class of ${r.p.year}` : ''}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </dialog>
  )
}

function Logo({ f, small = false }: { f: string; small?: boolean }) {
  const src = LOGOS[f]
  if (!src) return <span className={`font-serif ${small ? 'text-base' : 'text-sm sm:text-xl'} leading-tight text-center`}>{f}</span>
  const square = src.includes('/li-')
  return <img src={src} alt={f} loading="lazy" className={`${square ? (small ? 'h-10 w-10' : 'h-11 w-11 sm:h-16 sm:w-16') + ' rounded-md mix-blend-multiply' : (small ? 'max-h-8 max-w-[110px]' : 'max-h-7 sm:max-h-12 max-w-full sm:max-w-[160px]')} w-auto object-contain grayscale opacity-85 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300`} />
}

function Placements({ data, onOpen }: { data: Data; onOpen: (p: Person) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  const [firmOpen, setFirmOpen] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const firms = useFirms(data)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: .3 })
    io.observe(el); return () => io.disconnect()
  }, [])
  const count = (f: string) => (firms.get(f) || []).length
  const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, '')
  const all = [...firms.keys()].filter(f => f !== 'University of South Carolina' && count(f) > 0).sort((a, b) => tier(a) - tier(b) || count(b) - count(a) || a.localeCompare(b))
  const offers = data.scholars.flatMap(p => (p.exp || []).filter(e => e.when === 'Summer 2027').map(e => ({ p, e })))
    .sort((a, b) => a.e.firm.localeCompare(b.e.firm) || byName(a.p, b.p))
  const openPerson = (p: Person) => { setFirmOpen(null); setTimeout(() => onOpen(p), 50) }
  return (
    <section id="placements">
      <div className="px-6 sm:px-10 md:px-14 py-16 md:py-24 max-w-[1400px] mx-auto">
        <div ref={ref} className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {RATES.map(([l, v]) => (
            <div key={l} className="bg-mist p-6 md:p-8">
              <div className="font-serif text-5xl md:text-7xl tracking-tight">{v}%</div>
              <div className="mt-2 text-sm text-ink/60">{l}</div>
              <div className="mt-6 h-1 bg-gray-300/70"><div className="h-full bg-garnet transition-[width] duration-[1200ms] ease-out" style={{ width: on ? `${v}%` : 0 }} /></div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-ink/50">Career placement rates as reported by the Moore School.</p>

        <div className="mt-20 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h3 className="font-serif text-4xl tracking-tight">Placements</h3>
          <p className="text-ink/60 max-w-md">Every firm where scholars and alumni have worked, ranked by tier, then by number of scholars. Click a firm to see who worked there.</p>
        </div>
        <div className="mt-8 relative max-w-xl">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search a company, e.g. Goldman Sachs" className="w-full h-12 pl-11 pr-4 rounded-lg border border-gray-200 bg-white text-[15px] placeholder:text-ink/40 focus:outline-none focus:border-ink/40" />
        </div>
        {q.trim() && (() => { const hits = all.filter(f => norm(f).includes(norm(q))); return (
          <p className="mt-3 text-sm text-ink/60">{hits.length ? `${hits.length} firm${hits.length > 1 ? 's' : ''} with Finance Scholars placements` : `No Finance Scholars placements found at "${q.trim()}" yet.`}</p>
        ) })()}
        <div className="mt-6 grid grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
          {all.filter(f => !q.trim() || norm(f).includes(norm(q))).map(f => (
            <button key={f} aria-label={f} title={f} onClick={() => setFirmOpen(f)} className="group relative bg-white border border-gray-200 hover:border-gray-400 hover:shadow-sm transition-all duration-200 h-20 sm:h-28 flex items-center justify-center px-3 sm:px-6 overflow-hidden">
              {count(f) > 0 && <span className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 text-[10px] sm:text-[11px] font-medium bg-mist text-ink/60 rounded-full px-1.5 sm:px-2 py-0.5">{count(f)}</span>}
              <Logo f={f} />
            </button>
          ))}
        </div>

        <div className="mt-20 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h3 className="font-serif text-4xl tracking-tight">Summer 2027 offers</h3>
          <p className="text-ink/60 max-w-md">Current scholars with summer 2027 internships, from their LinkedIn profiles.</p>
        </div>
        <div className="mt-6 grid md:grid-cols-2 gap-x-10 border-t border-gray-200">
          {offers.map(({ p, e }, i) => (
            <button key={i} onClick={() => onOpen(p)} className="flex items-center gap-4 py-4 border-b border-gray-200 text-left group">
              <div className="w-12 h-12 flex-none rounded-full overflow-hidden bg-mist"><Photo p={p} className="grayscale group-hover:grayscale-0 transition-all" /></div>
              <div className="min-w-0 flex-1">
                <div className="font-medium">{p.name} <span className="text-ink/40 font-normal text-sm">· Class of {p.year}</span></div>
                <div className="text-[13px] text-ink/60 truncate">{e.title.replace(/^Incoming (Summer )?2027 /, '').replace(/^Incoming /, '')}</div>
              </div>
              <div className="text-sm font-medium text-right">{e.firm}</div>
            </button>
          ))}
        </div>
      </div>
      <FirmPanel name={firmOpen} rows={firmOpen ? firms.get(firmOpen) || [] : []} onClose={() => setFirmOpen(null)} onOpen={openPerson} />
    </section>
  )
}

function Apply() {
  const steps = [
    ['Send your materials', 'Email a resume, a one-page statement explaining why you should be admitted, and your transcript to financescholars@moore.sc.edu.'],
    ['Interview on campus', 'Finance faculty review applications and invite candidates to interview with faculty and current Finance Scholars.'],
    ['Interview with an alum', 'A smaller group interviews virtually with an alumnus. About 30 students are selected for the January start.'],
  ]
  return (
    <section id="apply" className="px-6 sm:px-10 md:px-14 py-16 md:py-24 max-w-[1400px] mx-auto">
      <div className="bg-ink text-white p-8 md:p-12 mb-12 grid md:grid-cols-[1fr_auto] gap-6 items-center">
        <div>
          <div className="text-white/60 text-sm">Next application round</div>
          <div className="mt-2 font-serif text-3xl md:text-5xl tracking-tight">Fall 2027, for the Class of 2030</div>
          <p className="mt-4 text-white/70 max-w-2xl leading-relaxed">Current freshmen apply in the second half of the fall 2027 semester to start the program in January 2028.</p>
        </div>
        <a href="https://sc.edu/study/colleges_schools/moore/study/finance/finance_scholars.php" target="_blank" rel="noopener" className="group inline-flex items-center gap-2 px-6 py-3.5 bg-white text-ink text-sm font-medium rounded-lg hover:bg-white/90 transition-colors duration-200 whitespace-nowrap">Official page <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" /></a>
      </div>
      <SectionHead>
        <p className="max-w-md text-ink/70 leading-relaxed">Applicants must have completed FINA 363 by January and plan to take all courses required for the finance major. The process runs in the second half of the fall semester.</p>
      </SectionHead>
      <div className="grid md:grid-cols-3 gap-3">
        {steps.map(([t, d], i) => (
          <div key={t} className="bg-mist p-7 md:p-9">
            <div className="text-sm text-ink/40">0{i + 1}</div>
            <h3 className="mt-6 font-serif text-2xl tracking-tight">{t}</h3>
            <p className="mt-3 text-ink/70 leading-relaxed text-[15px]">{d}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-t border-gray-200 pt-8">
        <p className="text-ink/70 max-w-xl">This year's round for the Class of 2029 closed October 20, 2026, with final decisions expected by December 16, 2026. Watch the official page for next year's exact deadline.</p>
        <a href="mailto:financescholars@moore.sc.edu" className="group inline-flex items-center gap-2 px-6 py-3.5 bg-ink text-white text-sm font-medium rounded-lg hover:bg-ink/90 transition-colors duration-200">
          financescholars@moore.sc.edu <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
        </a>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="bg-[#0b0909] text-white/60 text-sm">
      <div className="px-6 sm:px-10 md:px-14 py-16 max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between gap-12">
        <div>
          <img src="logo-white.png" alt="Carolina Finance Scholars" className="w-44 sm:w-56 h-auto" />
          <p className="mt-6 max-w-xs leading-relaxed">Built by Carolina Finance Scholars. Not an official University of South Carolina website.</p>
        </div>
        <div className="grid grid-cols-1 sm:flex gap-10 sm:gap-16">
          <div className="grid grid-cols-2 sm:block gap-x-6 gap-y-2.5 sm:space-y-2.5">
            <div className="col-span-2 text-white font-medium mb-1 sm:mb-3">Site</div>
            {[['Scholars', '#scholars'], ['Alumni', '#alumni'], ['Program', '#program'], ['Placements', '#placements'], ['Apply', '#apply']].map(([l, h]) => <a key={h} href={h} className="block hover:text-white transition-colors">{l}</a>)}
          </div>
          <div className="space-y-2.5">
            <div className="text-white font-medium mb-3">Contact</div>
            <a href="mailto:financescholars@moore.sc.edu" className="block hover:text-white transition-colors">financescholars@moore.sc.edu</a>
            <a href="mailto:brandon.mendez@moore.sc.edu" className="block hover:text-white transition-colors">Brandon Mendez<span className="hidden sm:inline"> · </span><br className="sm:hidden" />brandon.mendez@moore.sc.edu</a>
            <a href="https://sc.edu/study/colleges_schools/moore/study/finance/finance_scholars.php" target="_blank" rel="noopener" className="block hover:text-white transition-colors">Official program page</a>
            <a href="https://www.linkedin.com/groups/17769002/" target="_blank" rel="noopener" className="block hover:text-white transition-colors">LinkedIn group</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

function Profile({ p, onClose }: { p: Person | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (p) ref.current?.showModal(); else ref.current?.close() }, [p])
  return (
    <dialog ref={ref} onClose={onClose} onClick={e => { if (e.target === ref.current) onClose() }} className="p-0 w-[min(440px,92vw)] max-h-[90vh] bg-white text-ink rounded-2xl shadow-2xl">
      {p && (
        <div>
          <div className="h-[260px] sm:h-[300px] overflow-hidden"><Photo p={p} className="!aspect-auto h-full !object-[center_22%]" /></div>
          <div className="p-7">
            <div className="text-[13px] font-medium text-garnet">{p.year ? `Class of ${p.year}` : "Alum"}</div>
            <h3 className="mt-1 font-serif text-3xl tracking-tight">{p.name}</h3>
            {(p.bio || p.headline) && <p className="mt-3 text-ink/75 leading-relaxed text-[15px]">{p.bio || p.headline}</p>}
            {!!p.exp?.length && (
              <ul className="mt-5 border-t border-gray-100 divide-y divide-gray-100">
                {p.exp.map((e, i) => (
                  <li key={i} className="py-2.5 flex justify-between gap-4 text-sm">
                    <span><span className="font-semibold text-ink">{e.firm}</span><span className="block text-ink/60 text-[13px] leading-snug">{cleanTitle(e.title) || (e.status === 'incoming' ? 'Summer Analyst' : '')}</span></span>
                    <span className="text-ink/45 text-[12px] whitespace-nowrap">{e.when}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 flex gap-2">
              <a href={p.url} target="_blank" rel="noopener" className="group inline-flex items-center gap-2 px-5 py-3 bg-ink text-white text-sm font-medium rounded-lg hover:bg-ink/90 transition-colors duration-200">View LinkedIn <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" /></a>
              <button onClick={onClose} className="px-5 py-3 bg-mist text-sm font-medium rounded-lg hover:bg-[#eaeaea] transition-colors">Close</button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}

function Home({ data }: { data: Data }) {
  const best = (p: Person) => (p.exp || []).filter(e => e.firm !== 'University of South Carolina')
    .map(e => ({ e, s: tier(e.firm) * 3 + (e.status === 'past' ? 1 : 0) })).sort((a, b) => a.s - b.s)[0]
  const recent = data.scholars.filter(p => p.photo && p.year === 2028 && best(p))
    .sort((a, b) => best(a)!.s - best(b)!.s || a.year! - b.year! || byName(a, b)).slice(0, 10)
  const cards = [
    ['Program', 'Boot camp, advanced sections of FINA 365, 469 and 470, and five 1-credit practicums.', '#program'],
    ['Placements', 'Banking, consulting and asset management, with recent placements across the Street.', '#placements'],
    ['Alumni', 'Program graduates by class year, with where they work now.', '#alumni'],
  ]
  return (
    <>
      <Hero data={data} />
      <section className="px-6 sm:px-10 md:px-14 py-20 md:py-28 max-w-[1400px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div><h2 className="font-serif text-4xl sm:text-5xl md:text-6xl tracking-tight leading-[1.05]">Featured scholars</h2><p className="mt-3 text-ink/60">Top placements from the Class of 2028.</p></div>
          <a href="#scholars" className="group inline-flex items-center gap-2 text-sm font-medium">See all {data.scholars.length} scholars <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" /></a>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {recent.map(p => (
            <a key={p.url} href="#scholars" className="group flex flex-col self-start">
              <div className="overflow-hidden bg-mist"><Photo p={p} className="grayscale group-hover:grayscale-0 transition-all duration-500" /></div>
              <div className="mt-2.5 text-[13px] font-medium text-garnet">Class of {p.year}</div>
              <div className="font-medium leading-snug">{p.name}</div>
              <div className="mt-0.5 text-[13px] text-ink/55 leading-snug">{best(p)!.e.status === 'past' ? 'Interned at ' : best(p)!.e.status === 'now' ? '' : 'Incoming, '}{best(p)!.e.firm}</div>
            </a>
          ))}
        </div>
      </section>
      <section className="bg-mist">
        <div className="px-6 sm:px-10 md:px-14 py-20 md:py-28 max-w-[1400px] mx-auto grid md:grid-cols-3 gap-3">
          {cards.map(([t, d, h]) => (
            <a key={t} href={h} className="group bg-white p-8 md:p-10 flex flex-col min-h-[240px] hover:shadow-sm transition-shadow">
              <h3 className="font-serif text-3xl tracking-tight">{t}</h3>
              <p className="mt-3 text-ink/70 leading-relaxed">{d}</p>
              <span className="mt-auto pt-8 inline-flex items-center gap-2 text-sm font-medium">Open <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-gray-700 group-hover:translate-x-0.5 transition-all duration-200" /></span>
            </a>
          ))}
        </div>
      </section>
    </>
  )
}

const useRoute = () => {
  const get = () => '/' + location.hash.replace(/^#\/?/, '').split('?')[0]
  const [r, setR] = useState(get)
  useEffect(() => { const on = () => { setR(get()); window.scrollTo(0, 0) }; addEventListener('hashchange', on); return () => removeEventListener('hashchange', on) }, [])
  return r
}

let introSeen = false
function Intro({ ready }: { ready: boolean }) {
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const [phase, setPhase] = useState<'show' | 'out' | 'gone'>(() => introSeen || reduce ? 'gone' : 'show')
  const [minDone, setMinDone] = useState(false)
  useEffect(() => { const t = setTimeout(() => setMinDone(true), 1500); return () => clearTimeout(t) }, [])
  useEffect(() => {
    if (phase !== 'show' || !ready || !minDone) return
    introSeen = true
    setPhase('out')
  }, [ready, minDone, phase])
  useEffect(() => {
    if (phase !== 'out') return
    const t = setTimeout(() => setPhase('gone'), 900)
    return () => clearTimeout(t)
  }, [phase])
  useEffect(() => { document.documentElement.style.overflow = phase === 'gone' ? '' : 'hidden' }, [phase])
  if (phase === 'gone') return null
  return (
    <div aria-hidden="true" className={`fixed inset-0 z-[100] grid place-items-center bg-[#0b0909] transition-opacity duration-[900ms] ease-out ${phase === 'out' ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(115,0,10,.35),transparent_60%)]" />
      <div className={`relative flex flex-col items-center transition-transform duration-[900ms] ease-out ${phase === 'out' ? 'scale-[1.04]' : 'scale-100'}`}>
        <img src="logo-white.png" alt="" className="intro-logo w-[min(320px,62vw)] h-auto" />
        <div className="intro-line mt-8 h-px bg-white/35" />
      </div>
    </div>
  )
}

function Site({ onReady }: { onReady: () => void }) {
  const [data, setData] = useState<Data | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const [dim, setDim] = useState(false)
  const [open, setOpen] = useState<Person | null>(null)
  const route = useRoute()
  useEffect(() => { fetch('data.json').then(r => r.json()).then(d => { setData(d); onReady() }) }, [])
  useEffect(() => {
    const on = () => { setScrolled(window.scrollY > (route === '/' ? window.innerHeight * 0.95 : 220)); setDim(window.scrollY > 20) }
    on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on)
  }, [route])
  useEffect(() => {
    const t: Record<string, string> = { '/scholars': 'Scholars', '/alumni': 'Alumni', '/program': 'Program', '/placements': 'Placements', '/apply': 'Apply' }
    document.title = t[route] ? `${t[route]} | Carolina Finance Scholars` : 'Carolina Finance Scholars'
  }, [route])
  if (!data) return <div className="min-h-screen bg-[#0b0909]" />
  let page: React.ReactNode
  switch (route) {
    case '/scholars': page = <><PageHeader title="The Scholars." intro={`${data.scholars.length} current Carolina Finance Scholars. Click anyone to see their profile.`} /><Scholars list={data.scholars} onOpen={setOpen} /></>; break
    case '/alumni': page = <><PageHeader title="Alumni." intro="Program graduates, grouped by the year they graduated from USC." /><Alumni list={data.alumni} /></>; break
    case '/program': page = <><PageHeader title="The program." intro="Advanced coursework, data source instruction, live case studies with industry partners, career management training and alumni networking." /><Program /></>; break
    case '/placements': page = <><PageHeader title="Placements." intro="Where Finance Scholars intern and start their careers, firm by firm." /><Placements data={data} onOpen={setOpen} /></>; break
    case '/apply': page = <><PageHeader title="How to apply." intro="The next round is fall 2027, for the Class of 2030. The program admits about 30 students each year and is rigorous and highly competitive." /><Apply /></>; break
    default: page = <Home data={data} />
  }
  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      <Nav solid={scrolled} route={route} dim={dim} />
      <main key={route}>{page}</main>
      <Footer />
      <Profile p={open} onClose={() => setOpen(null)} />
    </div>
  )
}

export default function App() {
  const [ready, setReady] = useState(false)
  return <><Intro ready={ready} /><Site onReady={() => setReady(true)} /></>
}
