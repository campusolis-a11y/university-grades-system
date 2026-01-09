# Sistema Gestor de Notas - Universidad

Sistema completo de gestión de calificaciones universitarias con arquitectura full-stack moderna, utilizando **React + Vite** en el frontend, **Node.js + Express** en el backend, y **MySQL** como base de datos.

## 🎯 Características Principales

- ✅ Sistema de autenticación con JWT y roles (Admin, Profesor, Estudiante)
- ✅ Gestión completa de estudiantes, profesores y asignaturas
- ✅ Sistema de créditos académicos por asignatura
- ✅ Registro de calificaciones con componentes ponderados
- ✅ Cálculo automático de promedio ponderado (GPA)
- ✅ Reportes académicos detallados por estudiante
- ✅ Escala de calificación peruana (1-20, nota mínima: 11)
- ✅ Diseño moderno y responsivo con tema oscuro

## 📊 Sistema de Calificación

**Escala:** 1-20 (sistema peruano)  
**Nota mínima aprobatoria:** 11  

**Componentes de evaluación:**
- Parcial 1: 15%
- Parcial 2: 15%
- Trabajos: 20%
- Examen Final: 40%
- Participación: 10%

## 🛠️ Requisitos del Sistema

- Node.js v18 o superior
- MySQL Server 8.0 o superior
- npm o yarn

## 📦 Instalación

### 1. Clonar el repositorio

```bash
cd d:/2026-1/proyecto
```

### 2. Configurar la Base de Datos

Crear la base de datos en MySQL:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

### 3. Configurar el Backend

```bash
cd backend
npm install
```

Crear archivo `.env` basado en `.env.example`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_contraseña_mysql
DB_NAME=university_grades
DB_PORT=3306
JWT_SECRET=tu_clave_secreta_super_segura
JWT_EXPIRE=7d
NODE_ENV=development
```

### 4. Configurar el Frontend

```bash
cd ../frontend
npm install
```

## 🚀 Ejecución

### Iniciar el Backend

```bash
cd backend
npm run dev
```

El servidor estará disponible en: `http://localhost:5000`

### Iniciar el Frontend

```bash
cd frontend
npm run dev
```

La aplicación estará disponible en: `http://localhost:3000`

## 👤 Credenciales por Defecto

**Administrador:**
- Email: `admin@universidad.edu`
- Contraseña: `admin123`

**Profesor:**
- Email: `jperez@universidad.edu`
- Contraseña: `admin123`

**Estudiante:**
- Email: `alopez@estudiante.edu`
- Contraseña: `admin123`

## 📁 Estructura del Proyecto

```
proyecto/
├── database/
│   ├── schema.sql          # Estructura de la base de datos
│   └── seed.sql            # Datos iniciales
├── backend/
│   ├── config/
│   │   └── database.js     # Configuración de MySQL
│   ├── controllers/        # Lógica de negocio
│   ├── middleware/         # Middleware de autenticación
│   ├── routes/             # Rutas de la API
│   ├── server.js           # Servidor Express
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/     # Componentes reutilizables
    │   ├── context/        # Context API (Auth)
    │   ├── pages/          # Páginas de la aplicación
    │   ├── services/       # Cliente API (Axios)
    │   ├── App.jsx         # Componente principal
    │   ├── main.jsx        # Punto de entrada
    │   └── index.css       # Sistema de diseño
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## 🔌 API Endpoints

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/me` - Obtener usuario actual

### Estudiantes
- `GET /api/students` - Listar estudiantes
- `GET /api/students/:id` - Obtener estudiante
- `GET /api/students/:id/gpa` - Calcular GPA
- `POST /api/students` - Crear estudiante
- `PUT /api/students/:id` - Actualizar estudiante
- `DELETE /api/students/:id` - Eliminar estudiante

### Profesores
- `GET /api/teachers` - Listar profesores
- `GET /api/teachers/:id` - Obtener profesor
- `POST /api/teachers` - Crear profesor
- `PUT /api/teachers/:id` - Actualizar profesor
- `DELETE /api/teachers/:id` - Eliminar profesor

### Programas Académicos
- `GET /api/programs` - Listar programas
- `GET /api/programs/:id` - Obtener programa
- `POST /api/programs` - Crear programa
- `PUT /api/programs/:id` - Actualizar programa
- `DELETE /api/programs/:id` - Eliminar programa

### Asignaturas
- `GET /api/subjects` - Listar asignaturas
- `GET /api/subjects/:id` - Obtener asignatura
- `POST /api/subjects` - Crear asignatura
- `PUT /api/subjects/:id` - Actualizar asignatura
- `DELETE /api/subjects/:id` - Eliminar asignatura

### Inscripciones
- `GET /api/enrollments` - Listar inscripciones
- `GET /api/enrollments/student/:id` - Inscripciones de estudiante
- `POST /api/enrollments` - Crear inscripción
- `PUT /api/enrollments/:id` - Actualizar inscripción
- `DELETE /api/enrollments/:id` - Eliminar inscripción

### Calificaciones
- `GET /api/grades` - Listar calificaciones
- `GET /api/grades/student/:id` - Calificaciones de estudiante
- `POST /api/grades` - Registrar calificación
- `PUT /api/grades/:id` - Actualizar calificación
- `DELETE /api/grades/:id` - Eliminar calificación

### Reportes
- `GET /api/grades/reports/student/:id` - Reporte completo con GPA
- `GET /api/grades/reports/subject/:id` - Estadísticas de asignatura

## 🎨 Tecnologías Utilizadas

### Backend
- Node.js
- Express.js
- MySQL2
- JWT (jsonwebtoken)
- bcryptjs
- CORS

### Frontend
- React 18
- Vite
- React Router DOM
- Axios
- CSS moderno con variables

## 🔒 Seguridad

- Contraseñas hasheadas con bcrypt
- Autenticación basada en JWT
- Control de acceso basado en roles
- Validación de datos en backend
- Protección contra SQL injection (prepared statements)

## 📝 Notas Importantes

1. **Primer uso:** Asegúrate de ejecutar los scripts SQL en orden (schema.sql primero, luego seed.sql)
2. **Configuración:** No olvides configurar el archivo `.env` con tus credenciales de MySQL
3. **Puertos:** El backend usa el puerto 5000 y el frontend el 3000 por defecto
4. **Desarrollo:** Ambos servidores deben estar corriendo simultáneamente

## 🤝 Contribución

Este es un proyecto educativo. Siéntete libre de hacer fork y mejorarlo.

## 📄 Licencia

MIT

---

Desarrollado con ❤️ para la gestión académica universitaria
