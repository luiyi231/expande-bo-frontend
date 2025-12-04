import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { subcategoriaService } from '../../services/subcategoriaService';
import { categoriaService } from '../../services/categoriaService';
import './Subcategorias.css';

export default function Subcategorias() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [subcategorias, setSubcategorias] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSubcategoria, setEditingSubcategoria] = useState(null);
  const [formData, setFormData] = useState({
    categoriaId: '',
    nombre: '',
    descripcion: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [subcats, cats] = await Promise.all([
        subcategoriaService.getSubcategorias(),
        categoriaService.getCategorias()
      ]);
      setSubcategorias(subcats);
      setCategorias(cats);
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
      if (editingSubcategoria) {
        await subcategoriaService.updateSubcategoria(editingSubcategoria.id, formData);
      } else {
        await subcategoriaService.createSubcategoria(formData);
      }
      await loadData();
      closeModal();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al guardar subcategoría');
    }
  };

  const handleEdit = (subcategoria) => {
    setEditingSubcategoria(subcategoria);
    setFormData({
      categoriaId: subcategoria.categoriaId || '',
      nombre: subcategoria.nombre || '',
      descripcion: subcategoria.descripcion || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar esta subcategoría?')) return;
    try {
      await subcategoriaService.deleteSubcategoria(id);
      await loadData();
    } catch (error) {
      alert('Error al eliminar subcategoría');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingSubcategoria(null);
    setFormData({ categoriaId: '', nombre: '', descripcion: '' });
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  const getCategoriaNombre = (categoriaId) => {
    const categoria = categorias.find(c => c.id === categoriaId);
    return categoria?.nombre || 'Sin categoría';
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
            <h1>Gestión de Subcategorías</h1>
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary-admin">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Nueva Subcategoría
          </button>
        </div>

        {loading ? (
          <p>Cargando subcategorías...</p>
        ) : (
          <div className="subcategorias-grid">
            {subcategorias.map((subcategoria) => (
              <div key={subcategoria.id} className="subcategoria-card">
                <div className="subcategoria-badge">
                  {getCategoriaNombre(subcategoria.categoriaId)}
                </div>
                <h3>{subcategoria.nombre}</h3>
                <p>{subcategoria.descripcion}</p>
                <div className="subcategoria-actions">
                  <button
                    onClick={() => handleEdit(subcategoria)}
                    className="btn-edit"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(subcategoria.id)}
                    className="btn-delete"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {showModal && (
          <div className="modal-overlay" onClick={closeModal}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>{editingSubcategoria ? 'Editar' : 'Nueva'} Subcategoría</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Categoría *</label>
                  <select
                    value={formData.categoriaId}
                    onChange={(e) =>
                      setFormData({ ...formData, categoriaId: e.target.value })
                    }
                    required
                  >
                    <option value="">Selecciona una categoría</option>
                    {categorias.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nombre}
                      </option>
                    ))}
                  </select>
                </div>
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
                <div className="modal-actions">
                  <button type="button" onClick={closeModal} className="btn-cancel">
                    Cancelar
                  </button>
                  <button type="submit" className="btn-primary">
                    {editingSubcategoria ? 'Actualizar' : 'Crear'}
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


