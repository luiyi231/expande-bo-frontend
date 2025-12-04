import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo.webp';
import './Header.css';

export default function Header() {
  const { user, logout, isAdmin, isEmpresa } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    logout();
    // Usar window.location para evitar que ProtectedRoute redirija a /login
    window.location.href = '/';
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/buscar?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="header-modern">
      <div className="header-top">
        <div className="header-container">
          <Link to="/" className="logo-modern">
            <img src={logo} alt="MarketLink Logo" className="logo-image" />
            <span className="logo-text">ExpandeBO</span>
          </Link>
          
          <div className="header-location">
            <span className="location-label">Enviar a</span>
            <span className="location-value">Santa Cruz de la Sierra</span>
          </div>

          <form onSubmit={handleSearch} className="header-search">
            <input
              type="text"
              placeholder="Buscar locales, productos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-button">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.35-4.35"></path>
              </svg>
            </button>
          </form>

          <nav className="header-nav">
            {user ? (
              <>
                <div className="user-menu">
                  <div className="user-avatar">
                    {user.nombre.charAt(0).toUpperCase()}
                  </div>
                  <span className="user-name">{user.nombre}</span>
                  <div className="user-dropdown">
                    {isAdmin() && (
                      <Link to="/admin/dashboard" className="dropdown-item">
                        Panel Admin
                      </Link>
                    )}
                    {isEmpresa() && (
                      <Link to="/empresa/dashboard" className="dropdown-item">
                        Panel Empresa
                      </Link>
                    )}
                    <button onClick={handleLogout} className="dropdown-item">
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link-modern">
                  Iniciar Sesión
                </Link>
                <Link to="/registro" className="btn-register">
                  Registrarse
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
