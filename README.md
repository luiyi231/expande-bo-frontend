# ExpandeBO Frontend

Frontend web de ExpandeBO desarrollado con React y Vite.

## Tecnologías

- **React 19.2.0**
- **Vite** - Build tool
- **React Router DOM** - Navegación
- **Axios** - Cliente HTTP
- **CSS** - Estilos

## Instalación

1. Instala las dependencias:
```bash
npm install
```

2. Configura las variables de entorno:
Crea un archivo `.env` en la raíz del proyecto:
```
VITE_API_URL=http://localhost:5002/api
```

3. Ejecuta el proyecto en desarrollo:
```bash
npm run dev
```

El frontend estará disponible en `http://localhost:5173`

## Estructura del Proyecto

```
src/
├── components/      # Componentes reutilizables
├── config/          # Configuración (API endpoints)
├── context/         # Contextos de React (Auth)
├── pages/           # Páginas de la aplicación
├── services/        # Servicios API
└── utils/           # Utilidades (axios config)
```

## Funcionalidades

### Autenticación
- Login de usuarios
- Registro de clientes
- Registro de empresas
- Manejo de sesión con JWT

### Roles
- **Administrador**: Gestión de categorías, subcategorías y supervisión
- **Empresa**: Gestión de perfiles comerciales y productos
- **Cliente**: Ver productos y hacer pedidos (app móvil)

### Páginas Principales
- `/` - Página de inicio
- `/login` - Inicio de sesión
- `/registro` - Registro de cliente
- `/registro-empresa` - Registro de empresa
- `/admin/dashboard` - Panel de administración
- `/empresa/dashboard` - Panel de empresa

## Servicios API

Todos los servicios están en `src/services/`:
- `authService` - Autenticación
- `perfilService` - Perfiles comerciales
- `productoService` - Productos
- `pedidoService` - Pedidos
- `categoriaService` - Categorías
- `subcategoriaService` - Subcategorías
- `ciudadService` - Ciudades
- `planService` - Planes

## Configuración

### Variables de Entorno

- `VITE_API_URL`: URL base del backend API (default: `http://localhost:5002/api`)

### Backend

Asegúrate de que el backend esté corriendo en `http://localhost:5002` antes de usar el frontend.

## Scripts

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye para producción
- `npm run preview` - Previsualiza el build de producción
- `npm run lint` - Ejecuta el linter

## Notas

- El token JWT se guarda en `localStorage`
- Las rutas protegidas requieren autenticación
- El interceptor de axios maneja automáticamente el token en las peticiones
