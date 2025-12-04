import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Si ya está autenticado, redirigir al dashboard correspondiente
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.rol === 'Administrador') {
        navigate('/admin/dashboard', { replace: true });
      } else if (user.rol === 'Empresa') {
        navigate('/empresa/dashboard', { replace: true });
      } else {
        // Clientes van a la página principal
        navigate('/', { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(email, password);

      if (result.success) {
        // Redirigir según el rol
        const user = JSON.parse(localStorage.getItem('user'));
        if (user && user.rol === 'Administrador') {
          navigate('/admin/dashboard', { replace: true });
        } else if (user && user.rol === 'Empresa') {
          navigate('/empresa/dashboard', { replace: true });
        } else {
          // Clientes van a la página principal
          navigate('/', { replace: true });
        }
      } else {
        setError(result.message || 'Error al iniciar sesión. Verifica tus credenciales.');
      }
    } catch (err) {
      setError('Error de conexión. Verifica que el servidor esté funcionando.');
      console.error('Error en login:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>ExpandeBO</h1>
        <h2>Iniciar Sesión</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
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
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>
        <div className="login-links">
          <Link to="/registro">¿No tienes cuenta? Regístrate</Link>
          <Link to="/registro-empresa">Registrar Empresa</Link>
        </div>
      </div>
    </div>
  );
}


