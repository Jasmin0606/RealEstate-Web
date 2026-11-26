import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { propertiesApi } from '@/api/services'
import { PropertyCard } from '@/components/property/PropertyCard'
import { SearchBar } from '@/components/search/SearchBar'
import type { PropertySearchFilter, PaginationParams } from '@/types'
import './PropertiesPage.css'

export function PropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [pagination, setPagination] = useState<PaginationParams>({ page: 1, pageSize: 12 })

  const [filter, setFilter] = useState<PropertySearchFilter>({
    countryCode:  'GB',
    keyword:      searchParams.get('keyword')     ?? undefined,
    region:       searchParams.get('region')      ?? undefined,
    listingType:  searchParams.get('listingType') ?? undefined,
    sortBy:       'CreatedAt',
    sortDirection:'desc',
  })

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['properties', filter, pagination],
    queryFn:  () => propertiesApi.search(filter, pagination),
    placeholderData: prev => prev,
  })

  // Sync URL params → filter
  useEffect(() => {
    const keyword    = searchParams.get('keyword')     ?? undefined
    const region     = searchParams.get('region')      ?? undefined
    const listingType= searchParams.get('listingType') ?? undefined
    setFilter(f => ({ ...f, keyword, region, listingType }))
  }, [searchParams])

  const handleSearch = () => {
    setPagination(p => ({ ...p, page: 1 }))
    const params = new URLSearchParams()
    if (filter.keyword)     params.set('keyword',     filter.keyword)
    if (filter.region)      params.set('region',      filter.region)
    if (filter.listingType) params.set('listingType', filter.listingType)
    setSearchParams(params)
  }

  return (
    <div className="page properties-page">
      <div className="container">
        {/* Header */}
        <div className="properties-page__header">
          <div>
            <h1 className="properties-page__title">
              {filter.listingType === 'Rent' ? 'Properties to Rent' : 'Properties for Sale'}
            </h1>
            {filter.region && <p className="properties-page__subtitle">in {filter.region}</p>}
          </div>
          {data && (
            <p className="properties-page__count">
              {data.totalCount.toLocaleString()} {data.totalCount === 1 ? 'property' : 'properties'} found
            </p>
          )}
        </div>

        {/* Search bar */}
        <div className="properties-page__search">
          <SearchBar filter={filter} onChange={setFilter} onSearch={handleSearch} />
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="page-loader">
            <div className="spinner spinner--lg" />
          </div>
        ) : data?.items.length === 0 ? (
          <div className="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
            <h3>No properties found</h3>
            <p>Try adjusting your search filters</p>
          </div>
        ) : (
          <div className={`properties-page__grid ${isFetching ? 'properties-page__grid--loading' : ''}`}>
            {data?.items.map((p, i) => (
              <div key={p.id} className="fade-up" style={{ animationDelay: `${i * 40}ms` }}>
                <PropertyCard property={p} />
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="properties-page__pagination">
            <button
              className="btn btn-outline btn-sm"
              disabled={!data.hasPreviousPage}
              onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
            >
              ← Previous
            </button>
            <span className="properties-page__page-info">
              Page {data.page} of {data.totalPages}
            </span>
            <button
              className="btn btn-outline btn-sm"
              disabled={!data.hasNextPage}
              onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
