import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { planService } from '../services/planService';
import { suscripcionService } from '../services/suscripcionService';
import logo from '../assets/logo.webp';
import './Home.css';

export default function Home() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [planes, setPlanes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [activeTab, setActiveTab] = useState('login');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [suscribiendoPlan, setSuscribiendoPlan] = useState(null);
  const [mensajeSuscripcion, setMensajeSuscripcion] = useState({ tipo: '', texto: '' });
  const [suscripcionActiva, setSuscripcionActiva] = useState(null);
  const [planActivo, setPlanActivo] = useState(null);

  useEffect(() => {
    loadPlanes();
    if (isAuthenticated && user?.rol === 'Empresa') {
      loadSuscripcionActiva();
    }
    
    // Si hay un hash en la URL (ej: #plans), hacer scroll a esa sección
    if (window.location.hash) {
      setTimeout(() => {
        const element = document.getElementById(window.location.hash.substring(1));
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
    
    // Cerrar el menú cuando se hace clic fuera
    const handleClickOutside = () => {
      setShowUserMenu(false);
    };
    
    if (showUserMenu) {
      document.addEventListener('click', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [showUserMenu, isAuthenticated, user]);

  const loadPlanes = async () => {
    try {
      const data = await planService.getPlanes();
      setPlanes(data || []);
    } catch (error) {
      console.error('Error al cargar planes:', error);
      setPlanes([]);
    } finally {
      setLoading(false);
    }
  };

  const loadSuscripcionActiva = async () => {
    try {
      const suscripcion = await suscripcionService.getMiSuscripcion();
      setSuscripcionActiva(suscripcion);
      
      if (suscripcion?.planId) {
        const plan = await planService.getPlanById(suscripcion.planId);
        setPlanActivo(plan);
      }
    } catch (error) {
      // Si no hay suscripción activa, no es un error
      if (error.response?.status !== 404) {
        console.error('Error al cargar suscripción:', error);
      }
      setSuscripcionActiva(null);
      setPlanActivo(null);
    }
  };

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSeleccionarPlan = async (plan) => {
    // Si no está autenticado, mostrar modal de registro
    if (!isAuthenticated) {
      setShowRegisterModal(true);
      setActiveTab('register');
      return;
    }

    // Solo las empresas pueden suscribirse a planes
    if (user?.rol !== 'Empresa') {
      setMensajeSuscripcion({
        tipo: 'error',
        texto: 'Solo las empresas pueden adquirir planes. Regístrate como empresa para continuar.'
      });
      setTimeout(() => setMensajeSuscripcion({ tipo: '', texto: '' }), 5000);
      return;
    }

    try {
      setSuscribiendoPlan(plan.id);
      setMensajeSuscripcion({ tipo: '', texto: '' });

      await suscripcionService.crearSuscripcion(plan.id);

      // Recargar la suscripción activa
      await loadSuscripcionActiva();

      setMensajeSuscripcion({
        tipo: 'success',
        texto: `¡Felicidades! Te has suscrito al plan "${plan.nombre}" exitosamente. Ya puedes crear tus perfiles comerciales.`
      });

      // Redirigir al dashboard después de 2 segundos
      setTimeout(() => {
        navigate('/empresa/dashboard');
      }, 2000);

    } catch (error) {
      console.error('Error al suscribirse:', error);
      const mensajeError = error.response?.data?.message || 'Error al procesar la suscripción. Intenta de nuevo.';
      setMensajeSuscripcion({
        tipo: 'error',
        texto: mensajeError
      });
    } finally {
      setSuscribiendoPlan(null);
    }
  };

  return (
    <div className="landing-page">
      {/* Navigation */}
      <nav className="landing-nav">
        <div className="nav-container">
          <div className="nav-logo">
            <img src={logo} alt="MarketLink Logo" className="logo-icon-image" />
            <span className="logo-text">MarketLink</span>
          </div>
          <div className="nav-links">
            <button onClick={() => scrollToSection('features')} className="nav-link">Características</button>
            <button onClick={() => scrollToSection('plans')} className="nav-link">Planes</button>
            <button onClick={() => scrollToSection('team')} className="nav-link">Equipo</button>
            <button onClick={() => scrollToSection('testimonials')} className="nav-link">Testimonios</button>
            {isAuthenticated ? (
              <>
                {(user?.rol === 'Administrador' || user?.rol === 'Empresa') && (
                  <Link to={user?.rol === 'Empresa' ? '/empresa/dashboard' : '/admin/dashboard'} className="btn-nav-primary">
                    {user?.rol === 'Administrador' ? 'Admin Panel' : 'Dashboard'}
                  </Link>
                )}
                <div 
                  className="home-user-menu"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowUserMenu(!showUserMenu);
                  }}
                >
                  <div className="home-user-avatar">
                    {user?.nombre?.charAt(0).toUpperCase()}
                  </div>
                  <span className="home-user-name">{user?.nombre}</span>
                  <div 
                    className={`home-user-dropdown ${showUserMenu ? 'show' : ''}`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="home-user-info-header">
                      <div className="home-user-info-avatar">
                        {user?.nombre?.charAt(0).toUpperCase()}
                      </div>
                      <div className="home-user-info-details">
                        <div className="home-user-info-name">{user?.nombre}</div>
                        <div className="home-user-info-role">{user?.rol}</div>
                      </div>
                    </div>
                    <div className="home-user-dropdown-divider"></div>
                    {user?.rol === 'Administrador' && (
                      <Link to="/admin/dashboard" className="home-dropdown-item">
                        Panel Admin
                      </Link>
                    )}
                    {user?.rol === 'Empresa' && (
                      <Link to="/empresa/dashboard" className="home-dropdown-item">
                        Panel Empresa
                      </Link>
                    )}
                    <button 
                      onClick={() => {
                        logout();
                        // Usar window.location para evitar que ProtectedRoute redirija a /login
                        window.location.href = '/';
                      }} 
                      className="home-dropdown-item home-dropdown-logout"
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
              </>
            ) : (
              <>
                <button onClick={() => setShowLoginModal(true)} className="btn-nav-secondary">
                  Iniciar Sesión
                </button>
                <button onClick={() => { setShowRegisterModal(true); setActiveTab('register'); }} className="btn-nav-primary">
                  Registrarse
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

        {/* Hero Section */}
          <section className="hero-section">
        <div className="hero-background">
          <div className="gradient-orb orb-1"></div>
          <div className="gradient-orb orb-2"></div>
          <div className="gradient-orb orb-3"></div>
        </div>
            <div className="hero-content">
          <div className="hero-badge">
            <span>✨ La plataforma de conexión comercial</span>
          </div>
          <h1 className="hero-title">
            Conecta tu negocio con
            <span className="gradient-text"> miles de clientes</span>
          </h1>
          <p className="hero-subtitle">
            MarketLink es la plataforma que visibiliza, conecta y potencia tu negocio.
            Llega a cada rincón del país y escala tu marca como nunca antes.
          </p>
          <div className="hero-cta">
            <div className="download-buttons">
              <button className="btn-download-app">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 20.5v-17c0-.59.34-1.11.84-1.35L13.69 12l-9.85 9.85c-.5-.24-.84-.76-.84-1.35zm13.81-5.38L6.05 21.34l8.49-8.49 2.27 2.27zm4.95-4.56l-2.27 2.27-2.27-2.27 2.27-2.27 2.27 2.27zm-4.56 4.56l-2.27 2.27-2.27-2.27 2.27-2.27 2.27 2.27z"/>
                </svg>
                Google Play
              </button>
              <button className="btn-download-app">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                </svg>
                App Store
              </button>
            </div>
            <button onClick={() => scrollToSection('plans')} className="btn-secondary">
              Ver Planes
            </button>
          </div>
          <div className="hero-stats">
            <div className="stat-item">
              <div className="stat-number">10K+</div>
              <div className="stat-label">Negocios Registrados</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">50K+</div>
              <div className="stat-label">Usuarios Activos</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">100K+</div>
              <div className="stat-label">Productos Disponibles</div>
            </div>
          </div>
        </div>
        <div className="hero-image">
          <div className="phone-mockup">
            <div className="phone-screen"></div>
          </div>
            </div>
          </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <div className="section-container">
          <div className="section-header">
            <h2 className="section-title">¿Qué nos hace únicos?</h2>
            <p className="section-subtitle">
              Potencia tu negocio con herramientas diseñadas para el éxito
            </p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                  <line x1="12" y1="22.08" x2="12" y2="12"></line>
                </svg>
              </div>
              <h3 className="feature-title">Visibilidad Total</h3>
              <p className="feature-description">
                Tu negocio visible en cada rincón del país. Sin límites geográficos, sin restricciones.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                  <path d="M2 17l10 5 10-5"></path>
                  <path d="M2 12l10 5 10-5"></path>
                </svg>
              </div>
              <h3 className="feature-title">Escalabilidad Ilimitada</h3>
              <p className="feature-description">
                Expande tu negocio a múltiples ciudades y categorías en un mismo día.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </div>
              <h3 className="feature-title">Sin Comisiones</h3>
              <p className="feature-description">
                Vende directamente sin pagar comisiones. Todo el beneficio es tuyo.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="1" x2="12" y2="23"></line>
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                </svg>
              </div>
              <h3 className="feature-title">Marketplace de Descuentos</h3>
              <p className="feature-description">
                Promociona tus ofertas y atrae clientes con nuestro sistema de descuentos.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                  <polyline points="7.5 4.21 12 6.81 16.5 4.21"></polyline>
                  <polyline points="7.5 19.79 7.5 14.6 3 12"></polyline>
                  <polyline points="21 12 16.5 14.6 16.5 19.79"></polyline>
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                  <line x1="12" y1="22.08" x2="12" y2="12"></line>
                </svg>
              </div>
              <h3 className="feature-title">Analytics Avanzados</h3>
              <p className="feature-description">
                Data exclusiva del comportamiento de tus clientes. Toma decisiones informadas.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                </svg>
              </div>
              <h3 className="feature-title">Contacto Directo</h3>
              <p className="feature-description">
                Comunícate directamente con tus clientes. Construye relaciones duraderas.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Plans Section */}
      <section id="plans" className="plans-section">
        <div className="section-container">
          <div className="section-header">
            <h2 className="section-title">Elige el plan perfecto</h2>
            <p className="section-subtitle">
              Planes diseñados para hacer crecer tu negocio
            </p>
          </div>
          
          {/* Mensaje de suscripción */}
          {mensajeSuscripcion.texto && (
            <div className={`suscripcion-mensaje ${mensajeSuscripcion.tipo}`}>
              {mensajeSuscripcion.tipo === 'success' ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
              )}
              <span>{mensajeSuscripcion.texto}</span>
              <button 
                className="mensaje-close"
                onClick={() => setMensajeSuscripcion({ tipo: '', texto: '' })}
              >
                ×
              </button>
            </div>
          )}

          {loading ? (
            <div className="plans-loading">
              <div className="loading-spinner"></div>
            </div>
          ) : (
            <div className="plans-grid">
              {planes.map((plan) => (
                <div key={plan.id} className="plan-card">
                  {plan.nombre.toLowerCase().includes('básico') && (
                    <div className="plan-badge">Popular</div>
                  )}
                  <div className="plan-header">
                    <h3 className="plan-name">{plan.nombre}</h3>
                    <div className="plan-price">
                      <span className="price-amount">Bs {plan.precio}</span>
                      <span className="price-period">
                        /{plan.duracionDias === 30 ? 'mes' : plan.duracionDias === 365 ? 'año' : `${plan.duracionDias} días`}
                        </span>
                    </div>
                    {plan.descripcion && (
                      <p className="plan-description">{plan.descripcion}</p>
                    )}
                  </div>
                  <ul className="plan-features">
                    <li>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                      {plan.maxPerfilesComerciales} Perfil{plan.maxPerfilesComerciales > 1 ? 'es' : ''} Comercial{plan.maxPerfilesComerciales > 1 ? 'es' : ''}
                    </li>
                    <li>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                      {plan.maxProductos === 0 ? 'Productos Ilimitados' : `${plan.maxProductos} Productos`}
                    </li>
                    <li>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                      Duración: {plan.duracionDias} días
                    </li>
                  </ul>
                  <button 
                    className={`plan-button ${planActivo?.id === plan.id ? 'plan-selected' : ''}`}
                    onClick={() => handleSeleccionarPlan(plan)}
                    disabled={suscribiendoPlan === plan.id || (planActivo?.id === plan.id)}
                  >
                    {suscribiendoPlan === plan.id 
                      ? 'Procesando...' 
                      : planActivo?.id === plan.id
                      ? '✓ Plan Seleccionado'
                      : (isAuthenticated ? 'Seleccionar Plan' : 'Comenzar Ahora')
                    }
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        </section>

      {/* Team Section */}
      <section id="team" className="team-section">
        <div className="section-container">
          <div className="section-header">
            <h2 className="section-title">Nuestro Equipo</h2>
            <p className="section-subtitle">
              Los creadores detrás de MarketLink
            </p>
          </div>
          <div className="team-grid">
            <div className="team-member">
              <div className="member-image">
                <img src="/images/team/1.jpeg" alt="Creador 1" className="member-img-creator1" onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }} />
                <div className="member-image-placeholder" style={{ display: 'none' }}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                </div>
              </div>
              <div className="member-info">
                <h3 className="member-name">Luigi Encinas Pillon</h3>
                <p className="member-role">Fullstack en Móvil</p>
                <div className="member-social">
                  <a href="https://www.linkedin.com/in/luiyi-mateo-encinas-a068651b9/" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="LinkedIn">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"></path>
                      <circle cx="4" cy="4" r="2"></circle>
                    </svg>
                  </a>
                  <a href="https://github.com/luiyi231" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="GitHub">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
            <div className="team-member">
              <div className="member-image">
                <img src="/images/team/2.jpeg" alt="Creador 2" onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }} />
                <div className="member-image-placeholder" style={{ display: 'none' }}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                </div>
              </div>
              <div className="member-info">
                <h3 className="member-name">Josue Padilla Rosales</h3>
                <p className="member-role">Backend</p>
                <div className="member-social">
                  <a href="https://www.linkedin.com/in/josue-padilla-rosales-3b8635180/" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="LinkedIn">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"></path>
                      <circle cx="4" cy="4" r="2"></circle>
                    </svg>
                  </a>
                  <a href="https://github.com/JosuePadillaUnivalle" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="GitHub">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
            <div className="team-member">
              <div className="member-image">
                <img src="/images/team/3.jpeg" alt="Creador 3" onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }} />
                <div className="member-image-placeholder" style={{ display: 'none' }}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                </div>
              </div>
              <div className="member-info">
                <h3 className="member-name">Diego Antezana Moyano</h3>
                <p className="member-role">Fullstack Web</p>
                <div className="member-social">
                  <a href="https://www.linkedin.com/in/moyano-antezana-moyano-160254393/" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="LinkedIn">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"></path>
                      <circle cx="4" cy="4" r="2"></circle>
                    </svg>
                  </a>
                  <a href="https://github.com/LainxGoy" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="GitHub">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
            <div className="team-member">
              <div className="member-image">
                <img src="/images/team/4.jpeg" alt="Creador 4" onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }} />
                <div className="member-image-placeholder" style={{ display: 'none' }}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                </div>
              </div>
              <div className="member-info">
                <h3 className="member-name">Katleen Barrientos Rodriguez</h3>
                <p className="member-role">Documentación</p>
                <div className="member-social">
                  <a href="#" className="social-link" aria-label="LinkedIn">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"></path>
                      <circle cx="4" cy="4" r="2"></circle>
                    </svg>
                  </a>
                  <a href="#" className="social-link" aria-label="GitHub">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
            <div className="team-member">
              <div className="member-image">
                <img src="/images/team/5.jpeg" alt="Creador 5" onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }} />
                <div className="member-image-placeholder" style={{ display: 'none' }}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                </div>
              </div>
              <div className="member-info">
                <h3 className="member-name">Gredzy Mariaca Montero</h3>
                <p className="member-role">Frontend</p>
                <div className="member-social">
                  <a href="https://www.linkedin.com/in/gredzy-mariaca-69520a188/" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="LinkedIn">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"></path>
                      <circle cx="4" cy="4" r="2"></circle>
                    </svg>
                  </a>
                  <a href="https://github.com/GredzyM" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="GitHub">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="testimonials-section">
        <div className="section-container">
          <div className="testimonials-header-wrapper">
            <div className="testimonials-header-content">
              <div className="testimonials-header-text">
                <p className="testimonials-label">POR QUÉ NOS ELOGIAN</p>
                <h2 className="section-title">Testimonios de Nuestros Clientes</h2>
                <p className="testimonials-subtitle">Visibilizarlas en Playstore</p>
                <div className="testimonials-divider"></div>
              </div>
              <div className="testimonials-rating">
                <div className="rating-number">4.6</div>
                <div className="rating-label">sobre 5</div>
              </div>
            </div>
            <div className="testimonials-image">
              <img 
                src="/images/testimonials/hombre-sonrisa.png" 
                alt="Cliente satisfecho" 
                onError={(e) => {
                  // Intentar con diferentes extensiones
                  const img = e.target;
                  const baseSrc = img.src.replace(/\.(jpg|jpeg|png|webp)$/i, '');
                  const extensions = ['.png', '.jpg', '.jpeg', '.webp'];
                  const currentExt = img.src.match(/\.(jpg|jpeg|png|webp)$/i)?.[0] || '.png';
                  let extIndex = extensions.indexOf(currentExt);
                  
                  if (extIndex < extensions.length - 1) {
                    img.src = baseSrc + extensions[extIndex + 1];
                  } else {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }
                }}
              />
              <div className="testimonials-image-placeholder" style={{ display: 'none' }}>
                <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                    </div>
            </div>
          </div>
          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="testimonial-rating">
                {'★'.repeat(5)}
              </div>
              <p className="testimonial-text">
                "MarketLink transformó mi negocio. En solo un mes, mis ventas aumentaron un 300%. 
                La mejor inversión que he hecho."
              </p>
              <div className="testimonial-author">
                <div className="author-avatar">MC</div>
                <div className="author-info">
                  <div className="author-name">María Castro</div>
                  <div className="author-role">Dueña de Tienda</div>
                </div>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="testimonial-rating">
                {'★'.repeat(5)}
              </div>
              <p className="testimonial-text">
                "La plataforma es increíblemente fácil de usar. Ahora tengo clientes de todo el país 
                sin necesidad de tener presencia física en cada ciudad."
              </p>
              <div className="testimonial-author">
                <div className="author-avatar">JR</div>
                <div className="author-info">
                  <div className="author-name">Juan Rodríguez</div>
                  <div className="author-role">CEO, Tech Solutions</div>
                </div>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="testimonial-rating">
                {'★'.repeat(5)}
              </div>
              <p className="testimonial-text">
                "Los analytics me ayudan a entender mejor a mis clientes. Cada decisión que tomo ahora 
                está respaldada por datos reales."
              </p>
              <div className="testimonial-author">
                <div className="author-avatar">LS</div>
                <div className="author-info">
                  <div className="author-name">Laura Sánchez</div>
                  <div className="author-role">Directora de Marketing</div>
                </div>
              </div>
            </div>
          </div>
          <div className="testimonials-footer">
            <div className="testimonials-count">373 Opiniones</div>
            <button 
              className="btn-download-testimonials"
              onClick={() => {
                // Scroll al inicio donde están los botones de descarga
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              DESCARGAR AHORA
            </button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-container">
          <h2 className="cta-title">¿Listo para hacer crecer tu negocio?</h2>
          <p className="cta-subtitle">
            Únete a miles de empresas que ya están escalando con MarketLink
          </p>
          <div className="cta-buttons">
            <button 
              onClick={() => {
                if (!isAuthenticated) {
                  setShowRegisterModal(true);
                  setActiveTab('register');
                } else {
                  scrollToSection('plans');
                }
              }}
              className="btn-cta-primary"
            >
              Comenzar Ahora
            </button>
            <div className="download-buttons-secondary">
              <button className="btn-download-app-secondary">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 20.5v-17c0-.59.34-1.11.84-1.35L13.69 12l-9.85 9.85c-.5-.24-.84-.76-.84-1.35zm13.81-5.38L6.05 21.34l8.49-8.49 2.27 2.27zm4.95-4.56l-2.27 2.27-2.27-2.27 2.27-2.27 2.27 2.27zm-4.56 4.56l-2.27 2.27-2.27-2.27 2.27-2.27 2.27 2.27z"/>
                </svg>
                Google Play
              </button>
              <button className="btn-download-app-secondary">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                </svg>
                App Store
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-container">
          <div className="footer-brand">
            <div className="footer-logo">
              <div className="logo-icon">M</div>
              <span className="logo-text">MarketLink</span>
            </div>
            <p className="footer-description">
              La plataforma que conecta negocios con clientes en todo el país.
            </p>
          </div>
          <div className="footer-links">
            <div className="footer-column">
              <h4 className="footer-title">Producto</h4>
              <a href="#features" className="footer-link">Características</a>
              <a href="#plans" className="footer-link">Planes</a>
              <a href="#team" className="footer-link">Equipo</a>
              <button onClick={() => setShowLoginModal(true)} className="footer-link">Iniciar Sesión</button>
            </div>
            <div className="footer-column">
              <h4 className="footer-title">Empresa</h4>
              <a href="#testimonials" className="footer-link">Testimonios</a>
              <button className="footer-link">Soporte</button>
              <button className="footer-link">Contacto</button>
                  </div>
            <div className="footer-column">
              <h4 className="footer-title">Legal</h4>
              <button className="footer-link">Términos</button>
              <button className="footer-link">Privacidad</button>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2025 MarketLink. Todos los derechos reservados.</p>
        </div>
      </footer>

      {/* Login Modal */}
      {showLoginModal && (
        <LoginModal 
          onClose={() => setShowLoginModal(false)}
          onSwitchToRegister={() => {
            setShowLoginModal(false);
            setShowRegisterModal(true);
            setActiveTab('register');
          }}
        />
      )}

      {/* Register Modal */}
      {showRegisterModal && (
        <RegisterModal 
          onClose={() => setShowRegisterModal(false)}
          onSwitchToLogin={() => {
            setShowRegisterModal(false);
            setShowLoginModal(true);
            setActiveTab('login');
          }}
          activeTab={activeTab}
        />
      )}
    </div>
  );
}

// Login Modal Component
function LoginModal({ onClose, onSwitchToRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);

    if (result.success) {
      onClose();
      window.location.reload();
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        <h2 className="modal-title">Iniciar Sesión</h2>
        {error && <div className="modal-error">{error}</div>}
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="tu@email.com"
            />
          </div>
          <div className="form-group">
            <label>Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-modal-primary">
            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>
        <div className="modal-footer">
          <p>¿No tienes cuenta? <button onClick={onSwitchToRegister} className="link-button">Regístrate</button></p>
        </div>
      </div>
    </div>
  );
}

// Register Modal Component
function RegisterModal({ onClose, onSwitchToLogin, activeTab }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    nombre: '',
    apellido: '',
    telefono: '',
    rol: 'Cliente'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { registro } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await registro(formData);

    if (result.success) {
      onClose();
      window.location.reload();
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-content-large" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        <h2 className="modal-title">Crear Cuenta</h2>
        {error && <div className="modal-error">{error}</div>}
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-row">
            <div className="form-group">
              <label>Nombre</label>
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
                placeholder="Juan"
              />
            </div>
            <div className="form-group">
              <label>Apellido</label>
              <input
                type="text"
                name="apellido"
                value={formData.apellido}
                onChange={handleChange}
                required
                placeholder="Pérez"
              />
            </div>
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="tu@email.com"
            />
          </div>
          <div className="form-group">
            <label>Contraseña</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="••••••••"
              minLength="6"
            />
          </div>
          <div className="form-group">
            <label>Teléfono (opcional)</label>
            <input
              type="tel"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              placeholder="1234567890"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-modal-primary">
            {loading ? 'Registrando...' : 'Registrarse'}
          </button>
        </form>
        <div className="modal-footer">
          <p>¿Ya tienes cuenta? <button onClick={onSwitchToLogin} className="link-button">Inicia sesión</button></p>
          <button 
            onClick={() => {
              onClose();
              navigate('/registro-empresa');
            }} 
            className="link-button"
          >
            ¿Eres una empresa? Regístrate aquí
          </button>
        </div>
      </div>
    </div>
  );
}
