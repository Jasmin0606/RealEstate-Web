import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { propertiesApi, chatApi } from '@/api/services'
import { useAuthStore } from '@/context/authStore'
import { formatPriceFull, formatSize, parseCountryAttributes, timeAgo } from '@/utils'
import toast from 'react-hot-toast'
import './PropertyDetailPage.css'

export function PropertyDetailPage() {
  const { id }       = useParams<{ id: string }>()
  const navigate     = useNavigate()
  const { isAuthenticated, isBuyer } = useAuthStore()
  const [activeImg, setActiveImg]    = useState(0)

  const { data: property, isLoading } = useQuery({
    queryKey: ['property', id],
    queryFn:  () => propertiesApi.getById(id!, 'GB'),
    enabled:  !!id,
  })

  const { mutate: startChat, isPending: chatLoading } = useMutation({
    mutationFn: () => chatApi.startConversation(id!),
    onSuccess: (res) => navigate(`/chat/${res.conversationId}`),
    onError: () => toast.error('Could not start conversation'),
  })

  const { mutate: toggleFav } = useMutation({
    mutationFn: () => propertiesApi.toggleFavourite(id!),
    onSuccess: (res) => toast.success(res.isFavourited ? 'Saved to favourites' : 'Removed from favourites'),
  })

  if (isLoading) return <div className="page-loader"><div className="spinner spinner--lg" /></div>
  if (!property) return <div className="page page-loader"><p>Property not found</p></div>

  const attrs   = parseCountryAttributes(property.countryAttributes)
  const images  = property.media.filter(m => m.mediaType === 'Photo')
  const videos  = property.media.filter(m => m.mediaType === 'Video')

  return (
    <div className="page property-detail">
      <div className="container">
        {/* Back */}
        <button className="property-detail__back btn btn-ghost btn-sm" onClick={() => navigate(-1)}>
          ← Back to listings
        </button>

        <div className="property-detail__layout">
          {/* Left — images + details */}
          <div className="property-detail__main">
            {/* Image gallery */}
            <div className="property-detail__gallery">
              <div className="property-detail__img-main">
                {images[activeImg] ? (
                  <img src={images[activeImg].url} alt={property.title} />
                ) : (
                  <div className="property-detail__img-placeholder">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
                    <p>No photos available</p>
                  </div>
                )}
                <div className="property-detail__img-badges">
                  <span className="badge badge-dark">{property.listingType}</span>
                  <span className={`badge ${property.status === 'Active' ? 'badge-success' : 'badge-surface'}`}>
                    {property.status}
                  </span>
                </div>
              </div>
              {images.length > 1 && (
                <div className="property-detail__thumbs">
                  {images.map((img, i) => (
                    <button
                      key={img.id}
                      className={`property-detail__thumb ${i === activeImg ? 'property-detail__thumb--active' : ''}`}
                      onClick={() => setActiveImg(i)}
                    >
                      <img src={img.url} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Header */}
            <div className="property-detail__header">
              <div>
                <p className="property-detail__location">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  {[property.addressLine1, property.region, property.postalCode].filter(Boolean).join(' · ')}
                </p>
                <h1 className="property-detail__title">{property.title}</h1>
              </div>
              <div className="property-detail__price-block">
                <div className="property-detail__price">{formatPriceFull(property.price, property.currencySymbol)}</div>
                {property.suggestedPrice && (
                  <div className="property-detail__ai-price">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
                    AI estimate: {formatPriceFull(property.suggestedPrice, property.currencySymbol)}
                  </div>
                )}
              </div>
            </div>

            {/* Key stats */}
            <div className="property-detail__stats">
              {property.bedrooms   != null && <div className="property-detail__stat"><span className="property-detail__stat-val">{property.bedrooms}</span><span className="property-detail__stat-lbl">Bedrooms</span></div>}
              {property.bathrooms  != null && <div className="property-detail__stat"><span className="property-detail__stat-val">{property.bathrooms}</span><span className="property-detail__stat-lbl">Bathrooms</span></div>}
              {property.sizeValue  != null && <div className="property-detail__stat"><span className="property-detail__stat-val">{formatSize(property.sizeValue, property.sizeUnit)}</span><span className="property-detail__stat-lbl">Floor Area</span></div>}
              <div className="property-detail__stat"><span className="property-detail__stat-val">{property.propertyType}</span><span className="property-detail__stat-lbl">Type</span></div>
            </div>

            {/* Description */}
            {property.description && (
              <div className="property-detail__section">
                <h2 className="property-detail__section-title">About this property</h2>
                <p className="property-detail__desc">{property.description}</p>
              </div>
            )}

            {/* UK-specific attributes */}
            {Object.keys(attrs).length > 0 && (
              <div className="property-detail__section">
                <h2 className="property-detail__section-title">Property Details</h2>
                <div className="property-detail__attrs">
                  {Object.entries(attrs).map(([key, val]) => (
                    <div key={key} className="property-detail__attr">
                      <span className="property-detail__attr-key">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                      <span className="property-detail__attr-val">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Videos */}
            {videos.length > 0 && (
              <div className="property-detail__section">
                <h2 className="property-detail__section-title">Property Tour</h2>
                {videos.map(v => (
                  <video key={v.id} src={v.url} controls className="property-detail__video" />
                ))}
              </div>
            )}
          </div>

          {/* Right — contact sidebar */}
          <aside className="property-detail__sidebar">
            <div className="property-detail__contact-card">
              {/* Seller info */}
              {property.seller && (
                <div className="property-detail__seller">
                  <div className="property-detail__seller-avatar">
                    {property.seller.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="property-detail__seller-name">{property.seller.fullName}</p>
                    {property.seller.isVerified && (
                      <p className="property-detail__seller-verified">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                        Verified seller
                      </p>
                    )}
                  </div>
                </div>
              )}

              <hr className="divider" />

              <div className="property-detail__price-summary">
                <span>Asking Price</span>
                <strong>{formatPriceFull(property.price, property.currencySymbol)}</strong>
              </div>

              {property.suggestedPrice && (
                <div className="property-detail__ai-card">
                  <p className="property-detail__ai-label">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
                    AI Market Valuation
                  </p>
                  <p className="property-detail__ai-val">{formatPriceFull(property.suggestedPrice, property.currencySymbol)}</p>
                  <p className="property-detail__ai-diff">
                    {property.suggestedPrice > property.price ? '▲' : '▼'}
                    {' '}
                    {Math.abs(((property.suggestedPrice - property.price) / property.price) * 100).toFixed(1)}% vs asking price
                  </p>
                </div>
              )}

              {isAuthenticated && isBuyer() ? (
                <button
                  className="btn btn-primary btn-full"
                  onClick={() => startChat()}
                  disabled={chatLoading}
                >
                  {chatLoading ? 'Starting...' : 'Message Seller'}
                </button>
              ) : !isAuthenticated ? (
                <button className="btn btn-primary btn-full" onClick={() => navigate('/login')}>
                  Sign In to Enquire
                </button>
              ) : null}

              {isAuthenticated && (
                <button
                  className={`btn btn-outline btn-full ${property.isFavourited ? 'btn-fav-active' : ''}`}
                  onClick={() => toggleFav()}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill={property.isFavourited ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                  {property.isFavourited ? 'Saved' : 'Save Property'}
                </button>
              )}

              <p className="property-detail__listed">Listed {timeAgo(property.createdAt)}</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
