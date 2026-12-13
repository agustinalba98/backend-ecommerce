# Backend E-commerce

API REST del proyecto integrador, construida con Express, Mongoose, JWT, bcrypt, Cloudinary y Mercado Pago.

## Requisitos

- Node.js 20.19 o superior (requerido por la versión actual de Mongoose).
- MongoDB Atlas o una instancia local.
- Credenciales de Cloudinary para subir imágenes.
- Access Token de prueba de Mercado Pago para Checkout Pro.

Repositorio: https://github.com/agustinalba98/backend-ecommerce

## Instalación y configuración

```bash
npm install
```

Copiá `.env.example` a `.env` y completá `MONGODB_URI`, `JWT_SECRET`, las credenciales de Cloudinary y `MP_ACCESS_TOKEN`. `FRONTEND_URL` debe ser el origen del front (sin ruta); `FRONTEND_BASE_PATH` debe coincidir con el `basename` del `BrowserRouter`. `BACKEND_URL` es el origen público del backend y se usa para el webhook; en desarrollo local puede quedar vacío.

```bash
npm run dev
```

La API queda en `http://localhost:3000/api`; `GET /api/health` sirve para comprobar que el proceso está activo.

## Usuarios de prueba

Después de configurar MongoDB, ejecutá:

```bash
npm run seed
```

Esto crea, si todavía no existen, `admin@admin.com` y `cliente@cliente.com`, ambos con contraseña `1234`. Las contraseñas se guardan con bcrypt.

## Rutas

- Usuarios: `POST /api/users`, `POST /api/users/login`, `GET /api/users`, `GET|PUT /api/users/:id`, `DELETE /api/users/:id`.
- Productos: `GET /api/products`, `GET /api/products/:id`, `POST /api/products`, `PUT|DELETE /api/products/:id` (las mutaciones requieren admin).
- Órdenes: `GET|POST /api/orders` (requiere JWT).
- Categorías: `GET|POST|PUT|DELETE /api/categories` (las mutaciones requieren admin).
- Pagos: `POST /api/payments/create-preference` (requiere JWT), `POST /api/payments/webhook` (público para Mercado Pago).

Las rutas protegidas reciben `Authorization: Bearer <token>`. Para cargar una imagen se usa multipart/form-data con el campo `image` para productos y `avatar` para usuarios; también se admite una URL en `image` al crear/editar productos.

Las credenciales de prueba son `admin@admin.com` y `cliente@cliente.com`, ambas con contraseña `1234` después de ejecutar `npm run seed`.

## Mercado Pago

El backend crea preferencias de Checkout Pro con precios obtenidos de MongoDB, URLs de retorno de `FRONTEND_URL` y webhook de `BACKEND_URL`. El token privado solo se configura en el backend. Para probar notificaciones de Mercado Pago, `BACKEND_URL` debe ser una URL pública alcanzable por Mercado Pago (por ejemplo, el servicio desplegado o un túnel HTTPS).

## Deploy en Render

1. **MongoDB Atlas → Network Access**: agregá la regla `0.0.0.0/0` (Render no tiene IP fija; sin esta regla el servicio no puede conectarse a la BD y se cae).
2. En [render.com](https://render.com) → **New → Web Service** → conectá el repositorio. El `render.yaml` de la raíz precarga la configuración (build `npm install`, start `npm start`, health check `/api/health`).
3. Cargá estas **Environment Variables** (valores en tu `.env` local):

   | Variable | Valor |
   |---|---|
   | `MONGODB_URI` | tu URI de Atlas |
   | `JWT_SECRET` | tu clave secreta |
   | `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | credenciales de Cloudinary |
   | `MP_ACCESS_TOKEN` | Access Token de Mercado Pago (entorno TEST) |
   | `FRONTEND_URL` | `https://agustinalba98.github.io` (origen del front, para CORS) |
   | `FRONTEND_BASE_PATH` | `/HTML-A-React-MockAPI` (base del router en el front) |
   | `BACKEND_URL` | la URL pública del propio servicio (p. ej. `https://ecommerce-backend-xxxx.onrender.com`) — se usa para el webhook de Mercado Pago |

4. Deploy → verificá `https://<tu-servicio>.onrender.com/api/health` → debe responder `{"status":"ok"}`.

> Nota: en el plan gratuito el servicio se suspende por inactividad y tarda ~50 s en despertar en la primera request.
