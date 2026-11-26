import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { propertiesApi } from '@/api/services'
import { formatPriceFull, timeAgo } from '@/utils'
import toast from 'react-hot-toast'
import './SellerDashboard.css'

export function SellerDashboardPage() {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['my-listings'],
    queryFn:  propertiesApi.getMyListings,
  })

  const { mutate: deleteProperty } = useMutation({
    mutationFn: propertiesApi.delete,
    onSuccess: () => {
      toast.success('Listing deleted')
      queryClient.invalidateQueries({ queryKey: ['my-listings'] })
    },
    onError: () => toast.error('Could not delete listing'),
  })

  const handleDelete = (id: string, title: string) => {
    if (window.confirm(`Delete "${title}"? This cannot be undone.`))
      deleteProperty(id)
  }

  return (
    <div className="page seller-dashboard">
      <div className="container">
        <div className="seller-dashboard__header">
          <div>
            <h1>My Listings</h1>
            <p>{data?.totalCount ?? 0} active {data?.totalCount === 1 ? 'property' : 'properties'}</p>
          </div>
          <Link to="/seller/create" className="btn btn-primary">
            + Add Property
          </Link>
        </div>

        {isLoading ? (
          <div className="page-loader"><div className="spinner spinner--lg" /></div>
        ) : data?.items.length === 0 ? (
          <div className="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
            <h3>No listings yet</h3>
            <p>Create your first property listing to get started</p>
            <Link to="/seller/create" className="btn btn-primary">Add Property</Link>
          </div>
        ) : (
          <div className="seller-dashboard__table">
            <div className="seller-dashboard__table-head">
              <span>Property</span>
              <span>Price</span>
              <span>Status</span>
              <span>Views</span>
              <span>Listed</span>
              <span />
            </div>
            {data?.items.map(p => (
              <div key={p.id} className="seller-dashboard__row">
                <div className="seller-dashboard__prop">
                  <div className="seller-dashboard__img">
                    {p.primaryImageUrl
                      ? <img src={p.primaryImageUrl} alt={p.title} />
                      : <div className="seller-dashboard__img-placeholder" />}
                  </div>
                  <div>
                    <p className="seller-dashboard__prop-title">{p.title}</p>
                    <p className="seller-dashboard__prop-loc">{p.region} · {p.postalCode}</p>
                  </div>
                </div>
                <span className="seller-dashboard__price">{formatPriceFull(p.price, p.currencySymbol)}</span>
                <span className={`badge ${p.status === 'Active' ? 'badge-success' : 'badge-surface'}`}>{p.status}</span>
                <span className="seller-dashboard__views">{p.viewCount.toLocaleString()}</span>
                <span className="seller-dashboard__time">{timeAgo(p.createdAt)}</span>
                <div className="seller-dashboard__actions">
                  <Link to={`/properties/${p.id}`} className="btn btn-ghost btn-sm">View</Link>
                  <Link to={`/seller/edit/${p.id}`} className="btn btn-outline btn-sm">Edit</Link>
                  <button className="btn btn-ghost btn-sm seller-dashboard__delete" onClick={() => handleDelete(p.id, p.title)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
