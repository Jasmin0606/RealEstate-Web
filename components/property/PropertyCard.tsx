import { Link } from 'react-router-dom'
import type { PropertySummaryDto } from '@/types'
import { formatPrice, timeAgo, cx } from '@/utils'
import { useState, useEffect } from 'react'
import { propertiesApi } from '@/api/services'
import { useAuthStore } from '@/context/authStore'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import './PropertyCard.css'

interface Props {
  property: PropertySummaryDto
  isFavourited?: boolean
  onFavouriteToggle?: (id: string, isFav: boolean) => void
}

export function PropertyCard({ property, isFavourited = false, onFavouriteToggle }: Props) {
  const { isAuthenticated } = useAuthStore()
  const queryClient         = useQueryClient()
  const [isFav, setIsFav]   = useState(isFavourited)
  const [loading, setLoading] = useState(false)

  // Sync with parent prop changes
  useEffect(() => { setIsFav(isFavourited) }, [isFavourited])

  const handleFavourite = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isAuthenticated || loading) return

    // Optimistic update
    setIsFav(prev => !prev)
    setLoading(true)

    try {
      const res = await propertiesApi.toggleFavourite(property.id)
      setIsFav(res.isFavourited)
      onFavouriteToggle?.(property.id, res.isFavourited)
      // Invalidate favourites cache so list page refreshes
      queryClient.invalidateQueries({ queryKey: ['favourites'] })
      toast.success(res.isFavourited ? 'Saved to favourites' : 'Removed from favourites')
    } catch {
      // Revert optimistic update on error
      setIsFav(prev => !prev)
      toast.error('Could not update favourites')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Link to={`/properties/${property.id}`} className="property-card">
      {/* Image */}
      <div className="property-card__img">
        {property.primaryImageUrl ? (
          <img src={property.primaryImageUrl} alt={property.title} loading="lazy" />
        ) : (
          <div className="property-card__img-placeholder">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
          </div>
        )}
        <div className="property-card__badges">
          <span className="badge badge-dark">{property.listingType}</span>
          {property.isFeatured && <span className="badge badge-gold">Featured</span>}
        </div>
        {isAuthenticated && (
          <button
            className={cx('property-card__fav', isFav && 'property-card__fav--active')}
            onClick={handleFavourite}
            disabled={loading}
            title={isFav ? 'Remove from favourites' : 'Save to favourites'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24"
              fill={isFav ? 'currentColor' : 'none'}
              stroke="currentColor" strokeWidth="1.5">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
        )}
      </div>

      {/* Body */}
      <div className="property-card__body">
        <div className="property-card__price">
          {formatPrice(property.price, property.currencySymbol)}
        </div>
        <h3 className="property-card__title">{property.title}</h3>
        <p className="property-card__location">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          {[property.region, property.city].filter(Boolean).join(', ')}
          {property.postalCode && (
            <span className="property-card__postcode"> · {property.postalCode}</span>
          )}
        </p>

        <div className="property-card__stats">
          {property.bedrooms != null && (
            <span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10H2V7z"/>
                <path d="M2 13h20M7 13V9h10v4"/>
              </svg>
              {property.bedrooms} bed
            </span>
          )}
          {property.bathrooms != null && (
            <span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M4 12h16a1 1 0 0 1 1 1v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3a1 1 0 0 1 1-1z"/>
                <path d="M6 12V5a2 2 0 0 1 2-2h3v2.25"/>
              </svg>
              {property.bathrooms} bath
            </span>
          )}
          {property.sizeValue != null && (
            <span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="1"/>
              </svg>
              {property.sizeValue.toLocaleString()} {property.sizeUnit}
            </span>
          )}
        </div>

        <div className="property-card__footer">
          <span className="property-card__type">{property.propertyType}</span>
          <span className="property-card__time">{timeAgo(property.createdAt)}</span>
        </div>
      </div>
    </Link>
  )
}
