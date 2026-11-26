import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/context/authStore'
import './Navbar.css'

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore()
  const isSeller = user?.role === 'Seller' || user?.role === 'Both'
  const navigate  = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="navbar__inner container">
        {/* Logo */}
        <Link to="/" className="navbar__logo">
          <span className="navbar__logo-text">Estatly</span>
          <span className="navbar__logo-dot" />
        </Link>

        {/* Centre nav */}
        <div className="navbar__links">
          <NavLink to="/properties" className={({ isActive }) => isActive ? 'navbar__link navbar__link--active' : 'navbar__link'}>
            Buy
          </NavLink>
          <NavLink to="/properties?listingType=Rent" className="navbar__link">
            Rent
          </NavLink>
          {isSeller && (
            <NavLink to="/seller/dashboard" className={({ isActive }) => isActive ? 'navbar__link navbar__link--active' : 'navbar__link'}>
              My Listings
            </NavLink>
          )}
        </div>

        {/* Right actions */}
        <div className="navbar__actions">
          {isAuthenticated ? (
            <>
              <NavLink to="/buyer/favourites" className="navbar__icon-btn" title="Favourites">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
              </NavLink>
              <NavLink to="/chat" className="navbar__icon-btn" title="Messages">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              </NavLink>
              <div className="navbar__user" onClick={() => setMenuOpen(!menuOpen)}>
                <div className="navbar__avatar">
                  {user?.fullName?.charAt(0).toUpperCase()}
                </div>
                {menuOpen && (
                  <div className="navbar__dropdown">
                    <div className="navbar__dropdown-name">{user?.fullName}</div>
                    <div className="navbar__dropdown-email">{user?.email}</div>
                    <hr className="divider" />
                    {isSeller && (
                      <>
                        <Link to="/seller/dashboard" className="navbar__dropdown-item" onClick={() => setMenuOpen(false)}>My Listings</Link>
                        <Link to="/seller/create" className="navbar__dropdown-item" onClick={() => setMenuOpen(false)}>Add Property</Link>
                      </>
                    )}
                    <Link to="/buyer/favourites" className="navbar__dropdown-item" onClick={() => setMenuOpen(false)}>Saved Properties</Link>
                    <Link to="/chat" className="navbar__dropdown-item" onClick={() => setMenuOpen(false)}>Messages</Link>
                    <hr className="divider" />
                    <button className="navbar__dropdown-item navbar__dropdown-item--danger" onClick={handleLogout}>
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Join</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
