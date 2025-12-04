import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { perfilService } from '../services/perfilService';
import { productoService } from '../services/productoService';
import Header from '../components/Header';
import './Tienda.css';

export default function Tienda() {
  const { id } = useParams();
  const [perfil, setPerfil] = useState(null);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const [perf, prods] = await Promise.all([
        perfilService.getPerfilById(id),
        productoService.getProductosByPerfil(id)
      ]);
      setPerfil(perf);
      setProductos(prods);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="tienda-page">
        <Header />
        <div className="loading-container">Cargando...</div>
      </div>
    );
  }

  if (!perfil) {
    return (
      <div className="tienda-page">
        <Header />
        <div className="error-container">Tienda no encontrada</div>
      </div>
    );
  }

  return (
    <div className="tienda-page">
      <Header />
      <div className="tienda-content">
        {/* Header de la tienda */}
        <div className="tienda-header">
          {perfil.imagenUrl ? (
            <div className="tienda-cover" style={{ backgroundImage: `url(${perfil.imagenUrl})` }}></div>
          ) : (
            <div className="tienda-cover-placeholder"></div>
          )}
          <div className="tienda-header-info">
            <h1 className="tienda-title">{perfil.nombre}</h1>
            {perfil.descripcion && (
              <p className="tienda-description">{perfil.descripcion}</p>
            )}
            <div className="tienda-details">
              {perfil.direccion && (
                <div className="tienda-detail-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                  <span>{perfil.direccion}</span>
                </div>
              )}
              {perfil.horarioApertura && (
                <div className="tienda-detail-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                  <span>{perfil.horarioApertura} - {perfil.horarioCierre}</span>
                </div>
              )}
              {perfil.telefono && (
                <div className="tienda-detail-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                  </svg>
                  <span>{perfil.telefono}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Productos */}
        <div className="tienda-products-section">
          <h2 className="section-title">Productos ({productos.length})</h2>
          {productos.length === 0 ? (
            <div className="empty-products">
              <p>Esta tienda aún no tiene productos disponibles</p>
            </div>
          ) : (
            <div className="products-grid-tienda">
              {productos.map((producto) => (
                <Link
                  key={producto.id}
                  to={`/producto/${producto.id}`}
                  className="product-card-tienda"
                >
                  {producto.imagenUrl ? (
                    <div className="product-image-tienda" style={{ backgroundImage: `url(${producto.imagenUrl})` }}></div>
                  ) : (
                    <div className="product-image-placeholder-tienda">
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                        <circle cx="8.5" cy="8.5" r="1.5"></circle>
                        <polyline points="21 15 16 10 5 21"></polyline>
                      </svg>
                    </div>
                  )}
                  <div className="product-info-tienda">
                    <h3 className="product-name-tienda">{producto.nombre}</h3>
                    {producto.descripcion && (
                      <p className="product-desc-tienda">{producto.descripcion}</p>
                    )}
                    <div className="product-footer-tienda">
                      <span className="product-price-tienda">Bs {producto.precio?.toFixed(2)}</span>
                      {producto.stock > 0 && (
                        <span className="product-stock">Stock: {producto.stock}</span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

