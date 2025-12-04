import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Registro from './pages/Registro';
import RegistroEmpresa from './pages/RegistroEmpresa';
import DashboardAdmin from './pages/DashboardAdmin';
import DashboardEmpresa from './pages/DashboardEmpresa';
import Categorias from './pages/admin/Categorias';
import Subcategorias from './pages/admin/Subcategorias';
import Empresas from './pages/admin/Empresas';
import Perfiles from './pages/empresa/Perfiles';
import Productos from './pages/empresa/Productos';
import Tienda from './pages/Tienda';
import Unauthorized from './pages/Unauthorized';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tienda/:id" element={<Tienda />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/registro-empresa" element={<RegistroEmpresa />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requiredRole="Administrador">
                <DashboardAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/categorias"
            element={
              <ProtectedRoute requiredRole="Administrador">
                <Categorias />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/subcategorias"
            element={
              <ProtectedRoute requiredRole="Administrador">
                <Subcategorias />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/empresas"
            element={
              <ProtectedRoute requiredRole="Administrador">
                <Empresas />
              </ProtectedRoute>
            }
          />
          <Route
            path="/empresa/dashboard"
            element={
              <ProtectedRoute requiredRole="Empresa">
                <DashboardEmpresa />
              </ProtectedRoute>
            }
          />
          <Route
            path="/empresa/perfiles"
            element={
              <ProtectedRoute requiredRole="Empresa">
                <Perfiles />
              </ProtectedRoute>
            }
          />
          <Route
            path="/empresa/productos"
            element={
              <ProtectedRoute requiredRole="Empresa">
                <Productos />
              </ProtectedRoute>
            }
          />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App
