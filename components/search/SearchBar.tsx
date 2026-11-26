import { useState } from 'react'
import type { PropertySearchFilter } from '@/types'
import './SearchBar.css'

const LONDON_BOROUGHS = [
  'Barking and Dagenham','Barnet','Bexley','Brent','Bromley','Camden',
  'City of London','Croydon','Ealing','Enfield','Greenwich','Hackney',
  'Hammersmith and Fulham','Haringey','Harrow','Havering','Hillingdon',
  'Hounslow','Islington','Kensington and Chelsea','Kingston upon Thames',
  'Lambeth','Lewisham','Merton','Newham','Redbridge','Richmond upon Thames',
  'Southwark','Sutton','Tower Hamlets','Waltham Forest','Wandsworth','Westminster',
]

const PROPERTY_TYPES = ['Flat','Terraced','Semi-Detached','Detached','Bungalow','Studio','Maisonette']
const PRICE_OPTIONS  = [100_000,200_000,300_000,400_000,500_000,600_000,750_000,1_000_000,1_500_000,2_000_000]
const BED_OPTIONS    = [1,2,3,4,5]

interface Props {
  filter: PropertySearchFilter
  onChange: (filter: PropertySearchFilter) => void
  onSearch: () => void
}

export function SearchBar({ filter, onChange, onSearch }: Props) {
  const [showAdvanced, setShowAdvanced] = useState(false)

  const set = (key: keyof PropertySearchFilter, value: string | number | undefined) =>
    onChange({ ...filter, [key]: value || undefined })

  return (
    <div className="search-bar">
      {/* Main row */}
      <div className="search-bar__main">
        <div className="search-bar__field search-bar__field--grow">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            className="search-bar__input"
            placeholder="Search by area, postcode or keyword..."
            value={filter.keyword ?? ''}
            onChange={e => set('keyword', e.target.value)}
            onKeyDown={e => e.key === 'Enter' && onSearch()}
          />
        </div>

        <select className="search-bar__select" value={filter.listingType ?? ''} onChange={e => set('listingType', e.target.value)}>
          <option value="">Buy or Rent</option>
          <option value="Sale">For Sale</option>
          <option value="Rent">To Rent</option>
        </select>

        <select className="search-bar__select" value={filter.region ?? ''} onChange={e => set('region', e.target.value)}>
          <option value="">Any Borough</option>
          {LONDON_BOROUGHS.map(b => <option key={b} value={b}>{b}</option>)}
        </select>

        <button className="btn btn-primary" onClick={onSearch}>Search</button>

        <button
          className="search-bar__toggle"
          onClick={() => setShowAdvanced(!showAdvanced)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="12" y1="18" x2="12" y2="18" strokeLinecap="round"/></svg>
          Filters
        </button>
      </div>

      {/* Advanced filters */}
      {showAdvanced && (
        <div className="search-bar__advanced">
          <div className="search-bar__adv-grid">
            <div className="form-group">
              <label className="form-label">Property Type</label>
              <select className="form-input form-select" value={filter.propertyType ?? ''} onChange={e => set('propertyType', e.target.value)}>
                <option value="">Any Type</option>
                {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Min Price</label>
              <select className="form-input form-select" value={filter.minPrice ?? ''} onChange={e => set('minPrice', Number(e.target.value))}>
                <option value="">No Min</option>
                {PRICE_OPTIONS.map(p => <option key={p} value={p}>£{(p/1000).toFixed(0)}k</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Max Price</label>
              <select className="form-input form-select" value={filter.maxPrice ?? ''} onChange={e => set('maxPrice', Number(e.target.value))}>
                <option value="">No Max</option>
                {PRICE_OPTIONS.map(p => <option key={p} value={p}>£{(p/1000).toFixed(0)}k</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Min Bedrooms</label>
              <select className="form-input form-select" value={filter.minBedrooms ?? ''} onChange={e => set('minBedrooms', Number(e.target.value))}>
                <option value="">Any</option>
                {BED_OPTIONS.map(b => <option key={b} value={b}>{b}+</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Postcode</label>
              <input className="form-input" placeholder="e.g. SW1A" value={filter.postalCode ?? ''} onChange={e => set('postalCode', e.target.value)} />
            </div>

            <div className="form-group">
              <label className="form-label">Sort By</label>
              <select className="form-input form-select"
                value={`${filter.sortBy ?? 'CreatedAt'}-${filter.sortDirection ?? 'desc'}`}
                onChange={e => {
                  const [sortBy, sortDirection] = e.target.value.split('-')
                  onChange({ ...filter, sortBy, sortDirection: sortDirection as 'asc' | 'desc' })
                }}
              >
                <option value="CreatedAt-desc">Newest First</option>
                <option value="Price-asc">Price: Low to High</option>
                <option value="Price-desc">Price: High to Low</option>
                <option value="Bedrooms-desc">Most Bedrooms</option>
              </select>
            </div>
          </div>

          <div className="search-bar__adv-actions">
            <button className="btn btn-ghost btn-sm" onClick={() => onChange({ countryCode: 'GB' })}>
              Clear All
            </button>
            <button className="btn btn-primary btn-sm" onClick={onSearch}>
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
