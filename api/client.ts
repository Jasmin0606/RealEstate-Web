import axios from 'axios'
import { useAuthStore } from '@/context/authStore'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// ── Attach JWT to every request ───────────────────────────────────────────────
api.interceptors.request.use((config) => {
  // Read token from localStorage directly as a fallback
  // This avoids Zustand rehydration timing issues
  let token = useAuthStore.getState().token

  if (!token) {
    try {
      const raw = localStorage.getItem('realestate-auth')
      if (raw) {
        const parsed = JSON.parse(raw)
        token = parsed?.state?.token ?? null
      }
    } catch { /* ignore parse errors */ }
  }

  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
    console.debug(`[API] ${config.method?.toUpperCase()} ${config.url} — token attached`)
  } else {
    console.warn(`[API] ${config.method?.toUpperCase()} ${config.url} — NO TOKEN FOUND`)
  }

  return config
})

// ── Handle 401 globally ───────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRoute = error.config?.url?.includes('/auth/')
    const status      = error.response?.status

    console.error(`[API] ${status} on ${error.config?.url}`, error.response?.data)

    if (status === 401 && !isAuthRoute) {
      useAuthStore.getState().logout()
      window.location.href = `/login?expired=1`
    }
    return Promise.reject(error)
  }
)

export default api


// Separate upload function that bypasses default Content-Type header
export const uploadFile = (url: string, formData: FormData) => {
  const token = useAuthStore.getState().token
  return axios.post(url, formData, {
    baseURL: '/api',
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
      // No Content-Type — browser sets it automatically with correct boundary
    },
  })
}