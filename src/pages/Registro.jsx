import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Registro.css';

export default function Registro() {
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

    const result = await registro(formData);

    if (result.success) {
      // Redirigir según el rol
      const user = JSON.parse(localStorage.getItem('user'));
      if (user.rol === 'Administrador') {
        navigate('/admin/dashboard');
      } else if (user.rol === 'Empresa') {
        navigate('/empresa/dashboard');
      } else {
        // Clientes van a la página principal
        navigate('/');
      }
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  return (
    <div className="registro-container">
      <div className="registro-card">
        <h1>ExpandeBO</h1>
        <h2>Crear Cuenta</h2>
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
            {loading ? 'Registrando...' : 'Registrarse'}
          </button>
        </form>
        <div className="registro-links">
          <Link to="/login">¿Ya tienes cuenta? Inicia sesión</Link>
        </div>
      </div>
    </div>
  );
}


