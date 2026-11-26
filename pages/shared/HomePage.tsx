import { useState } from 'react'
import { useAuthStore } from '@/context/authStore'
import { useNavigate } from 'react-router-dom'
import type { PropertySearchFilter } from '@/types'
import './HomePage.css'

const QUICK_SEARCHES = [
  { label: 'Kensington & Chelsea', region: 'Kensington and Chelsea' },
  { label: 'Islington',            region: 'Islington' },
  { label: 'Hackney',              region: 'Hackney' },
  { label: 'Westminster',          region: 'Westminster' },
  { label: 'Southwark',            region: 'Southwark' },
  { label: 'Camden',               region: 'Camden' },
]

const STATS = [
  { value: '12,400+', label: 'Properties Listed' },
  { value: '33',      label: 'London Boroughs' },
  { value: '4,200+',  label: 'Happy Clients' },
  { value: '£1.2bn',  label: 'Properties Sold' },
]

export function HomePage() {
  const navigate  = useNavigate()
  const { isAuthenticated, user } = useAuthStore()
  const isSeller = user?.role === 'Seller' || user?.role === 'Both'
  const [keyword, setKeyword] = useState('')

  const search = (overrides: Partial<PropertySearchFilter> = {}) => {
    const params = new URLSearchParams()
    if (keyword)            params.set('keyword', keyword)
    if (overrides.region)   params.set('region', overrides.region)
    if (overrides.listingType) params.set('listingType', overrides.listingType)
    navigate(`/properties?${params.toString()}`)
  }

  return (
    <div className="home">
      {/* Hero */}
      <section className="home__hero">
        <div className="home__hero-bg" />
        <div className="container home__hero-inner">
          <div className="home__hero-content fade-up">
            <p className="home__hero-eyebrow">London's Premium Property Marketplace</p>
            <h1 className="home__hero-title">
              Find your place<br />
              <em>in the city</em>
            </h1>
            <p className="home__hero-sub">
              Exclusive listings across all 33 London boroughs. AI-powered valuations.
              Direct communication with sellers.
            </p>

            {/* Search */}
            <div className="home__search">
              <div className="home__search-input-wrap">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input
                  className="home__search-input"
                  placeholder="Borough, postcode, or street..."
                  value={keyword}
                  onChange={e => setKeyword(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && search()}
                />
              </div>
              <div className="home__search-actions">
                <button className="btn btn-primary btn-lg" onClick={() => search()}>Buy</button>
                <button className="btn btn-outline btn-lg" onClick={() => search({ listingType: 'Rent' })}>Rent</button>
              </div>
            </div>

            {/* Quick searches */}
            <div className="home__quick">
              <span className="home__quick-label">Popular:</span>
              {QUICK_SEARCHES.map(q => (
                <button key={q.region} className="home__quick-btn" onClick={() => search({ region: q.region })}>
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="home__stats">
        <div className="container">
          <div className="home__stats-grid">
            {STATS.map(s => (
              <div key={s.label} className="home__stat">
                <div className="home__stat-value">{s.value}</div>
                <div className="home__stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Estatly */}
      <section className="section home__features">
        <div className="container">
          <div className="home__features-header">
            <p className="home__section-eyebrow">Why Estatly</p>
            <h2>A smarter way to find London property</h2>
          </div>
          <div className="grid-3 home__features-grid">
            {[
              {
                icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>,
                title: 'AI Price Insights',
                desc: 'Every listing includes an AI-powered market valuation so you always know what a property is truly worth.',
              },
              {
                icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
                title: 'Direct Messaging',
                desc: 'Chat directly with sellers and buyers. No middlemen, no delays — real-time conversations built in.',
              },
              {
                icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
                title: 'All 33 Boroughs',
                desc: 'From Zone 1 luxury to Zone 6 family homes — comprehensive coverage across every London borough.',
              },
            ].map(f => (
              <div key={f.title} className="home__feature-card">
                <div className="home__feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="home__cta">
        <div className="container home__cta-inner">
          <div className="home__cta-content">
            <p className="home__section-eyebrow home__section-eyebrow--light">For Sellers</p>
            <h2>List your property with confidence</h2>
            <p>Get an AI price suggestion, reach thousands of buyers, and communicate directly — all in one place.</p>
            <button className="btn btn-gold btn-lg" onClick={() => isAuthenticated && isSeller ? navigate('/seller/create') : navigate('/register', { state: { intendSeller: true } })}>
              List Your Property
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="home__footer">
        <div className="container home__footer-inner">
          <div className="home__footer-logo">
            <span>Estatly</span>
            <span className="home__logo-dot" />
          </div>
          <p className="home__footer-copy">© {new Date().getFullYear()} Estatly. London's premium property marketplace.</p>
        </div>
      </footer>
    </div>
  )
}
