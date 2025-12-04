import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { productoService } from '../../services/productoService';
import { perfilService } from '../../services/perfilService';
import { categoriaService } from '../../services/categoriaService';
import { subcategoriaService } from '../../services/subcategoriaService';
import logo from '../../assets/logo.webp';
import './Productos.css';

export default function Productos() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const perfilId = searchParams.get('perfilId');
  
  const [productos, setProductos] = useState([]);
  const [perfiles, setPerfiles] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [subcategorias, setSubcategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProducto, setEditingProducto] = useState(null);
  const [formData, setFormData] = useState({
    perfilComercialId: perfilId || '',
    nombre: '',
    descripcion: '',
    precio: '',
    categoriaId: '',
    subcategoriaId: '',
    imagenUrl: '',
    stock: '',
    disponible: true
  });

  useEffect(() => {
    loadData();
  }, [perfilId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [perfs, cats] = await Promise.all([
        perfilService.getMisPerfiles(),
        categoriaService.getCategorias()
      ]);
      setPerfiles(perfs);
      setCategorias(cats);

      if (perfilId) {
        const prods = await productoService.getProductosByPerfil(perfilId);
        setProductos(prods);
      }
    } catch (error) {
      console.error('Error al cargar datos:', error);
      alert('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const loadSubcategorias = async (categoriaId) => {
    if (!categoriaId) {
      setSubcategorias([]);
      return;
    }
    try {
      const subs = await subcategoriaService.getSubcategorias(categoriaId);
      setSubcategorias(subs);
    } catch (error) {
      console.error('Error al cargar subcategorías:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar precio
    const precio = parseFloat(formData.precio);
    if (isNaN(precio) || precio <= 0) {
      alert('El precio debe ser mayor a 0');
      return;
    }
    if (precio > 999999) {
      alert('El precio no puede ser mayor a 999999');
      return;
    }

    // Validar stock
    const stock = parseInt(formData.stock) || 0;
    if (stock < 0) {
      alert('El stock no puede ser negativo');
      return;
    }
    if (stock > 99999) {
      alert('El stock no puede ser mayor a 99999');
      return;
    }

    try {
      const dataToSend = {
        ...formData,
        precio: precio,
        stock: stock
      };
      
      if (editingProducto) {
        await productoService.updateProducto(editingProducto.id, dataToSend);
      } else {
        await productoService.createProducto(dataToSend);
      }
      await loadData();
      closeModal();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al guardar producto');
    }
  };

  const handleEdit = (producto) => {
    setEditingProducto(producto);
    setFormData({
      perfilComercialId: producto.perfilComercialId,
      nombre: producto.nombre || '',
      descripcion: producto.descripcion || '',
      precio: producto.precio?.toString() || '',
      categoriaId: producto.categoriaId || '',
      subcategoriaId: producto.subcategoriaId || '',
      imagenUrl: producto.imagenUrl || '',
      stock: producto.stock?.toString() || '0',
      disponible: producto.disponible !== false
    });
    if (producto.categoriaId) {
      loadSubcategorias(producto.categoriaId);
    }
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este producto?')) return;
    try {
      await productoService.deleteProducto(id);
      await loadData();
    } catch (error) {
      alert('Error al eliminar producto');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProducto(null);
    setFormData({
      perfilComercialId: perfilId || '',
      nombre: '',
      descripcion: '',
      precio: '',
      categoriaId: '',
      subcategoriaId: '',
      imagenUrl: '',
      stock: '',
      disponible: true
    });
    setSubcategorias([]);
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
      {/* Header simplificado para empresa */}
      <header className="admin-header">
        <div className="admin-header-content">
          <div className="admin-header-left">
            <Link to="/empresa/dashboard" className="admin-logo-link">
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
            <h1>Gestión de Productos</h1>
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary-admin">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Nuevo Producto
          </button>
        </div>

        {perfilId && (
          <div className="filter-info">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
            <p>Mostrando productos del perfil seleccionado</p>
          </div>
        )}

        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Cargando productos...</p>
          </div>
        ) : productos.length === 0 ? (
          <div className="empty-state">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <circle cx="8.5" cy="8.5" r="1.5"></circle>
              <polyline points="21 15 16 10 5 21"></polyline>
            </svg>
            <p>No tienes productos. Crea uno para empezar.</p>
          </div>
        ) : (
          <div className="productos-grid">
            {productos.map((producto) => (
              <div key={producto.id} className="producto-card">
                {producto.imagenUrl && (
                  <img src={producto.imagenUrl} alt={producto.nombre} />
                )}
                <div className="producto-badge">
                  {getCategoriaNombre(producto.categoriaId)}
                </div>
                <h3>{producto.nombre}</h3>
                <p>{producto.descripcion}</p>
                <div className="producto-info">
                  <p className="producto-precio">${producto.precio?.toFixed(2)}</p>
                  <p>Stock: {producto.stock}</p>
                  <p className={producto.disponible ? 'disponible' : 'no-disponible'}>
                    {producto.disponible ? 'Disponible' : 'No disponible'}
                  </p>
                </div>
                <div className="producto-actions">
                  <button
                    onClick={() => handleEdit(producto)}
                    className="btn-edit"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(producto.id)}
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
              <h2>{editingProducto ? 'Editar' : 'Nuevo'} Producto</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Perfil Comercial *</label>
                  <select
                    value={formData.perfilComercialId}
                    onChange={(e) =>
                      setFormData({ ...formData, perfilComercialId: e.target.value })
                    }
                    required
                    disabled={!!perfilId}
                  >
                    <option value="">Selecciona un perfil</option>
                    {perfiles.map((perfil) => (
                      <option key={perfil.id} value={perfil.id}>
                        {perfil.nombre}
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
                <div className="form-row">
                  <div className="form-group">
                    <label>Precio *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="999999"
                      value={formData.precio}
                      onChange={(e) =>
                        setFormData({ ...formData, precio: e.target.value })
                      }
                      required
                    />
                    <small style={{ color: '#666', fontSize: '12px' }}>
                      Máximo: 999999
                    </small>
                  </div>
                  <div className="form-group">
                    <label>Stock</label>
                    <input
                      type="number"
                      min="0"
                      max="99999"
                      value={formData.stock}
                      onChange={(e) =>
                        setFormData({ ...formData, stock: e.target.value })
                      }
                    />
                    <small style={{ color: '#666', fontSize: '12px' }}>
                      Máximo: 99999
                    </small>
                  </div>
                </div>
                <div className="form-group">
                  <label>Categoría</label>
                  <select
                    value={formData.categoriaId}
                    onChange={(e) => {
                      setFormData({ 
                        ...formData, 
                        categoriaId: e.target.value,
                        subcategoriaId: ''
                      });
                      loadSubcategorias(e.target.value);
                    }}
                  >
                    <option value="">Selecciona una categoría</option>
                    {categorias.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                {formData.categoriaId && (
                  <div className="form-group">
                    <label>Subcategoría</label>
                    <select
                      value={formData.subcategoriaId}
                      onChange={(e) =>
                        setFormData({ ...formData, subcategoriaId: e.target.value })
                      }
                    >
                      <option value="">Selecciona una subcategoría</option>
                      {subcategorias.map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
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
                <div className="form-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.disponible}
                      onChange={(e) =>
                        setFormData({ ...formData, disponible: e.target.checked })
                      }
                    />
                    {' '}Disponible
                  </label>
                </div>
                <div className="modal-actions">
                  <button type="button" onClick={closeModal} className="btn-cancel">
                    Cancelar
                  </button>
                  <button type="submit" className="btn-primary">
                    {editingProducto ? 'Actualizar' : 'Crear'}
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


