import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './RegistroEmpresa.css';

export default function RegistroEmpresa() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    nombre: '',
    apellido: '',
    telefono: '',
    razonSocial: '',
    nit: '',
    direccion: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { registroEmpresa } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validarEmail = (email) => {
    if (!email || email.trim() === '') {
      return false;
    }

    // Verificar que tenga exactamente un @
    const arrobaIndex = email.indexOf('@');
    if (arrobaIndex === -1 || email.indexOf('@', arrobaIndex + 1) !== -1) {
      return false;
    }

    // Validar parte antes del @
    const parteLocal = email.substring(0, arrobaIndex);
    if (parteLocal.length === 0) {
      return false;
    }

    // Verificar que no empiece ni termine con . - _
    if (parteLocal.startsWith('.') || parteLocal.startsWith('-') || parteLocal.startsWith('_') ||
        parteLocal.endsWith('.') || parteLocal.endsWith('-') || parteLocal.endsWith('_')) {
      return false;
    }

    // Verificar que solo contenga caracteres alfanuméricos y . - _
    if (!/^[a-zA-Z0-9._-]+$/.test(parteLocal)) {
      return false;
    }

    // Validar parte después del @
    const parteDominio = email.substring(arrobaIndex + 1);
    if (parteDominio.length === 0) {
      return false;
    }

    // Verificar que tenga al menos un punto
    if (!parteDominio.includes('.')) {
      return false;
    }

    // Verificar que el dominio tenga al menos un carácter antes del punto
    const puntoIndex = parteDominio.indexOf('.');
    if (puntoIndex === 0) {
      return false;
    }

    // Verificar que después del último punto haya al menos un carácter
    const ultimoPuntoIndex = parteDominio.lastIndexOf('.');
    if (ultimoPuntoIndex === parteDominio.length - 1) {
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validar email
    if (!validarEmail(formData.email)) {
      setError('Email inválido. Use solo letras, números y los símbolos . - _ antes del @');
      return;
    }

    setLoading(true);

    const result = await registroEmpresa(formData);

    if (result.success) {
      navigate('/empresa/dashboard');
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  return (
    <div className="registro-empresa-container">
      <div className="registro-empresa-card">
        <h1>ExpandeBO</h1>
        <h2>Registrar Empresa</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="empresa@email.com"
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
            <label>Razón Social</label>
            <input
              type="text"
              name="razonSocial"
              value={formData.razonSocial}
              onChange={handleChange}
              required
              placeholder="Mi Empresa S.A."
            />
          </div>
          <div className="form-group">
            <label>NIT</label>
            <input
              type="text"
              name="nit"
              value={formData.nit}
              onChange={handleChange}
              required
              placeholder="123456789"
            />
          </div>
          <div className="form-group">
            <label>Dirección (opcional)</label>
            <input
              type="text"
              name="direccion"
              value={formData.direccion}
              onChange={handleChange}
              placeholder="Calle Principal 123"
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
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Registrando...' : 'Registrar Empresa'}
          </button>
        </form>
        <div className="registro-empresa-links">
          <Link to="/login">¿Ya tienes cuenta? Inicia sesión</Link>
        </div>
      </div>
    </div>
  );
}


