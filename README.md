# Raid Control Frontend

Dashboard web para seguimiento en tiempo real de carreras de ciclismo.

## Setup

```bash
npm install
```

### Variables de entorno

Crear `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000/ws/public
```

### Comandos

```bash
npm run dev      # Dev server (puerto 3000, expuesto en red local)
npm run build    # Build de produccion (static export)
npm run lint     # Linter
```

El dev server escucha en `0.0.0.0`, asi que cualquier dispositivo en la red local puede acceder via `http://<tu-ip>:3000`.

## Estructura

```
src/
  app/
    page.tsx                          # Dashboard publico (home)
    layout.tsx                        # Root layout
    admin/
      login/page.tsx                  # Login admin
      (protected)/                    # Rutas con auth guard
        dashboard/page.tsx            # Admin overview
        revision/page.tsx             # Cola de revision
        events/page.tsx               # Lista de eventos
        cyclists/page.tsx             # CRUD ciclistas + CSV import
        checkpoints/page.tsx          # CRUD checkpoints
        devices/page.tsx              # CRUD dispositivos
        categories/page.tsx           # Categorias (read-only)
        settings/page.tsx             # Config (read-only)
  components/
    cyclist-search.tsx                # Buscador publico de ciclistas (nombre/numero) con timeline
    stats-overview.tsx                # Grafico de torta global + stats con glow
    ranking-preview.tsx               # Top 10 con podio visual (medallas stepped)
    event-feed.tsx                    # Feed de detecciones con featured card + indicador en vivo
    filters-bar.tsx                   # Filtros (checkpoint, categoria, circuito, genero, busqueda)
    tv-mode.tsx                       # Modo TV fullscreen
    fade-in.tsx                       # Animacion scroll
    connection-status.tsx             # Indicador WebSocket
    admin-guard.tsx                   # Auth guard para admin
    admin-header.tsx                  # Header del admin
    providers.tsx                     # React Query provider
    ui/                               # shadcn/ui components
  lib/
    api.ts                            # Cliente HTTP (Axios)
    schemas.ts                        # Zod schemas
    websocket.ts                      # Cliente WebSocket con reconexion
    constants.ts                      # Colores, URLs, config
    utils.ts                          # Helpers de formateo
  hooks/
    use-api.ts                        # React Query hooks (publico)
    use-admin-api.ts                  # React Query hooks (admin)
    use-websocket.ts                  # Hook WebSocket
  types/                              # (tipos derivados de Zod en schemas.ts)
```

## Modo TV

Boton "Modo TV" en la seccion de contenido del dashboard publico. Abre una vista fullscreen pensada para televisores:

- **Izquierda**: carrusel de las ultimas 10 detecciones (imagen + datos), rota cada 6s
- **Derecha**: grafico de torta con stats (en carrera / finalizaron / abandonaron), rota entre circuitos cada 10s
- **Flash**: cuando llega una nueva deteccion por WebSocket, se muestra en pantalla completa por 30s
- Salir con ESC o boton "Salir"

## API Endpoints consumidos

### Publicos (sin auth)

| Metodo | Endpoint | Descripcion |
|--------|----------|-------------|
| GET | `/api/v1/public/stats` | Stats de ciclistas (total, en_carrera, llego, abandono) |
| GET | `/api/v1/public/feed` | Feed de eventos recientes |
| GET | `/api/v1/public/leaderboard` | Clasificacion por checkpoint |
| GET | `/api/v1/public/filters` | Opciones de filtros (checkpoints, categorias, distancias) |
| GET | `/api/v1/public/events/{id}/image` | Imagen de un evento |
| GET | `/api/v1/public/cyclists/search?q=` | Buscar ciclista por nombre o numero |
| GET | `/api/v1/public/cyclists/{numero}` | Detalle de ciclista con detecciones |
| WS | `/ws/public` | WebSocket para actualizaciones en tiempo real |

Query params comunes: `checkpoint_id`, `category`, `distance_label`, `circuito`, `categoria`, `genero`, `q`, `limit`.

### Admin (requieren JWT Bearer)

| Metodo | Endpoint | Descripcion |
|--------|----------|-------------|
| POST | `/api/v1/admin/auth/login` | Login → `{access_token}` |
| GET | `/api/v1/admin/dashboard` | Stats resumen admin |
| GET | `/api/v1/admin/events` | Lista eventos (filtros: status, needs_review, etc) |
| POST | `/api/v1/admin/events` | Crear evento manual |
| PATCH | `/api/v1/admin/events/{id}` | Corregir evento |
| DELETE | `/api/v1/admin/events/{id}` | Borrar evento |
| GET | `/api/v1/admin/cyclists` | Lista ciclistas |
| POST | `/api/v1/admin/cyclists` | Crear ciclista |
| PATCH | `/api/v1/admin/cyclists/{id}` | Editar ciclista |
| POST | `/api/v1/admin/cyclists/import` | Importar CSV |
| GET | `/api/v1/admin/cyclists/export` | Exportar CSV |
| GET | `/api/v1/admin/checkpoints` | Lista checkpoints |
| POST | `/api/v1/admin/checkpoints` | Crear checkpoint |
| PATCH | `/api/v1/admin/checkpoints/{id}` | Editar checkpoint |
| DELETE | `/api/v1/admin/checkpoints/{id}` | Eliminar checkpoint |
| GET | `/api/v1/admin/devices` | Lista dispositivos |
| POST | `/api/v1/admin/devices` | Crear dispositivo |
| PATCH | `/api/v1/admin/devices/{id}` | Editar dispositivo |
| DELETE | `/api/v1/admin/devices/{id}` | Eliminar dispositivo |
| GET | `/api/v1/admin/categories` | Lista categorias |
| GET | `/api/v1/admin/settings` | Config actual (read-only) |

Auth: `Authorization: Bearer <token>` en headers. Token se guarda en `localStorage("admin_token")`.

## WebSocket

Conecta a `ws://host/ws/public`. Mensajes que recibe:

| Tipo | Descripcion |
|------|-------------|
| `hello` | Conexion establecida |
| `event_created` | Nuevo evento (data: PublicEvent) |
| `event_updated` | Evento actualizado |
| `event_deleted` | Evento borrado (id) |
| `stats_updated` | Stats actualizadas (data: PublicStats) |

Reconexion automatica con backoff exponencial (1s → 2s → 4s → ... → max 30s).

## Continuous Deployment

El frontend se despliega automáticamente a través de [DigitalOcean App Platform](https://www.digitalocean.com/products/app-platform), conectado directamente al repositorio de GitHub. No requiere GitHub Actions ni pipelines manuales: DigitalOcean detecta los pushes al branch configurado, buildea la app y la despliega automáticamente.

### Ambientes

| Ambiente | Branch | URL |
|----------|--------|-----|
| **Producción** | `main` | https://app.vueltaalpartido.com.ar/ |
| **Desarrollo** | `develop` | https://app.dev.vueltaalpartido.com.ar/ |

### Flujo de deploy

```
Push a branch ──► DigitalOcean App Platform detecta el cambio
                      │
                      ├─ Instala dependencias (npm install)
                      ├─ Ejecuta build (npm run build)
                      └─ Despliega el static export
```

- **Trigger:** push a `main` para producción, push a `develop` para desarrollo.
- **Build:** DigitalOcean ejecuta `npm run build` (static export de Next.js).
- **App Specs:** la configuración de cada app está versionada en `.do/app-dev.yaml` y `.do/app-prod.yaml`. Se pueden aplicar con `doctl apps update <app-id> --spec .do/app-<env>.yaml`.

### DNS

La zona DNS de `vueltaalpartido.com.ar` está gestionada en **Cloudflare**. Los registros CNAME del frontend apuntan a los dominios asignados por DigitalOcean App Platform.

## Stack

- Next.js 14 (App Router, static export)
- React 18 + TypeScript
- Tailwind CSS + shadcn/ui
- React Query (TanStack) 5
- Recharts 2
- Axios + Zod
