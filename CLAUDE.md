# Raid Control Frontend

Dashboard web para el sistema RaidControl. Interfaz pública para seguimiento en tiempo real de carreras de ciclismo y panel administrativo para gestión de eventos.

## Proyecto padre y documentación de features

Este proyecto es parte de **RaidControl**, un monorepo con backend + frontend.

```
raid_control/                          ← root (hub de planificación)
├── CLAUDE.md                          ← overview general del proyecto
├── raid_control_docs/                 ← SPECS Y FEATURES ACÁ
│   ├── FEATURE-001-scaffold-dashboard.md
│   ├── FEATURE-002-corrections-admin-auth.md
│   ├── FEATURE-003-websocket-fix-admin-dashboard.md
│   ├── FEATURE-004-checkpoints-devices-mapping.md
│   ├── API-SPEC-public.md
│   └── ...futuras features...
├── raid_control_backend/              ← FastAPI + MySQL
└── raid_control_frontend/             ← VOS ESTÁS ACÁ
```

**IMPORTANTE**: Antes de implementar cualquier feature, leé el spec correspondiente en `../raid_control_docs/`. Cada archivo `FEATURE-XXX-*.md` contiene:
- Descripción completa del feature
- Qué endpoints se consumen
- Schemas exactos (Zod)
- Tareas desglosadas por fase
- Layout ASCII del diseño
- Notas de implementación

Los archivos `API-SPEC-*.md` tienen la referencia rápida de los contratos de API con request/response exactos.

## Stack

- **Framework**: Next.js 14 (App Router)
- **UI**: React 18 + TypeScript 5.x
- **Styling**: Tailwind CSS 3.4
- **Componentes**: shadcn/ui (Radix + Tailwind)
- **Data fetching**: React Query (TanStack) 5.x
- **Validación**: Zod 3.x
- **Charts**: Recharts 2.x
- **HTTP**: Axios 1.x
- **Real-time**: WebSocket nativo con reconexión automática

## Estructura del proyecto

```
raid_control_frontend/
├── public/
│   └── branding/              # Logos del evento
├── src/
│   ├── app/                   # Next.js App Router (páginas)
│   │   ├── layout.tsx         # Root layout con providers
│   │   ├── globals.css        # Estilos globales + Tailwind
│   │   └── page.tsx           # Dashboard público (HOME — hero + content onepage)
│   ├── components/
│   │   ├── ui/                # shadcn/ui components
│   │   ├── countdown-timer.tsx # Cuenta regresiva configurable (días/horas/min/seg)
│   │   ├── tv-mode.tsx        # Modo TV fullscreen (carrusel + torta rotativa + flash + countdown)
│   │   ├── fade-in.tsx        # Animación scroll (Intersection Observer)
│   │   ├── cyclist-search.tsx # Buscador público de ciclistas con mapa interactivo de circuito + timeline
│   │   ├── route-map.tsx     # Mapa SVG interactivo del circuito con progreso del ciclista
│   │   ├── ranking-preview.tsx # Top 10 con podio visual (medallas stepped) + detail dialog
│   │   ├── event-feed.tsx     # Feed de detecciones con featured card + timeline vertical + indicador en vivo
│   │   ├── stats-overview.tsx # Gráfico de torta (siempre global) + stats con glow
│   │   ├── filters-bar.tsx    # Filtros (checkpoint, categoría, circuito, género, búsqueda)
│   │   ├── connection-status.tsx # Indicador WebSocket
│   │   ├── admin-guard.tsx    # Auth guard para admin
│   │   ├── admin-header.tsx   # Header del admin con nav
│   │   ├── providers.tsx      # React Query + Auth providers
│   │   └── ...                # Otros componentes
│   ├── lib/
│   │   ├── api.ts             # Cliente API (Axios + endpoints + 401 interceptor)
│   │   ├── auth.tsx           # AuthProvider context (JWT + expiración)
│   │   ├── schemas.ts         # Zod schemas (mirror del backend)
│   │   ├── websocket.ts       # Cliente WebSocket con reconexión
│   │   ├── route-model.ts     # Definiciones de rutas/circuitos (230km, 370km)
│   │   ├── progress.ts        # Lógica pura para derivar progreso visual del ciclista en ruta
│   │   ├── utils.ts           # Helpers (formateo, tiempo, etc.)
│   │   └── constants.ts       # Colores, labels, config
│   ├── hooks/
│   │   ├── use-api.ts         # React Query hooks (público)
│   │   ├── use-admin-api.ts   # React Query hooks (admin CRUD)
│   │   └── use-websocket.ts   # Hook de WebSocket (filtrado: solo ok + bib)
├── .env.local                 # Variables de entorno locales
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
├── components.json            # shadcn/ui config
└── package.json
```

## Variables de entorno

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000/ws/public
```

## Backend API

El backend corre en `http://localhost:8000`. La spec completa de endpoints está en `../raid_control_docs/API-SPEC-public.md`.

Endpoints públicos (no requieren auth):
- `GET /api/v1/public/stats` — Estadísticas de ciclistas
- `GET /api/v1/public/feed` — Feed de eventos recientes
- `GET /api/v1/public/leaderboard` — Clasificación por checkpoint
- `GET /api/v1/public/filters` — Opciones de filtros disponibles
- `GET /api/v1/public/events/{id}/image` — Imagen de un evento
- `GET /api/v1/public/cyclists/search?q=` — Buscar ciclista por nombre o número
- `GET /api/v1/public/cyclists/{numero}` — Detalle de ciclista con detecciones
- `WS /ws/public` — WebSocket para actualizaciones en tiempo real

Endpoints admin (requieren JWT Bearer):
- `POST /api/v1/admin/auth/login` — Login
- `GET /api/v1/admin/dashboard` — Stats resumen admin
- `GET /api/v1/admin/events` — Lista eventos (filtros: status, needs_review, checkpoint_id, bib_number, has_image, min_conf)
- `PATCH /api/v1/admin/events/{id}` — Corregir evento
- `DELETE /api/v1/admin/events/{id}` — Borrar evento
- `GET /api/v1/admin/cyclists` — Lista ciclistas
- `PATCH /api/v1/admin/cyclists/{id}` — Editar ciclista
- `POST /api/v1/admin/cyclists/import` — Importar CSV
- `GET /api/v1/admin/checkpoints` — Lista checkpoints
- `POST /api/v1/admin/checkpoints` — Crear checkpoint
- `PATCH /api/v1/admin/checkpoints/{id}` — Editar checkpoint
- `DELETE /api/v1/admin/checkpoints/{id}` — Eliminar checkpoint
- `GET /api/v1/admin/devices` — Lista dispositivos (con event_count, last_seen)
- `POST /api/v1/admin/devices` — Crear dispositivo
- `PATCH /api/v1/admin/devices/{id}` — Editar dispositivo (name, checkpoint_id, is_active)
- `DELETE /api/v1/admin/devices/{id}` — Eliminar dispositivo
- `GET /api/v1/admin/categories` — Lista categorías (agregación)
- `GET /api/v1/admin/settings` — Config actual (read-only)
- `GET /api/v1/public/race-settings` — Fecha de largada + countdown activo (público, sin auth)
- `GET /api/v1/admin/race-settings` — Leer config de largada
- `PUT /api/v1/admin/race-settings` — Actualizar fecha de largada (o null para desactivar)

## Convenciones

- **Idioma UI**: Español argentino (todo el texto visible)
- **Idioma código**: Inglés (variables, funciones, componentes)
- **Colores de status**:
  - En Carrera: `#3B82F6` (blue-500)
  - Finalizó: `#22C55E` (green-500)
  - Abandonó: `#EF4444` (red-500)
- **Componentes UI**: shadcn/ui — no instalar otra librería de componentes
- **Data fetching**: Siempre via React Query hooks, nunca fetch directo en componentes
- **Validación**: Zod schemas para todas las responses de la API
- **WebSocket**: Reconexión con backoff exponencial (1s, 2s, 4s... max 30s)
- **Imágenes**: Pueden ser null — mostrar placeholder si no hay imagen
- **Tiempos**: `elapsed_seconds` puede ser null — mostrar "-" o "Sin tiempo"

## Comandos

```bash
npm install          # Instalar dependencias
npm run dev          # Dev server (puerto 3000)
npm run build        # Build de producción
npm run lint         # Linter
npm run type-check   # TypeScript check (si está configurado)
```

## Rendering

- **Static export**: `output: "export"` en `next.config.mjs` (sin SSR)
- **Imágenes**: `images.unoptimized: true` (requerido para static export)
- Todas las páginas son `"use client"` — no usar features server-only

## Admin

- **Auth**: JWT almacenado en `localStorage("admin_token")`, expiración en `localStorage("admin_token_expires")`
- **Login**: `POST /api/v1/admin/auth/login` → `{access_token, expires_in}` — se guarda timestamp de expiración
- **Token expiration**: Interceptor axios en `api.ts` detecta 401 → limpia token → redirige a `/admin/login`. `AuthProvider` valida expiración al cargar.
- **Rutas protegidas**: Route group `(protected)` con `AdminGuard`
- **Estructura**:
  ```
  src/app/admin/
    login/page.tsx                  ← Sin guard
    (protected)/
      layout.tsx                    ← Con AdminGuard + admin-header
      dashboard/page.tsx            ← Overview (landing post-login)
      revision/page.tsx             ← Cola de revisión
      events/page.tsx               ← Lista eventos completa
      cyclists/page.tsx             ← CRUD ciclistas
      checkpoints/page.tsx          ← CRUD checkpoints
      devices/page.tsx              ← CRUD dispositivos (mapping a checkpoint)
      categories/page.tsx           ← Categorías (read-only)
      settings/page.tsx             ← Config (read-only) + cuenta regresiva (editable)
  ```

## Features implementadas

- [x] FEATURE-001: Scaffold + Dashboard Público
- [x] FEATURE-002: Correcciones admin + auth + static export
- [x] FEATURE-003: Fix WebSocket público (guards `status !== "ok"` y `bib === null` en handlers, filtro defensivo en event-feed), admin dashboard completo (8 páginas: dashboard, revision, events, cyclists+CSV import, checkpoints, devices, categories, settings), admin-header con 8 nav links + active state, login redirige a `/admin/dashboard`
- [x] FEATURE-004: Checkpoints con `distances: Record<string, number>` (UI filas dinámicas por circuito), devices CRUD completo con dropdown de checkpoints, schemas/api/hooks actualizados para `distances` en vez de `distance_km`
- [x] FEATURE-006: Fix gráfico de torta (siempre global, sin filtros internos), buscador público de ciclistas por nombre/número con debounce + auto-select + detail card con timeline horizontal de checkpoints, rediseño visual de Top 10 (podio stepped con medallas) y feed de detecciones (featured card + timeline vertical + indicador en vivo), eliminación de código muerto (`types/index.ts`)
- [x] FEATURE-007: Cuenta regresiva de largada configurable desde admin. Countdown en hero + overlay blur/grayscale en contenido. Modo TV muestra fullscreen con logo + countdown. Polling cada 30s. Admin settings con input datetime-local + guardar/desactivar. **Requiere backend** (modelo `RaceSetting`, endpoints `race-settings`)

## Dashboard público (onepage)

- **Hero section**: Fondo con imagen (`/branding/042.png`), logo, logo_name, título, subtítulo, animaciones de entrada escalonadas. Si hay countdown activo, muestra `<CountdownTimer>` y oculta el scroll indicator.
- **Countdown**: Si `race_start_time` está configurado y es futuro, el contenido inferior se bloquea con overlay blur + grayscale + pointer-events-none. Cuando llega a 0 o el admin desactiva, se revela con transición.
- **Modo TV**: Botón en hero (top-right). Fullscreen con carrusel de detecciones (izq), torta rotativa por circuito (der), flash de 30s en nueva detección. Si countdown activo, muestra overlay fullscreen con logo + countdown en lugar del contenido normal.
- **Cyclist search**: Sección con fondo sólido azul oscuro (`from-[#1d2f79] via-[#2a3d8f] to-[#1a2660]`), búsqueda por nombre o número con debounce 300ms, auto-select si numérico con 1 resultado, lista de resultados clickeable, detail card con mapa SVG interactivo del circuito + barra de progreso + timeline de checkpoints (fallback a lista simple si el circuito no tiene SVG)
- **Content section**: Stats (torta global sin filtros), filtros, ranking + feed en grid 2 columnas. Todo con fade-in al scroll
- **Ranking (Top 10)**: Podio visual stepped [2do, 1ro, 3ro] con alturas diferentes (h-40, h-44, h-36), medallas emoji, border-b-4 colored, hover scale. Lista 4-10 con border-l hover
- **Event Feed**: Indicador "EN VIVO" pulsante (animate-ping), featured card (última detección con imagen h-48 + gradient overlay), timeline vertical con dots que cambian a naranja en hover, mini thumbnails
- **Detail dialogs**: Click en ranking o feed abre dialog con layout horizontal (imagen izq 60%, datos der 40%)

## Visualización de circuitos (Route Maps)

- **Modelo**: `route-model.ts` define `ROUTE_230KM` (8 checkpoints) y `ROUTE_370KM` (12 checkpoints) con secuencia ordenada de checkpoints y segmentos derivados. Circuitos cerrados (el último segmento vuelve al inicio).
- **Progreso**: `progress.ts` calcula el estado visual del ciclista (checkpoints/segmentos activos, abandonados o pendientes) a partir de sus detecciones y status.
- **Componente**: `route-map.tsx` renderiza el SVG del circuito con colores dinámicos (verde=recorrido, rojo=abandonado, gris=pendiente), overlays interactivos con popover en cada checkpoint (nombre, distancia, hora de paso).
- **SVGs**: `/public/branding/230km-circ.svg` y `370km-circ.svg`. Convención de IDs: `pc-{checkpointId}` para checkpoints, `seg-{fromId}-{toId}` para segmentos.
- **Integración**: `cyclist-search.tsx` usa `findRouteByCircuito()` para matchear el circuito del ciclista, calcula progreso con `getRiderProgress()`, y renderiza `<RouteMap>`. Si no hay SVG para el circuito, muestra fallback con lista de checkpoints.

## Token expiration

- `auth.tsx`: Guarda `admin_token_expires` (timestamp) en localStorage al login. Al cargar, si está vencido limpia token.
- `api.ts`: Interceptor axios en responses 401 (excepto login) → limpia token + redirige a `/admin/login`.
- Doble protección: client-side (expiración local) + server-side (401 del backend).
