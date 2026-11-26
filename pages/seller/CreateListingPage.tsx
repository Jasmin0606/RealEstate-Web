import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { propertiesApi } from '@/api/services'
import { getErrorMessage, logError, parseCountryAttributes } from '@/utils'
import toast from 'react-hot-toast'
import type { CreatePropertyRequest } from '@/types'
import { useAuthStore } from '@/context/authStore'
import './CreateListingPage.css'

const PROPERTY_TYPES  = ['Flat','Terraced','Semi-Detached','Detached','Bungalow','Studio','Maisonette']
const LONDON_BOROUGHS = [
  'Barking and Dagenham','Barnet','Bexley','Brent','Bromley','Camden',
  'City of London','Croydon','Ealing','Enfield','Greenwich','Hackney',
  'Hammersmith and Fulham','Haringey','Harrow','Havering','Hillingdon',
  'Hounslow','Islington','Kensington and Chelsea','Kingston upon Thames',
  'Lambeth','Lewisham','Merton','Newham','Redbridge','Richmond upon Thames',
  'Southwark','Sutton','Tower Hamlets','Waltham Forest','Wandsworth','Westminster',
]
const TENURE_OPTIONS  = ['Freehold','Leasehold','Shared Ownership','Share of Freehold']
const EPC_OPTIONS     = ['A','B','C','D','E','F','G']
const COUNCIL_OPTIONS = ['A','B','C','D','E','F','G','H']
const TUBE_ZONES      = ['Zone 1','Zone 2','Zone 3','Zone 4','Zone 5','Zone 6']

const EMPTY_FORM: CreatePropertyRequest = {
  title:        '',
  description:  '',
  price:        0,
  propertyType: '',
  listingType:  'Sale',
  bedrooms:     undefined,
  bathrooms:    undefined,
  sizeValue:    undefined,
  sizeUnit:     'sqft',
  addressLine1: '',
  addressLine2: '',
  city:         'London',
  region:       '',
  postalCode:   '',
  countryAttributes: '',
}

const EMPTY_UK = {
  Tenure: '', EPCRating: '', CouncilTaxBand: '', NearestTube: '', TubeZone: '',
}

export function CreateListingPage() {
  const navigate                   = useNavigate()
  const { id }                     = useParams<{ id?: string }>()
  const isEdit                     = !!id
  const { token, isAuthenticated } = useAuthStore()

  const [form, setForm]           = useState<CreatePropertyRequest>(EMPTY_FORM)
  const [ukAttrs, setUkAttrs]     = useState(EMPTY_UK)
  const [mediaFiles, setMediaFiles] = useState<File[]>([])
  const [step, setStep]           = useState<1 | 2>(1)

  // ── Fetch existing property when editing ──────────────────────────────────
  const { data: existing, isLoading: loadingExisting } = useQuery({
    queryKey: ['property-edit', id],
    queryFn:  () => propertiesApi.getById(id!, 'GB'),
    enabled:  isEdit && !!id,
    staleTime: 0, // Always fetch fresh data for edit
  })

  // ── Populate form when existing data loads ────────────────────────────────
  useEffect(() => {
    if (!existing) return

    setForm({
      title:             existing.title          ?? '',
      description:       existing.description    ?? '',
      price:             existing.price          ?? 0,
      propertyType:      existing.propertyType   ?? '',
      listingType:       existing.listingType    ?? 'Sale',
      bedrooms:          existing.bedrooms       ?? undefined,
      bathrooms:         existing.bathrooms      ?? undefined,
      sizeValue:         existing.sizeValue      ?? undefined,
      sizeUnit:          existing.sizeUnit       ?? 'sqft',
      addressLine1:      existing.addressLine1   ?? '',
      addressLine2:      existing.addressLine2   ?? '',
      city:              existing.city           ?? 'London',
      region:            existing.region         ?? '',
      postalCode:        existing.postalCode     ?? '',
      countryAttributes: existing.countryAttributes ?? '',
    })

    // Parse UK-specific JSON attributes back into individual fields
    const attrs = parseCountryAttributes(existing.countryAttributes)
    setUkAttrs({
      Tenure:         attrs['Tenure']         ?? '',
      EPCRating:      attrs['EPCRating']      ?? '',
      CouncilTaxBand: attrs['CouncilTaxBand'] ?? '',
      NearestTube:    attrs['NearestTube']    ?? '',
      TubeZone:       attrs['TubeZone']       ?? '',
    })
  }, [existing])

  // ── Create mutation ───────────────────────────────────────────────────────
  const { mutate: createListing, isPending: creating } = useMutation({
    mutationFn: (data: CreatePropertyRequest) => propertiesApi.create(data),
    onSuccess: async (property) => {
      if (mediaFiles.length > 0) {
        setStep(2)
        for (const file of mediaFiles) {
          try   { await propertiesApi.uploadMedia(property.id, file) }
          catch (e) { console.warn('Upload failed:', file.name, e) }
        }
      }
      toast.success('Property listed successfully!')
      navigate(`/properties/${property.id}`)
    },
    onError: (err) => {
      logError('CreateListing', err)
      toast.error(getErrorMessage(err))
    },
  })

  // ── Update mutation ───────────────────────────────────────────────────────
  const { mutate: updateListing, isPending: updating } = useMutation({
    mutationFn: (data: CreatePropertyRequest) => propertiesApi.update(id!, data),
    onSuccess: async (property) => {
      if (mediaFiles.length > 0) {
        setStep(2)
        for (const file of mediaFiles) {
          try   { await propertiesApi.uploadMedia(property.id, file) }
          catch (e) { console.warn('Upload failed:', file.name, e) }
        }
      }
      toast.success('Property updated successfully!')
      navigate(`/seller/dashboard`)
    },
    onError: (err) => {
      logError('UpdateListing', err)
      toast.error(getErrorMessage(err))
    },
  })

  const isPending = creating || updating

  const set = (key: keyof CreatePropertyRequest, value: unknown) =>
    setForm(f => ({ ...f, [key]: value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isAuthenticated || !token) {
      toast.error('You must be logged in to save a listing')
      return
    }
    const attrs = Object.fromEntries(
      Object.entries(ukAttrs).filter(([, v]) => v !== '')
    )
    const payload = { ...form, countryAttributes: JSON.stringify(attrs) }
    isEdit ? updateListing(payload) : createListing(payload)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    setMediaFiles(prev => [...prev, ...files].slice(0, 20))
  }

  if (isEdit && loadingExisting) {
    return (
      <div className="page-loader">
        <div className="spinner spinner--lg" />
      </div>
    )
  }

  return (
    <div className="page create-listing">
      <div className="container create-listing__container">

        <div className="create-listing__header">
          <h1>{isEdit ? 'Edit Listing' : 'List Your Property'}</h1>
          <p>{isEdit
            ? 'Update your property details below'
            : 'Complete the form below to list your London property'}
          </p>
        </div>

        {step === 2 && (
          <div className="create-listing__uploading">
            <div className="spinner spinner--lg" />
            <p>Uploading {mediaFiles.length} photo{mediaFiles.length > 1 ? 's' : ''}...</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="create-listing__form">

          {/* ── Basic Info ───────────────────────────────────────── */}
          <div className="create-listing__section">
            <h2 className="create-listing__section-title">Basic Information</h2>

            <div className="form-group">
              <label className="form-label">Listing Title *</label>
              <input
                className="form-input" required maxLength={300}
                placeholder="e.g. Stunning 2-bed flat in Islington"
                value={form.title}
                onChange={e => set('title', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-input create-listing__textarea" rows={5}
                placeholder="Describe the property..."
                value={form.description ?? ''}
                onChange={e => set('description', e.target.value)}
              />
            </div>

            <div className="create-listing__grid-3">
              <div className="form-group">
                <label className="form-label">Property Type *</label>
                <select
                  className="form-input form-select" required
                  value={form.propertyType}
                  onChange={e => set('propertyType', e.target.value)}
                >
                  <option value="">Select type</option>
                  {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Listing Type *</label>
                <select
                  className="form-input form-select"
                  value={form.listingType}
                  onChange={e => set('listingType', e.target.value)}
                >
                  <option value="Sale">For Sale</option>
                  <option value="Rent">To Rent</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Asking Price (£) *</label>
                <input
                  className="form-input" type="number" required min={1}
                  placeholder="450000"
                  value={form.price || ''}
                  onChange={e => set('price', Number(e.target.value))}
                />
              </div>
            </div>

            <div className="create-listing__grid-4">
              <div className="form-group">
                <label className="form-label">Bedrooms</label>
                <input
                  className="form-input" type="number" min={0} max={20}
                  value={form.bedrooms ?? ''}
                  onChange={e => set('bedrooms', e.target.value ? Number(e.target.value) : undefined)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Bathrooms</label>
                <input
                  className="form-input" type="number" min={0} max={20}
                  value={form.bathrooms ?? ''}
                  onChange={e => set('bathrooms', e.target.value ? Number(e.target.value) : undefined)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Size</label>
                <input
                  className="form-input" type="number" min={0}
                  placeholder="850"
                  value={form.sizeValue ?? ''}
                  onChange={e => set('sizeValue', e.target.value ? Number(e.target.value) : undefined)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Unit</label>
                <select
                  className="form-input form-select"
                  value={form.sizeUnit}
                  onChange={e => set('sizeUnit', e.target.value)}
                >
                  <option value="sqft">sqft</option>
                  <option value="sqm">sqm</option>
                </select>
              </div>
            </div>
          </div>

          {/* ── Location ─────────────────────────────────────────── */}
          <div className="create-listing__section">
            <h2 className="create-listing__section-title">Location</h2>

            <div className="form-group">
              <label className="form-label">Address Line 1 *</label>
              <input
                className="form-input" required
                placeholder="e.g. 42 Canonbury Square"
                value={form.addressLine1}
                onChange={e => set('addressLine1', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Address Line 2</label>
              <input
                className="form-input"
                placeholder="Flat number, floor, etc."
                value={form.addressLine2 ?? ''}
                onChange={e => set('addressLine2', e.target.value)}
              />
            </div>

            <div className="create-listing__grid-3">
              <div className="form-group">
                <label className="form-label">London Borough *</label>
                <select
                  className="form-input form-select" required
                  value={form.region}
                  onChange={e => set('region', e.target.value)}
                >
                  <option value="">Select borough</option>
                  {LONDON_BOROUGHS.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Postcode *</label>
                <input
                  className="form-input" required
                  placeholder="e.g. N1 2XY"
                  value={form.postalCode}
                  onChange={e => set('postalCode', e.target.value.toUpperCase())}
                />
              </div>
              <div className="form-group">
                <label className="form-label">City</label>
                <input className="form-input" value="London" disabled />
              </div>
            </div>
          </div>

          {/* ── UK Property Details ───────────────────────────────── */}
          <div className="create-listing__section">
            <h2 className="create-listing__section-title">UK Property Details</h2>
            <p className="create-listing__section-sub">
              These details help buyers make informed decisions.
            </p>

            <div className="create-listing__grid-3">
              <div className="form-group">
                <label className="form-label">Tenure</label>
                <select
                  className="form-input form-select"
                  value={ukAttrs.Tenure}
                  onChange={e => setUkAttrs(a => ({ ...a, Tenure: e.target.value }))}
                >
                  <option value="">Select</option>
                  {TENURE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">EPC Rating</label>
                <select
                  className="form-input form-select"
                  value={ukAttrs.EPCRating}
                  onChange={e => setUkAttrs(a => ({ ...a, EPCRating: e.target.value }))}
                >
                  <option value="">Select</option>
                  {EPC_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Council Tax Band</label>
                <select
                  className="form-input form-select"
                  value={ukAttrs.CouncilTaxBand}
                  onChange={e => setUkAttrs(a => ({ ...a, CouncilTaxBand: e.target.value }))}
                >
                  <option value="">Select</option>
                  {COUNCIL_OPTIONS.map(o => <option key={o} value={o}>Band {o}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Nearest Tube Station</label>
                <input
                  className="form-input"
                  placeholder="e.g. Angel"
                  value={ukAttrs.NearestTube}
                  onChange={e => setUkAttrs(a => ({ ...a, NearestTube: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Tube Zone</label>
                <select
                  className="form-input form-select"
                  value={ukAttrs.TubeZone}
                  onChange={e => setUkAttrs(a => ({ ...a, TubeZone: e.target.value }))}
                >
                  <option value="">Select</option>
                  {TUBE_ZONES.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* ── Photos & Videos ───────────────────────────────────── */}
          <div className="create-listing__section">
            <h2 className="create-listing__section-title">
              {isEdit ? 'Add More Photos & Videos' : 'Photos & Videos'}
            </h2>
            <p className="create-listing__section-sub">
              Upload up to 20 photos (JPEG, PNG, WebP) and videos (MP4, MOV).
              Max 10MB per photo, 200MB per video.
            </p>

            <label className="create-listing__upload-zone">
              <input
                type="file" multiple accept="image/*,video/*"
                onChange={handleFileChange}
                className="create-listing__file-input"
              />
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
              <p>Drag & drop or <span>browse files</span></p>
              <span className="create-listing__upload-hint">JPEG, PNG, WebP, MP4, MOV</span>
            </label>

            {mediaFiles.length > 0 && (
              <div className="create-listing__file-list">
                {mediaFiles.map((f, i) => (
                  <div key={i} className="create-listing__file-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
                      <polyline points="13 2 13 9 20 9"/>
                    </svg>
                    <span>{f.name}</span>
                    <span className="create-listing__file-size">
                      {(f.size / 1024 / 1024).toFixed(1)}MB
                    </span>
                    <button
                      type="button"
                      onClick={() => setMediaFiles(files => files.filter((_, j) => j !== i))}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Submit ────────────────────────────────────────────── */}
          <div className="create-listing__submit">
            <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-lg" disabled={isPending}>
              {isPending
                ? <><span className="spinner" /> {isEdit ? 'Saving...' : 'Creating...'}</>
                : isEdit ? 'Save Changes' : 'Publish Listing'
              }
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}
