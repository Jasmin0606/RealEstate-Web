import api from './client'
import type {
  AuthResponse, LoginRequest, RegisterRequest,
  PropertyDetailDto, PropertySummaryDto, PagedResult,
  PropertySearchFilter, PaginationParams, CreatePropertyRequest,
  ConversationDto, MessageDto, CountryConfig,
} from '@/types'
import { uploadFile } from './client'

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: RegisterRequest) =>
    api.post<AuthResponse>('/auth/register', data).then(r => r.data),

  login: (data: LoginRequest) =>
    api.post<AuthResponse>('/auth/login', data).then(r => r.data),
}

// ─── Properties ───────────────────────────────────────────────────────────────
export const propertiesApi = {
  search: (filter: PropertySearchFilter, pagination: PaginationParams) =>
    api.get<PagedResult<PropertySummaryDto>>('/properties', {
      params: { ...filter, ...pagination },
    }).then(r => r.data),

  getById: (id: string, countryCode = 'GB') =>
    api.get<PropertyDetailDto>(`/properties/${id}`, {
      params: { countryCode },
    }).then(r => r.data),

  create: (data: CreatePropertyRequest) =>
    api.post<PropertyDetailDto>('/properties', data).then(r => r.data),

  update: (id: string, data: Partial<CreatePropertyRequest>) =>
    api.put<PropertyDetailDto>(`/properties/${id}`, data).then(r => r.data),

  delete: (id: string) =>
    api.delete(`/properties/${id}`),



  uploadMedia: (propertyId: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return uploadFile(`/properties/${propertyId}/media`, form)
      .then(r => r.data)
  },

  toggleFavourite: (id: string) =>
    api.post<{ isFavourited: boolean }>(`/properties/${id}/favourite`).then(r => r.data),

  getFavourites: () =>
    api.get<PropertySummaryDto[]>('/properties/favourites').then(r => r.data),

  getMyListings: () =>
    api.get<PagedResult<PropertySummaryDto>>('/properties/my-listings').then(r => r.data),
}

// ─── Chat ─────────────────────────────────────────────────────────────────────
export const chatApi = {
  getConversations: () =>
    api.get<ConversationDto[]>('/chat/conversations').then(r => r.data),

  getMessages: (conversationId: string, pagination: PaginationParams) =>
    api.get<MessageDto[]>(`/chat/conversations/${conversationId}/messages`, {
      params: pagination,
    }).then(r => r.data),

  startConversation: (propertyId: string) =>
    api.post<{ conversationId: string }>('/chat/start', { propertyId }).then(r => r.data),
}

// ─── Countries ────────────────────────────────────────────────────────────────
export const countriesApi = {
  getAll: () =>
    api.get<CountryConfig[]>('/countries').then(r => r.data),

  getByCode: (code: string) =>
    api.get<CountryConfig>(`/countries/${code}`).then(r => r.data),
}
