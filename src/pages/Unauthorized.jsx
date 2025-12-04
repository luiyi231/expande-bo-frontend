import { Link } from 'react-router-dom';
import Header from '../components/Header';
import './Unauthorized.css';

export default function Unauthorized() {
  return (
    <div className="unauthorized-container">
      <Header />
      <div className="unauthorized-content">
        <h1>403</h1>
        <h2>Acceso No Autorizado</h2>
        <p>No tienes permisos para acceder a esta página.</p>
        <Link to="/" className="btn-home">
          Volver al Inicio
        </Link>
      </div>
    </div>
  );
}


