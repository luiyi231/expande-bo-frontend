import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { perfilService } from '../services/perfilService';
import { productoService } from '../services/productoService';
import { pedidoService } from '../services/pedidoService';
import { suscripcionService } from '../services/suscripcionService';
import { planService } from '../services/planService';
import logo from '../assets/logo.webp';
import './Dashboard.css';

export default function DashboardEmpresa() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    perfiles: 0,
    productos: 0,
    pedidos: 0
  });
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [suscripcion, setSuscripcion] = useState(null);
  const [plan, setPlan] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState(true);

  useEffect(() => {
    loadStats();
    loadSuscripcion();
  }, []);

  // Cerrar el menú cuando se hace clic fuera
  useEffect(() => {
    const handleClickOutside = () => {
      setShowUserMenu(false);
    };
    
    if (showUserMenu) {
      document.addEventListener('click', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [showUserMenu]);

  const loadStats = async () => {
    try {
      const perfiles = await perfilService.getMisPerfiles();
      let totalProductos = 0;
      let totalPedidos = 0;

      // Contar productos de todos los perfiles
      for (const perfil of perfiles) {
        try {
          const productos = await productoService.getProductosByPerfil(perfil.id);
          totalProductos += productos.length || 0;
        } catch (error) {
          console.error(`Error al cargar productos del perfil ${perfil.id}:`, error);
        }
      }

      // Intentar cargar pedidos
      try {
        const pedidos = await pedidoService.getMisPedidos();
        totalPedidos = pedidos.filter(p => p.estado !== 'Completado' && p.estado !== 'Cancelado').length || 0;
      } catch (error) {
        console.error('Error al cargar pedidos:', error);
      }

      setStats({
        perfiles: perfiles.length,
        productos: totalProductos,
        pedidos: totalPedidos
      });
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    }
  };

  const loadSuscripcion = async () => {
    try {
      setLoadingPlan(true);
      const suscripcionData = await suscripcionService.getMiSuscripcion();
      setSuscripcion(suscripcionData);
      
      // Cargar información del plan
      if (suscripcionData?.planId) {
        const planData = await planService.getPlanById(suscripcionData.planId);
        setPlan(planData);
      }
    } catch (error) {
      // Si no hay suscripción activa, no es un error crítico
      if (error.response?.status !== 404) {
        console.error('Error al cargar suscripción:', error);
      }
      setSuscripcion(null);
      setPlan(null);
    } finally {
      setLoadingPlan(false);
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  return (
    <div className="dashboard-container">
      {/* Header simplificado para empresa */}
      <header className="admin-header">
        <div className="admin-header-content">
          <div className="admin-header-left">
            <Link to="/" className="back-to-home-btn" title="Volver al inicio">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5"></path>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
            </Link>
            <Link to="/empresa/dashboard" className="admin-logo-link">
              <img src={logo} alt="MarketLink Logo" className="admin-logo-image" />
              <span className="admin-logo-text">Marketlink</span>
            </Link>
          </div>
          <div className="admin-header-right">
            <div 
              className="dashboard-user-menu"
              onClick={(e) => {
                e.stopPropagation();
                setShowUserMenu(!showUserMenu);
              }}
            >
              <div className="admin-user-avatar">
                {user?.nombre?.charAt(0).toUpperCase()}
              </div>
              <span className="dashboard-user-name">{user?.nombre}</span>
              <svg 
                className={`dropdown-arrow ${showUserMenu ? 'open' : ''}`} 
                width="16" 
                height="16" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2"
              >
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
              
              <div 
                className={`dashboard-user-dropdown ${showUserMenu ? 'show' : ''}`}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="dropdown-user-header">
                  <div className="dropdown-user-avatar">
                    {user?.nombre?.charAt(0).toUpperCase()}
                  </div>
                  <div className="dropdown-user-info">
                    <div className="dropdown-user-name">{user?.nombre}</div>
                    <div className="dropdown-user-role">Empresa</div>
                  </div>
                </div>
                <div className="dropdown-divider"></div>
                <Link to="/" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                    <polyline points="9 22 9 12 15 12 15 22"></polyline>
                  </svg>
                  Ir al Inicio
                </Link>
                <button 
                  onClick={handleLogout} 
                  className="dropdown-item dropdown-logout"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                  Cerrar Sesión
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>
      <div className="dashboard-content">
        {/* Banner de bienvenida */}
        <div className="admin-welcome-banner">
          <div className="admin-welcome-content">
            <div className="admin-badge">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              <span>Empresa</span>
            </div>
            <h1>Panel de Administración</h1>
            <p className="admin-welcome-text">Bienvenido de vuelta, <span className="admin-name">{user?.nombre}</span>. Gestiona tu empresa desde aquí.</p>
          </div>
          <div className="admin-welcome-decoration">
            <div className="decoration-circle"></div>
            <div className="decoration-circle"></div>
            <div className="decoration-circle"></div>
          </div>
        </div>

        {/* Información del Plan */}
        {loadingPlan ? (
          <div className="plan-info-card loading">
            <div className="loading-spinner-small"></div>
            <span>Cargando información del plan...</span>
          </div>
        ) : plan && suscripcion ? (
          <div className="plan-info-card">
            <div className="plan-info-header">
              <div className="plan-info-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 7h-4m0 0V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2m0 0H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"></path>
                </svg>
              </div>
              <div className="plan-info-content">
                <h3 className="plan-info-title">Plan Activo: {plan.nombre}</h3>
                <p className="plan-info-subtitle">
                  Puedes crear hasta <strong>{plan.maxPerfilesComerciales}</strong> perfil{plan.maxPerfilesComerciales > 1 ? 'es' : ''} comercial{plan.maxPerfilesComerciales > 1 ? 'es' : ''}
                </p>
                <div className="plan-info-stats">
                  <div className="plan-stat-item">
                    <span className="plan-stat-label">Perfiles creados:</span>
                    <span className="plan-stat-value">
                      {stats.perfiles} / {plan.maxPerfilesComerciales}
                    </span>
                  </div>
                  <div className="plan-stat-item">
                    <span className="plan-stat-label">Válido hasta:</span>
                    <span className="plan-stat-value">
                      {new Date(suscripcion.fechaFin).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                </div>
                {stats.perfiles >= plan.maxPerfilesComerciales && (
                  <div className="plan-limit-warning">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10"></circle>
                      <line x1="12" y1="8" x2="12" y2="12"></line>
                      <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    Has alcanzado el límite de perfiles comerciales de tu plan
                  </div>
                )}
              </div>
            </div>
            <button 
              className="plan-upgrade-link"
              onClick={() => {
                navigate('/');
                // Esperar a que la página se cargue y luego hacer scroll
                setTimeout(() => {
                  const plansSection = document.getElementById('plans');
                  if (plansSection) {
                    plansSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }, 300);
              }}
            >
              Ver planes disponibles
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
        ) : (
          <div className="plan-info-card no-plan">
            <div className="plan-info-header">
              <div className="plan-info-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 7h-4m0 0V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2m0 0H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"></path>
                </svg>
              </div>
              <div className="plan-info-content">
                <h3 className="plan-info-title">No tienes un plan activo</h3>
                <p className="plan-info-subtitle">
                  Adquiere un plan para crear perfiles comerciales y gestionar tu negocio
                </p>
              </div>
            </div>
            <button 
              className="plan-upgrade-link"
              onClick={() => {
                navigate('/');
                // Esperar a que la página se cargue y luego hacer scroll
                setTimeout(() => {
                  const plansSection = document.getElementById('plans');
                  if (plansSection) {
                    plansSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }, 300);
              }}
            >
              Ver planes disponibles
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
        )}

        {/* Estadísticas */}
        <div className="dashboard-stats">
          <div className="stat-card stat-card-primary">
            <div className="stat-card-icon-wrapper">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </div>
            <div className="stat-card-content">
              <div className="stat-card-value">{stats.perfiles}</div>
              <div className="stat-card-label">Perfiles Comerciales</div>
            </div>
          </div>
          <div className="stat-card stat-card-secondary">
            <div className="stat-card-icon-wrapper">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
            </div>
            <div className="stat-card-content">
              <div className="stat-card-value">{stats.productos}</div>
              <div className="stat-card-label">Productos</div>
            </div>
          </div>
          <div className="stat-card stat-card-accent">
            <div className="stat-card-icon-wrapper">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
            </div>
            <div className="stat-card-content">
              <div className="stat-card-value">{stats.pedidos}</div>
              <div className="stat-card-label">Pedidos Pendientes</div>
            </div>
          </div>
        </div>

        {/* Acciones rápidas */}
        <div className="dashboard-grid">
          <Link to="/empresa/perfiles" className="dashboard-card-link">
            <div className="dashboard-card">
              <div className="dashboard-card-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </div>
              <h3>Gestión de Perfiles</h3>
              <p>Administra tus perfiles comerciales. Crea y edita las tiendas de tu empresa.</p>
            </div>
          </Link>
          <div className="dashboard-card">
            <div className="dashboard-card-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
            </div>
            <h3>Gestión de Pedidos</h3>
            <p>Gestiona los pedidos recibidos. Revisa, confirma y actualiza el estado de los pedidos.</p>
          </div>
          <div className="dashboard-card">
            <div className="dashboard-card-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              </svg>
            </div>
            <h3>Mensajes y Chat</h3>
            <p>Atiende mensajes de clientes. Comunícate directamente con tus clientes y resuelve dudas.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
