# Control de Sirena - Canchón CCTV

Aplicación web responsive desarrollada en React para controlar una sirena remotamente.

## 🚀 Características

- ✅ Autenticación con JWT (access y refresh tokens)
- ✅ Control de encendido/apagado de sirena
- ✅ Interfaz responsive con Material-UI
- ✅ LED visual interactivo que muestra el estado en tiempo real
- ✅ Actualización automática cada 5 segundos (polling)
- ✅ Manejo automático de tokens expirados
- ✅ Notificaciones con Notistack

## 📋 Requisitos Previos

- Node.js 20.x o superior
- npm o yarn
- Acceso a la API backend en `https://cctv.lacabanitadejesus.edu.pe`

## 🛠️ Instalación

1. Clonar el repositorio:
```bash
git clone <repository-url>
cd alarma-canchon
```

2. Instalar dependencias:
```bash
npm install
```

## 🏃 Ejecución

### Modo desarrollo
```bash
npm run dev
```

La aplicación se abrirá automáticamente en `http://localhost:3000`

### Compilar para producción
```bash
npm run build
```

### Vista previa de producción
```bash
npm run preview
```

### Servir la compilación
```bash
npm start
```

## 📡 Endpoints de la API

### Base URL
```
https://cctv.lacabanitadejesus.edu.pe
```

### Autenticación

**Login (JWT)**
```
POST /api/token/
Body: { "username": "...", "password": "..." }
Response: { "access": "...", "refresh": "..." }
```

**Refresh Token**
```
POST /api/token/refresh/
Body: { "refresh": "..." }
Response: { "access": "..." }
```

### Control de Sirena

**Obtener Estado**
```
GET /api/sirens/1/
Headers: Authorization: Bearer <access_token>
Response: { "status": true/false, ... }
```

**Actualizar Estado**
```
PATCH /api/sirens/1/
Headers: Authorization: Bearer <access_token>
Body: { "status": true/false }
Response: { "status": true/false, ... }
```

## 🔐 Flujo de Autenticación

1. Usuario ingresa credenciales en la pantalla de login
2. La app llama a `POST /api/token/` y guarda los tokens en localStorage
3. Las siguientes peticiones incluyen el access token en el header
4. Si el access token expira (401), se refresca automáticamente con el refresh token
5. Si el refresh falla, el usuario es redirigido al login

## 🎨 Características de la UI

### Pantalla de Login
- Formulario simple con usuario y contraseña
- Validación de campos
- Feedback visual con loading spinner

### Pantalla de Control
- **LED Visual**: Círculo grande que cambia de color según el estado
  - Verde con resplandor: Sirena encendida
  - Rojo con resplandor: Sirena apagada
  - Clickeable para toggle rápido
- **Botón de Control**: Botón grande para encender/apagar
- **Actualización automática**: Polling cada 5 segundos
- **AppBar**: Con botón de logout
- **Responsive**: Se adapta a móviles, tablets y desktop

## 📦 Estructura del Proyecto

```
src/
├── components/
│   └── ProtectedRoute.tsx      # Componente para proteger rutas
├── context/
│   └── AuthContext.tsx          # Context para autenticación
├── screens/
│   ├── LoginScreen.tsx          # Pantalla de inicio de sesión
│   └── SirenControlScreen.tsx   # Pantalla de control de sirena
├── services/
│   └── apiService.ts            # Servicio para llamadas a la API
├── types/
│   └── api.ts                   # Tipos TypeScript
├── App.tsx                      # Componente principal con rutas
├── main.tsx                     # Punto de entrada
└── index.css                    # Estilos globales
```

## 🔧 Tecnologías Utilizadas

- **React 18.2.0**: Biblioteca de UI
- **TypeScript**: Tipado estático
- **Material-UI**: Componentes de interfaz
- **React Router**: Navegación
- **Axios**: Cliente HTTP
- **TanStack Query**: Gestión de estado del servidor
- **Notistack**: Sistema de notificaciones
- **Vite**: Build tool y dev server

## 📱 Responsive Design

La aplicación está optimizada para:
- 📱 Móviles (320px - 767px)
- 📱 Tablets (768px - 1023px)
- 💻 Desktop (1024px+)

## 🔍 Linting

```bash
npm run lint
```

## 📄 Licencia

Este proyecto es privado y pertenece a La Cabanita de Jesús.
Desarrollado por Marco Cuenca 2026

## 👥 Contacto

Proyecto: canchon-cctv-mobile
Fecha: 31 de marzo de 2026
