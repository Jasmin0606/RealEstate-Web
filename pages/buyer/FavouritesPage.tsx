import { useQuery, useQueryClient } from '@tanstack/react-query'
import { propertiesApi } from '@/api/services'
import { PropertyCard } from '@/components/property/PropertyCard'
import { Link } from 'react-router-dom'

export function FavouritesPage() {
  const queryClient = useQueryClient()

  const { data: properties, isLoading } = useQuery({
    queryKey: ['favourites'],
    queryFn:  propertiesApi.getFavourites,
  })

  const handleToggle = (id: string, isFav: boolean) => {
    if (!isFav) {
      // Removed from favourites — update the list immediately
      queryClient.setQueryData<typeof properties>(
        ['favourites'],
        prev => prev?.filter(p => p.id !== id)
      )
    }
  }

  return (
    <div className="page" style={{ paddingTop: 'calc(var(--nav-h) + 40px)', paddingBottom: '80px' }}>
      <div className="container">
        <div style={{ marginBottom: '32px' }}>
          <h1>Saved Properties</h1>
          <p style={{ color: 'var(--c-muted)', marginTop: '8px' }}>
            {properties?.length ?? 0} saved {properties?.length === 1 ? 'property' : 'properties'}
          </p>
        </div>

        {isLoading ? (
          <div className="page-loader"><div className="spinner spinner--lg" /></div>
        ) : properties?.length === 0 ? (
          <div className="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
            <h3>No saved properties</h3>
            <p>Browse properties and tap the heart icon to save them here</p>
            <Link to="/properties" className="btn btn-primary">Browse Properties</Link>
          </div>
        ) : (
          <div className="grid-3">
            {properties?.map(p => (
              <PropertyCard
                key={p.id}
                property={p}
                isFavourited={true}
                onFavouriteToggle={handleToggle}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
