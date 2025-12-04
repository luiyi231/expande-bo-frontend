import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { empresaService } from '../../services/empresaService';
import './Empresas.css';

export default function Empresas() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [empresas, setEmpresas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEmpresas();
  }, []);

  const loadEmpresas = async () => {
    try {
      setLoading(true);
      const data = await empresaService.getEmpresas();
      setEmpresas(data);
    } catch (error) {
      console.error('Error al cargar empresas:', error);
      alert('Error al cargar empresas');
    } finally {
      setLoading(false);
    }
  };

  const handleActivar = async (id) => {
    try {
      await empresaService.activarEmpresa(id);
      await loadEmpresas();
    } catch (error) {
      alert('Error al activar empresa');
    }
  };

  const handleSuspender = async (id) => {
    if (!confirm('¿Estás seguro de suspender esta empresa?')) return;
    try {
      await empresaService.suspenderEmpresa(id);
      await loadEmpresas();
    } catch (error) {
      alert('Error al suspender empresa');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar esta empresa? Esta acción no se puede deshacer.')) return;
    try {
      await empresaService.deleteEmpresa(id);
      await loadEmpresas();
    } catch (error) {
      alert('Error al eliminar empresa');
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  return (
    <div className="dashboard-container">
      {/* Header simplificado para admin */}
      <header className="admin-header">
        <div className="admin-header-content">
          <div className="admin-header-left">
            <Link to="/admin/dashboard" className="admin-logo-link">
              <div className="admin-logo-icon">M</div>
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
        <div className="admin-page-header">
          <div>
            <Link to="/admin/dashboard" className="back-link">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              Volver al Dashboard
            </Link>
            <h1>Gestión de Empresas</h1>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Cargando empresas...</p>
          </div>
        ) : (
          <div className="empresas-table-container">
            <table className="empresas-table">
              <thead>
                <tr>
                  <th>Razón Social</th>
                  <th>NIT</th>
                  <th>Email</th>
                  <th>Teléfono</th>
                  <th>Dirección</th>
                  <th>Estado</th>
                  <th>Fecha Registro</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {empresas.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="empty-state">
                      No hay empresas registradas
                    </td>
                  </tr>
                ) : (
                  empresas.map((empresa) => (
                    <tr key={empresa.id}>
                      <td className="empresa-name">{empresa.razonSocial}</td>
                      <td>{empresa.nit}</td>
                      <td>{empresa.email}</td>
                      <td>{empresa.telefono || '-'}</td>
                      <td>{empresa.direccion || '-'}</td>
                      <td>
                        <span className={`status-badge ${empresa.activa ? 'status-active' : 'status-inactive'}`}>
                          {empresa.activa ? 'Activa' : 'Suspendida'}
                        </span>
                      </td>
                      <td>
                        {new Date(empresa.fechaCreacion).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                      <td>
                        <div className="empresa-actions">
                          {empresa.activa ? (
                            <button
                              onClick={() => handleSuspender(empresa.id)}
                              className="btn-action btn-suspend"
                              title="Suspender empresa"
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10"></circle>
                                <line x1="12" y1="8" x2="12" y2="16"></line>
                              </svg>
                            </button>
                          ) : (
                            <button
                              onClick={() => handleActivar(empresa.id)}
                              className="btn-action btn-activate"
                              title="Activar empresa"
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="20 6 9 17 4 12"></polyline>
                              </svg>
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(empresa.id)}
                            className="btn-action btn-delete"
                            title="Eliminar empresa"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6"></polyline>
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

