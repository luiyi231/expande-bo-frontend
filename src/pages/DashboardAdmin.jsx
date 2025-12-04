import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { categoriaService } from '../services/categoriaService';
import { subcategoriaService } from '../services/subcategoriaService';
import { empresaService } from '../services/empresaService';
import logo from '../assets/logo.webp';
import './Dashboard.css';

export default function DashboardAdmin() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [stats, setStats] = useState({
    categorias: 0,
    subcategorias: 0,
    empresas: 0,
    pedidos: 0
  });
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadStats();
    
    // Recargar cuando la ventana vuelve a tener foco (cuando regresas de otra página)
    const handleFocus = () => {
      loadStats();
    };
    
    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  // Recargar cuando se vuelve al dashboard desde otra página
  useEffect(() => {
    if (location.pathname === '/admin/dashboard') {
      loadStats();
    }
  }, [location.pathname]);

  const loadStats = async (showLoading = false) => {
    try {
      if (showLoading) setRefreshing(true);
      
      console.log('Cargando estadísticas...');
      
      const [categorias, subcategorias, empresas] = await Promise.all([
        categoriaService.getCategorias().catch(err => {
          console.error('Error al cargar categorías:', err);
          return [];
        }),
        subcategoriaService.getSubcategorias().catch(err => {
          console.error('Error al cargar subcategorías:', err);
          return [];
        }),
        empresaService.getEmpresas().catch(err => {
          console.error('Error al cargar empresas:', err);
          console.error('Detalles del error:', err.response?.data || err.message);
          return [];
        })
      ]);
      
      console.log('Datos cargados:', { categorias: categorias.length, subcategorias: subcategorias.length, empresas: empresas.length });
      
      setStats({
        categorias: Array.isArray(categorias) ? categorias.length : 0,
        subcategorias: Array.isArray(subcategorias) ? subcategorias.length : 0,
        empresas: Array.isArray(empresas) ? empresas.length : 0,
        pedidos: 0 // Puedes agregar un servicio para contar pedidos
      });
    } catch (error) {
      console.error('Error general al cargar estadísticas:', error);
      console.error('Detalles:', error.response?.data || error.message);
    } finally {
      if (showLoading) setRefreshing(false);
    }
  };

  const handleLogout = () => {
    logout();
    // Usar window.location para evitar que ProtectedRoute redirija a /login
    window.location.href = '/';
  };

  return (
    <div className="dashboard-container">
      {/* Header simplificado para admin */}
      <header className="admin-header">
        <div className="admin-header-content">
          <div className="admin-header-left">
            <Link to="/" className="back-to-home-btn" title="Volver al inicio">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5"></path>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
            </Link>
            <Link to="/admin/dashboard" className="admin-logo-link">
              <img src={logo} alt="MarketLink Logo" className="admin-logo-image" />
              <span className="admin-logo-text">Marketlink</span>
            </Link>
          </div>
          <div className="admin-header-right">
            <div className="admin-user-info">
              <div className="admin-user-avatar">
                {user?.nombre?.charAt(0).toUpperCase()}
              </div>
              <div className="admin-user-details">
                <span className="admin-user-name">{user?.nombre}</span>
                <span className="admin-user-role">Administrador</span>
              </div>
            </div>
            <button onClick={handleLogout} className="admin-logout-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              Salir
            </button>
          </div>
        </div>
      </header>
      <div className="dashboard-content">
        {/* Banner de bienvenida */}
        <div className="admin-welcome-banner">
          <div className="admin-welcome-content">
            <div className="admin-badge">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                <path d="M2 17l10 5 10-5"></path>
                <path d="M2 12l10 5 10-5"></path>
              </svg>
              <span>Administrador</span>
            </div>
            <div>
              <h1>Panel de Administración</h1>
              <p className="admin-welcome-text">Bienvenido de vuelta, <span className="admin-name">{user?.nombre}</span>. Gestiona tu plataforma desde aquí.</p>
            </div>
          </div>
          <div className="admin-welcome-decoration">
            <div className="decoration-circle"></div>
            <div className="decoration-circle"></div>
            <div className="decoration-circle"></div>
          </div>
        </div>

        {/* Estadísticas */}
        <div className="dashboard-stats">
          <div className="stat-card stat-card-primary">
            <div className="stat-card-icon-wrapper">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
            </div>
            <div className="stat-card-content">
              <div className="stat-card-value">{stats.categorias}</div>
              <div className="stat-card-label">Categorías</div>
            </div>
          </div>
          <div className="stat-card stat-card-secondary">
            <div className="stat-card-icon-wrapper">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                <line x1="12" y1="22.08" x2="12" y2="12"></line>
              </svg>
            </div>
            <div className="stat-card-content">
              <div className="stat-card-value">{stats.subcategorias}</div>
              <div className="stat-card-label">Subcategorías</div>
            </div>
          </div>
          <div className="stat-card stat-card-accent">
            <div className="stat-card-icon-wrapper">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <div className="stat-card-content">
              <div className="stat-card-value">{stats.empresas}</div>
              <div className="stat-card-label">Empresas</div>
            </div>
          </div>
          <div className="stat-card stat-card-success">
            <div className="stat-card-icon-wrapper">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                <path d="M9 14l2 2 4-4"></path>
              </svg>
            </div>
            <div className="stat-card-content">
              <div className="stat-card-value">{stats.pedidos}</div>
              <div className="stat-card-label">Pedidos Totales</div>
            </div>
          </div>
        </div>

        {/* Acciones rápidas */}
        <div className="dashboard-grid">
          <Link to="/admin/categorias" className="dashboard-card-link">
            <div className="dashboard-card">
              <div className="dashboard-card-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
              </div>
              <h3>Gestión de Categorías</h3>
              <p>Administra las categorías del sistema. Crea, edita y organiza las categorías de productos.</p>
            </div>
          </Link>
          <Link to="/admin/subcategorias" className="dashboard-card-link">
            <div className="dashboard-card">
              <div className="dashboard-card-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                  <line x1="12" y1="22.08" x2="12" y2="12"></line>
                </svg>
              </div>
              <h3>Gestión de Subcategorías</h3>
              <p>Administra las subcategorías del sistema. Organiza los productos en subcategorías específicas.</p>
            </div>
          </Link>
          <Link to="/admin/empresas" className="dashboard-card-link">
            <div className="dashboard-card">
              <div className="dashboard-card-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </div>
              <h3>Gestión de Empresas</h3>
              <p>Revisa y gestiona las empresas registradas. Activa, suspende o elimina empresas del sistema.</p>
            </div>
          </Link>
          <div className="dashboard-card">
            <div className="dashboard-card-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
              </svg>
            </div>
            <h3>Supervisión del Sistema</h3>
            <p>Supervisa el sistema completo. Revisa pedidos, estadísticas y actividad general de la plataforma.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
