import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { perfilService } from '../../services/perfilService';
import { ciudadService } from '../../services/ciudadService';
import './Perfiles.css';

export default function Perfiles() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [perfiles, setPerfiles] = useState([]);
  const [ciudades, setCiudades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPerfil, setEditingPerfil] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    direccion: '',
    ciudadId: '',
    telefono: '',
    email: '',
    latitud: '',
    longitud: '',
    imagenUrl: '',
    horarioApertura: '',
    horarioCierre: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [perfs, cities] = await Promise.all([
        perfilService.getMisPerfiles(),
        ciudadService.getCiudades()
      ]);
      setPerfiles(perfs);
      setCiudades(cities);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      alert('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSend = {
        ...formData,
        latitud: formData.latitud ? parseFloat(formData.latitud) : null,
        longitud: formData.longitud ? parseFloat(formData.longitud) : null
      };
      
      if (editingPerfil) {
        await perfilService.updatePerfil(editingPerfil.id, dataToSend);
      } else {
        await perfilService.createPerfil(dataToSend);
      }
      await loadData();
      closeModal();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al guardar perfil');
    }
  };

  const handleEdit = (perfil) => {
    setEditingPerfil(perfil);
    setFormData({
      nombre: perfil.nombre || '',
      descripcion: perfil.descripcion || '',
      direccion: perfil.direccion || '',
      ciudadId: perfil.ciudadId || '',
      telefono: perfil.telefono || '',
      email: perfil.email || '',
      latitud: perfil.latitud?.toString() || '',
      longitud: perfil.longitud?.toString() || '',
      imagenUrl: perfil.imagenUrl || '',
      horarioApertura: perfil.horarioApertura || '',
      horarioCierre: perfil.horarioCierre || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este perfil comercial?')) return;
    try {
      // Nota: Necesitarías agregar un método delete en el servicio
      alert('Funcionalidad de eliminar pendiente');
    } catch (error) {
      alert('Error al eliminar perfil');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingPerfil(null);
    setFormData({
      nombre: '',
      descripcion: '',
      direccion: '',
      ciudadId: '',
      telefono: '',
      email: '',
      latitud: '',
      longitud: '',
      imagenUrl: '',
      horarioApertura: '',
      horarioCierre: ''
    });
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
            <Link to="/empresa/dashboard" className="admin-logo-link">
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
                <span className="admin-user-role">Empresa</span>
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
            <Link to="/empresa/dashboard" className="back-link">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              Volver al Dashboard
            </Link>
            <h1>Gestión de Perfiles</h1>
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary-admin">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Nuevo Perfil
          </button>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Cargando perfiles...</p>
          </div>
        ) : perfiles.length === 0 ? (
          <div className="empty-state">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            <p>No tienes perfiles comerciales. Crea uno para empezar.</p>
          </div>
        ) : (
          <div className="perfiles-grid">
            {perfiles.map((perfil) => (
              <div key={perfil.id} className="perfil-card">
                {perfil.imagenUrl && (
                  <img src={perfil.imagenUrl} alt={perfil.nombre} />
                )}
                <h3>{perfil.nombre}</h3>
                <p>{perfil.descripcion}</p>
                <div className="perfil-info">
                  <p><strong>Dirección:</strong> {perfil.direccion}</p>
                  {perfil.telefono && <p><strong>Tel:</strong> {perfil.telefono}</p>}
                  {perfil.horarioApertura && (
                    <p><strong>Horario:</strong> {perfil.horarioApertura} - {perfil.horarioCierre}</p>
                  )}
                </div>
                <div className="perfil-actions">
                  <button
                    onClick={() => handleEdit(perfil)}
                    className="btn-edit"
                  >
                    Editar
                  </button>
                  <Link
                    to={`/empresa/productos?perfilId=${perfil.id}`}
                    className="btn-products"
                  >
                    Ver Productos
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {showModal && (
          <div className="modal-overlay" onClick={closeModal}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>{editingPerfil ? 'Editar' : 'Nuevo'} Perfil Comercial</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Nombre *</label>
                  <input
                    type="text"
                    value={formData.nombre}
                    onChange={(e) =>
                      setFormData({ ...formData, nombre: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Descripción</label>
                  <textarea
                    value={formData.descripcion}
                    onChange={(e) =>
                      setFormData({ ...formData, descripcion: e.target.value })
                    }
                    rows="3"
                  />
                </div>
                <div className="form-group">
                  <label>Dirección</label>
                  <input
                    type="text"
                    value={formData.direccion}
                    onChange={(e) =>
                      setFormData({ ...formData, direccion: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Ciudad</label>
                  <select
                    value={formData.ciudadId}
                    onChange={(e) =>
                      setFormData({ ...formData, ciudadId: e.target.value })
                    }
                  >
                    <option value="">Selecciona una ciudad</option>
                    {ciudades.map((ciudad) => (
                      <option key={ciudad.id} value={ciudad.id}>
                        {ciudad.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Teléfono</label>
                    <input
                      type="tel"
                      value={formData.telefono}
                      onChange={(e) =>
                        setFormData({ ...formData, telefono: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Latitud</label>
                    <input
                      type="number"
                      step="any"
                      value={formData.latitud}
                      onChange={(e) =>
                        setFormData({ ...formData, latitud: e.target.value })
                      }
                      placeholder="4.6097"
                    />
                  </div>
                  <div className="form-group">
                    <label>Longitud</label>
                    <input
                      type="number"
                      step="any"
                      value={formData.longitud}
                      onChange={(e) =>
                        setFormData({ ...formData, longitud: e.target.value })
                      }
                      placeholder="-74.0817"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Horario Apertura</label>
                    <input
                      type="time"
                      value={formData.horarioApertura}
                      onChange={(e) =>
                        setFormData({ ...formData, horarioApertura: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Horario Cierre</label>
                    <input
                      type="time"
                      value={formData.horarioCierre}
                      onChange={(e) =>
                        setFormData({ ...formData, horarioCierre: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>URL de Imagen</label>
                  <input
                    type="url"
                    value={formData.imagenUrl}
                    onChange={(e) =>
                      setFormData({ ...formData, imagenUrl: e.target.value })
                    }
                    placeholder="https://ejemplo.com/imagen.jpg"
                  />
                </div>
                <div className="modal-actions">
                  <button type="button" onClick={closeModal} className="btn-cancel">
                    Cancelar
                  </button>
                  <button type="submit" className="btn-primary">
                    {editingPerfil ? 'Actualizar' : 'Crear'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


