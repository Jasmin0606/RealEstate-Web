import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { Navbar } from '@/components/layout/Navbar'
import { ProtectedRoute } from '@/routes/ProtectedRoute'

// Pages
import { HomePage }            from '@/pages/shared/HomePage'
import { PropertiesPage }      from '@/pages/buyer/PropertiesPage'
import { PropertyDetailPage }  from '@/pages/buyer/PropertyDetailPage'
import { FavouritesPage }      from '@/pages/buyer/FavouritesPage'
import { LoginPage, RegisterPage } from '@/pages/auth/AuthPages'
import { SellerDashboardPage } from '@/pages/seller/SellerDashboardPage'
import { CreateListingPage }   from '@/pages/seller/CreateListingPage'
import { ChatPage }            from '@/pages/shared/ChatPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 2,  // 2 min
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Navbar />
        <Routes>
          {/* Public */}
          <Route path="/"             element={<HomePage />} />
          <Route path="/properties"   element={<PropertiesPage />} />
          <Route path="/properties/:id" element={<PropertyDetailPage />} />
          <Route path="/login"        element={<LoginPage />} />
          <Route path="/register"     element={<RegisterPage />} />

          {/* Buyer — auth required */}
          <Route path="/buyer/favourites" element={
            <ProtectedRoute><FavouritesPage /></ProtectedRoute>
          } />

          {/* Chat — auth required */}
          <Route path="/chat"                  element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
          <Route path="/chat/:conversationId"  element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />

          {/* Seller — seller role required */}
          <Route path="/seller/dashboard" element={
            <ProtectedRoute requireSeller><SellerDashboardPage /></ProtectedRoute>
          } />
          <Route path="/seller/create" element={
            <ProtectedRoute requireSeller><CreateListingPage /></ProtectedRoute>
          } />
          <Route path="/seller/edit/:id" element={
            <ProtectedRoute requireSeller><CreateListingPage /></ProtectedRoute>
          } />

          {/* 404 */}
          <Route path="*" element={
            <div className="page page-loader" style={{ flexDirection: 'column', gap: '16px' }}>
              <h2>404 — Page not found</h2>
              <a href="/" className="btn btn-primary">Go Home</a>
            </div>
          } />
        </Routes>

        <Toaster position="bottom-right" toastOptions={{
          style: {
            fontFamily: 'var(--f-body)',
            fontSize: '14px',
            borderRadius: '6px',
            border: '1px solid var(--c-border)',
          },
          success: { iconTheme: { primary: '#27ae60', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#c0392b', secondary: '#fff' } },
        }} />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
