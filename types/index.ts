// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface RegisterRequest {
  email: string
  fullName: string
  password: string
  role: 'Buyer' | 'Seller' | 'Both'
  countryCode: string
  phone?: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  token: string
  refreshToken: string
  expiresAt: string
  user: UserDto
}

export interface UserDto {
  id: string
  email: string
  fullName: string
  role: string
  countryCode: string
  profileImageUrl?: string
  isVerified: boolean
}

// ─── Property ─────────────────────────────────────────────────────────────────
export interface PropertySummaryDto {
  id: string
  title: string
  price: number
  currencySymbol: string
  propertyType: string
  listingType: 'Sale' | 'Rent'
  status: string
  bedrooms?: number
  bathrooms?: number
  sizeValue?: number
  sizeUnit?: string
  region?: string
  postalCode?: string
  city?: string
  primaryImageUrl?: string
  favouriteCount: number
  viewCount: number
  isFeatured: boolean
  createdAt: string
  seller?: SellerSummaryDto
}

export interface PropertyDetailDto extends PropertySummaryDto {
  description?: string
  addressLine1?: string
  addressLine2?: string
  latitude?: number
  longitude?: number
  countryAttributes?: string        // JSON string
  suggestedPrice?: number
  media: PropertyMediaDto[]
  isFavourited: boolean
}

export interface PropertyMediaDto {
  id: string
  mediaType: 'Photo' | 'Video'
  url: string
  isPrimary: boolean
  displayOrder: number
}

export interface SellerSummaryDto {
  id: string
  fullName: string
  profileImageUrl?: string
  isVerified: boolean
}

export interface CreatePropertyRequest {
  title: string
  description?: string
  price: number
  propertyType: string
  listingType: string
  bedrooms?: number
  bathrooms?: number
  sizeValue?: number
  sizeUnit?: string
  addressLine1: string
  addressLine2?: string
  city?: string
  region: string
  postalCode: string
  countryAttributes?: string
}

// ─── Search ───────────────────────────────────────────────────────────────────
export interface PropertySearchFilter {
  countryCode?: string
  keyword?: string
  region?: string
  postalCode?: string
  city?: string
  propertyType?: string
  listingType?: string
  minPrice?: number
  maxPrice?: number
  minBedrooms?: number
  maxBedrooms?: number
  minBathrooms?: number
  sortBy?: string
  sortDirection?: 'asc' | 'desc'
}

export interface PaginationParams {
  page: number
  pageSize: number
}

export interface PagedResult<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

// ─── Chat ─────────────────────────────────────────────────────────────────────
export interface ConversationDto {
  id: string
  propertyId: string
  propertyTitle: string
  propertyImageUrl?: string
  otherUserId: string
  otherUserName: string
  otherUserImageUrl?: string
  lastMessage?: string
  lastMessageAt?: string
  unreadCount: number
}

export interface MessageDto {
  id: string
  conversationId: string
  senderId: string
  senderName: string
  content: string
  isRead: boolean
  sentAt: string
  isFromCurrentUser: boolean
}

export interface SendMessageRequest {
  propertyId: string
  content: string
}

// ─── Country ──────────────────────────────────────────────────────────────────
export interface CountryField {
  key: string
  label: string
  type: 'text' | 'number' | 'select'
  options?: string[]
}

export interface CountryConfig {
  countryCode: string
  countryName: string
  currencyCode: string
  currencySymbol: string
  dateFormat: string
  phonePrefix: string
  locationProvider: string
  sizeUnit: string
  propertyTypes: string[]
  regions: string[]
  extraFields: CountryField[]
}

// ─── UI Helpers ───────────────────────────────────────────────────────────────
export interface ApiError {
  error: string
  status: number
  timestamp: string
}
