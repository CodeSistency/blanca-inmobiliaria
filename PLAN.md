# 🏠 Plan de Landing Page — Blanca Inmobiliaria (RE/MAX)

> **Proyecto:** Landing page inmobiliaria que consume datos en tiempo real de RE/MAX Venezuela  
> **Stack:** Next.js 16 + Tailwind CSS 4 + TypeScript  
> **Fecha:** 2026-02-20  

---

## 📋 Tabla de Contenidos

1. [Análisis de la Fuente (remax.com.ve)](#1-análisis-de-la-fuente)
2. [Endpoints y APIs Descubiertos](#2-endpoints-y-apis-descubiertos)
3. [Modelo de Datos](#3-modelo-de-datos)
4. [Arquitectura del Proyecto](#4-arquitectura-del-proyecto)
5. [Diseño Visual (Paleta & Tipografía)](#5-diseño-visual)
6. [Plan de Páginas y Componentes](#6-plan-de-páginas-y-componentes)
7. [Web Scraping Strategy](#7-web-scraping-strategy)
8. [Fases de Implementación](#8-fases-de-implementación)

---

## 1. Análisis de la Fuente

### Estructura del Sitio remax.com.ve

La web oficial de RE/MAX Venezuela está construida con **Symfony/PHP** (no es Next.js) y renderiza los resultados mediante **SSR (Server-Side Rendering)**. Utiliza:

- **Leaflet/OpenStreetMap** para el mapa interactivo
- **Swiper.js** para carruseles de imágenes
- **CDN propio** para servir imágenes de inmuebles

### Mapa de Navegación (Links y Sublinks)

```
remax.com.ve/
├── / (Home)
│   ├── Hero con slider
│   ├── Sección "Vive la Experiencia"
│   ├── CTAs: Franquicia, Hazte Agente, Vende, Encuentra
│   ├── Blog preview
│   └── Testimonios
│
├── /inmuebles/venta (Búsqueda - Comprar)
│   ├── /inmuebles/{tipo}/venta (filtrado por tipo)
│   │   └── Ej: /inmuebles/apartamento/venta?ubi=Anzoátegui,+VEN
│   ├── /inmuebles/{tipo}/venta/{slug}-{id} (Detalle)
│   │   └── Ej: /inmuebles/apartamento/venta/se-vende-apartamento-...-317226
│   └── Parámetros de query:
│       ├── ?ubi= (Ubicación - Estado, Ciudad, Urbanización)
│       ├── ?precioMin= / ?precioMax=
│       ├── ?habitaciones=
│       ├── ?banos=
│       ├── ?metraje=
│       ├── ?estacionamientos=
│       ├── ?palabraClave=
│       └── ?page= (Paginación)
│
├── /inmuebles/alquiler (Búsqueda - Alquilar)
│   └── Misma estructura que /venta
│
├── /nuestros-agentes (Directorio de agentes)
│   └── /{oficina}/{agente} (Perfil del agente)
│       └── Ej: /lider/vilmarsalazar
│
├── /nuestras-oficinas (Directorio de oficinas)
│   └── /{oficina} (Perfil de oficina)
│       └── Ej: /lider
│
├── /quienes-somos
├── /ser-agente-remax
├── /adquirir-franquicia-remax
├── /solicitar-inmueble
├── /ofrecer-inmueble
├── /blog
├── /contacto
├── /privacy-policy
└── /cookie-policy
```

### Tabs Principales del Buscador

| Tab | Función |
|-----|---------|
| **COMPRAR** | Busca inmuebles en venta (tipoOperacion=183) |
| **ALQUILAR** | Busca inmuebles en alquiler |
| **AGENTES RE/MAX** | Busca agentes por nombre/oficina |
| **OFICINAS RE/MAX** | Busca oficinas por ubicación |

### Filtros Disponibles

| Filtro | Tipo | Valores |
|--------|------|---------|
| Tipo de Inmueble | Select/Dropdown | Apartamento, Casa, Terreno, Local, Oficina, Edificio, Galpón, Townhouse, Parcela, Hacienda, Finca, Negocio |
| Ubicación | Autocomplete (API) | Estado → Ciudad → Urbanización |
| Palabra clave | Text input | Búsqueda libre |
| Rango de precios | Min/Max dropdowns | Valores predefinidos |
| Habitaciones | Dropdown | 1+, 2+, 3+, 4+, 5+ |
| Baños | Dropdown | 1+, 2+, 3+, 4+ |
| Metraje | Dropdown | Rangos de m² |
| Estacionamientos | Dropdown | 1+, 2+, 3+, 4+ |
| Limpiar | Acción | Resetea todos los filtros |

---

## 2. Endpoints y APIs Descubiertos

### ✅ API Confirmada — Autocompletado de Ubicación

```
GET https://www.remax.com.ve/api/buscador/ubicacion/autocompletar
```

**Parámetros:**
| Param | Tipo | Descripción |
|-------|------|-------------|
| `q` | string | Texto de búsqueda (ej: "Caracas") |
| `tipoOperacion` | number | `183` = Venta, otro para Alquiler |
| `tipoInmueble` | number | `91` = Apartamento (ver tabla IDs abajo) |

**Respuesta (GeoJSON FeatureCollection):**
```json
{
  "status": 200,
  "message": "",
  "data": {
    "type": "FeatureCollection",
    "features": [
      {
        "type": "Feature",
        "properties": {
          "ref": "osm",
          "countryCode": "ve",
          "kind": "place"
        },
        "geometry": {
          "type": "Point",
          "coordinates": [-66.857529, 10.454499]
        },
        "placeName": "Caracas",
        "placeType": ["place"],
        "relevance": "1",
        "id": "place",
        "text": "Caracas",
        "context": [
          { "id": "municipal_district", "text": "Caracas" },
          { "id": "joint_municipality", "text": "Baruta" },
          { "id": "region", "text": "Miranda" },
          { "id": "country", "text": "Venezuela" },
          { "id": "cantidad", "text": "148" }  // ← Cantidad de inmuebles
        ]
      }
    ]
  }
}
```

### 🔍 Endpoint de Búsqueda de Inmuebles (SSR/Scraping)

```
GET https://www.remax.com.ve/inmuebles/{tipo}/{operacion}?ubi={ubicacion}&page={n}
```

**Patrones de URL:**
```
/inmuebles/venta                                          → Todos en venta
/inmuebles/apartamento/venta                              → Apartamentos en venta
/inmuebles/apartamento/venta?ubi=Anzoátegui,+VEN          → Filtrado por estado
/inmuebles/apartamento/venta?ubi=Caracas,+Baruta,+Miranda → Filtrado por ciudad
/inmuebles/casa/alquiler?ubi=Zulia,+VEN                   → Casas en alquiler
```

**Tipos de Inmueble (slug → ID):**
| Slug URL | ID Probable | Display |
|----------|-------------|---------|
| `apartamento` | 91 | Apartamento |
| `casa` | 92 | Casa |
| `terreno` | 93 | Terreno |
| `local` | 94 | Local Comercial |
| `oficina` | 95 | Oficina |
| `edificio` | 96 | Edificio |
| `galpon` | 97 | Galpón |
| `townhouse` | 98 | Townhouse |

### 🖼️ CDN de Imágenes

```
https://cdn.remax.com.ve/api/novus/inmuebles_usados/{LISTING_ID}/{FILENAME}.webp
```

**Ejemplo:**
```
https://cdn.remax.com.ve/api/novus/inmuebles_usados/317226/0_37571417320cf8ddc810ee8e33d178.webp
```

- La primera imagen siempre comienza con `0_`
- Las siguientes con `1_`, `2_`, etc.
- El hash parece único por imagen

### 🗺️ Tiles del Mapa

```
https://tile.remax.com.ve/{z}/{x}/{y}.png?key={API_KEY}
```

---

## 3. Modelo de Datos

### Inmueble (Property Listing)

```typescript
interface Inmueble {
  // Identificación
  id: number;                    // Código RE/MAX (ej: 317226)
  slug: string;                  // URL slug para detalle
  titulo: string;                // "En Venta Apartamento Avenida R9..."
  descripcion: string;           // Descripción larga del inmueble
  
  // Clasificación
  tipo: TipoInmueble;           // 'apartamento' | 'casa' | 'terreno' | etc.
  operacion: 'venta' | 'alquiler';
  
  // Precio
  precio: number;                // 150000
  moneda: string;                // '$' (USD)
  precioFormateado: string;      // "$ 150.000"
  precioPorMetro: number;        // 1724
  
  // Características
  habitaciones: number;          // 2
  banos: number;                 // 2
  estacionamientos: number;      // 1
  areaConstruccion: number;      // 87 (m²)
  areaTerreno: number;           // 0 (m²)
  
  // Ubicación
  estado: string;                // "Anzoátegui"
  ciudad: string;                // "Lechería"
  municipio: string;             // "Urbaneja"
  urbanizacion: string;          // "Complejo Turístico El Morro"
  direccion: string;             // Dirección completa
  codigoPostal: string;          // "6016"
  coordenadas: {
    lat: number;                 // 10.454499
    lng: number;                 // -66.857529
  };
  
  // Media
  imagenes: string[];            // URLs del CDN
  tieneVideo: boolean;
  tiene360: boolean;
  totalFotos: number;
  
  // Agente
  agente: {
    nombre: string;              // "Vilmar Salazar"
    telefono: string;            // "+58-2819351620"
    celular: string;             // "+58-4265831760"
    whatsapp: string;            // "+58-4265831760"
    email: string;               // "vsalazar@lider.remax.com.ve"
    minisite: string;            // "/lider/vilmarsalazar"
    foto: string;                // URL de foto del agente
  };
  
  // Oficina
  oficina: {
    nombre: string;              // "RE/MAX Lider"
    ciudad: string;              // "Puerto La Cruz/Anzoátegui"
    telefono: string;
    email: string;
    url: string;                 // "/lider"
  };
}
```

### Agente (Agent)

```typescript
interface Agente {
  nombre: string;
  oficina: string;
  ciudad: string;
  estado: string;
  telefono: string;
  celular: string;
  whatsapp: string;
  email: string;
  emailOficina: string;
  minisite: string;             // URL del perfil
  foto: string;
}
```

### Ubicación (GeoJSON Feature)

```typescript
interface UbicacionSugerencia {
  placeName: string;
  placeType: string[];          // ['place'] | ['neighborhood']
  coordinates: [number, number]; // [lng, lat]
  context: {
    municipalDistrict: string;
    jointMunicipality: string;
    region: string;
    country: string;
    cantidad: number;            // Cantidad de inmuebles disponibles
  };
}
```

---

## 4. Arquitectura del Proyecto

```
blanca-inmobiliaria/
├── app/
│   ├── layout.tsx                    # Layout principal con header/footer
│   ├── page.tsx                      # Landing page / Home
│   ├── globals.css                   # Estilos globales + variables CSS
│   │
│   ├── inmuebles/
│   │   ├── page.tsx                  # Listado de inmuebles (con mapa)
│   │   └── [slug]/
│   │       └── page.tsx              # Detalle del inmueble
│   │
│   ├── agentes/
│   │   └── page.tsx                  # Directorio de agentes
│   │
│   ├── oficinas/
│   │   └── page.tsx                  # Directorio de oficinas
│   │
│   ├── nosotros/
│   │   └── page.tsx                  # Quiénes somos
│   │
│   ├── contacto/
│   │   └── page.tsx                  # Formulario de contacto
│   │
│   └── api/
│       ├── inmuebles/
│       │   ├── route.ts              # GET /api/inmuebles → scraping listado
│       │   └── [id]/
│       │       └── route.ts          # GET /api/inmuebles/:id → scraping detalle
│       ├── ubicaciones/
│       │   └── route.ts              # Proxy a API de autocompletar RE/MAX
│       ├── agentes/
│       │   └── route.ts              # GET /api/agentes → scraping agentes
│       └── oficinas/
│           └── route.ts              # GET /api/oficinas → scraping oficinas
│
├── components/
│   ├── layout/
│   │   ├── Header.tsx                # Navbar con logo y navegación
│   │   ├── Footer.tsx                # Footer con links y info
│   │   └── MobileMenu.tsx            # Menú hamburguesa responsive
│   │
│   ├── home/
│   │   ├── HeroSection.tsx           # Hero principal con buscador
│   │   ├── SearchBar.tsx             # Barra de búsqueda integrada
│   │   ├── FeaturedListings.tsx      # Inmuebles destacados
│   │   ├── ServicesGrid.tsx          # Grid de servicios (Compra, Vende, etc.)
│   │   ├── StatsCounter.tsx          # Contadores animados
│   │   ├── TestimonialsCarousel.tsx  # Testimonios de clientes
│   │   └── BlogPreview.tsx           # Preview del blog
│   │
│   ├── search/
│   │   ├── SearchFilters.tsx         # Panel de filtros completo
│   │   ├── LocationAutocomplete.tsx  # Input con autocompletar (usa API)
│   │   ├── PropertyTypeSelect.tsx    # Selector tipo de inmueble
│   │   ├── PriceRangeFilter.tsx      # Filtro de rango de precios
│   │   ├── RoomsFilter.tsx           # Filtro habitaciones/baños
│   │   ├── ResultsGrid.tsx           # Grid de resultados
│   │   ├── MapView.tsx               # Mapa interactivo (Leaflet)
│   │   ├── SplitView.tsx             # Vista dividida Mapa + Listado
│   │   └── Pagination.tsx            # Paginación
│   │
│   ├── property/
│   │   ├── PropertyCard.tsx          # Tarjeta de inmueble
│   │   ├── PropertyDetail.tsx        # Vista detallada
│   │   ├── ImageGallery.tsx          # Galería de fotos (Swiper)
│   │   ├── PropertyInfo.tsx          # Datos del inmueble
│   │   ├── PropertyMap.tsx           # Mapa de ubicación
│   │   ├── AgentCard.tsx             # Card del agente
│   │   ├── ContactForm.tsx           # Formulario de contacto
│   │   └── SimilarListings.tsx       # Inmuebles similares
│   │
│   ├── agents/
│   │   ├── AgentCard.tsx             # Card de agente en directorio
│   │   └── AgentGrid.tsx             # Grid de agentes
│   │
│   └── ui/
│       ├── Button.tsx
│       ├── Badge.tsx
│       ├── Skeleton.tsx
│       ├── Select.tsx
│       └── Modal.tsx
│
├── lib/
│   ├── scraper/
│   │   ├── remax-scraper.ts          # Lógica principal de scraping
│   │   ├── parser.ts                 # Parseador de HTML → modelo de datos
│   │   ├── cache.ts                  # Caching de resultados (in-memory + file)
│   │   └── constants.ts              # URLs, IDs, mapeos de tipos
│   │
│   ├── api/
│   │   ├── client.ts                 # Cliente HTTP para APIs
│   │   └── endpoints.ts              # Definición de endpoints
│   │
│   └── utils/
│       ├── formatters.ts             # Formatear precios, áreas, etc.
│       ├── url-builder.ts            # Constructor de URLs de búsqueda
│       └── seo.ts                    # Utilidades SEO
│
├── hooks/
│   ├── useSearchFilters.ts           # Estado de filtros de búsqueda
│   ├── useInmuebles.ts              # Fetch de inmuebles
│   ├── useLocationSearch.ts          # Autocompletar ubicación
│   └── useMapMarkers.ts             # Marcadores del mapa
│
├── types/
│   └── index.ts                      # TypeScript interfaces
│
└── public/
    ├── remax-logo.svg                # Logo de Blanca (personalizado)
    ├── icons/                        # Iconos SVG
    └── og-image.jpg                  # Open Graph image
```

---

## 5. Diseño Visual

### Dirección Estética: **"Luxury Real Estate Redefined"**

Siguiendo la skill `frontend-design`, optamos por un diseño que sea **fiel a la identidad RE/MAX** pero con un toque premium y moderno:

- **Tono:** Refined luxury con toques corporativos
- **Diferenciación:** Transiciones cinematográficas, mapas inmersivos, tarjetas con efecto de profundidad
- **Lo memorable:** Una experiencia de búsqueda fluida y visual que se siente superior a la web original

### Paleta de Colores RE/MAX

```css
:root {
  /* ═══ Colores Primarios RE/MAX ═══ */
  --remax-blue: #003DA5;           /* Azul corporativo - Header, tabs activos */
  --remax-blue-dark: #002B75;      /* Azul oscuro - Hovers */
  --remax-blue-light: #1A5CC8;     /* Azul claro - Links */
  --remax-red: #BE232B;            /* Rojo RE/MAX - CTAs, botón buscar */
  --remax-red-dark: #9A1B22;       /* Rojo oscuro - Hover buttons */
  --remax-red-light: #E53935;      /* Rojo claro - Badges, alertas */
  
  /* ═══ Neutros ═══ */
  --white: #FFFFFF;
  --gray-50: #F8F9FA;              /* Fondo general */
  --gray-100: #F1F3F5;             /* Fondo cards */
  --gray-200: #E9ECEF;             /* Bordes suaves */
  --gray-300: #DEE2E6;             /* Bordes */
  --gray-400: #ADB5BD;             /* Texto secundario */
  --gray-500: #6C757D;             /* Texto terciario */
  --gray-600: #495057;             /* Texto cuerpo */
  --gray-700: #343A40;             /* Texto principal */
  --gray-800: #212529;             /* Títulos */
  --gray-900: #0D1117;             /* Negro profundo */
  
  /* ═══ Acentos ═══ */
  --gold: #C9A84C;                 /* Detalles premium */
  --success: #28A745;              /* Disponible, confirmado */
  --warning: #FFC107;              /* Alertas */
  --info: #17A2B8;                 /* Info, tooltips */
  
  /* ═══ Sombras ═══ */
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.08);
  --shadow-md: 0 4px 12px rgba(0,0,0,0.1);
  --shadow-lg: 0 8px 32px rgba(0,0,0,0.12);
  --shadow-xl: 0 16px 48px rgba(0,0,0,0.16);
  --shadow-card-hover: 0 12px 40px rgba(0,61,165,0.15);
}
```

### Tipografía

```css
/* Display / Headings → Raleway (como RE/MAX original) */
@import url('https://fonts.googleapis.com/css2?family=Raleway:wght@300;400;500;600;700;800;900&display=swap');

/* Body / Content → DM Sans (moderna, legible) */
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

:root {
  --font-display: 'Raleway', sans-serif;
  --font-body: 'DM Sans', sans-serif;
}
```

---

## 6. Plan de Páginas y Componentes

### 🏠 Página 1: Home / Landing Page

```
┌──────────────────────────────────────────────────────────────┐
│  HEADER (Logo Blanca + Nav: Home | Inmuebles | Nosotros...)  │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  ╔══════════════════════════════════════════════════════════╗ │
│  ║  HERO SECTION (imagen inmobiliaria de fondo)            ║ │
│  ║                                                          ║ │
│  ║  "Encuentra tu hogar ideal"                              ║ │
│  ║  "Con el respaldo de RE/MAX Venezuela"                   ║ │
│  ║                                                          ║ │
│  ║  ┌─────────────────────────────────────────────────┐     ║ │
│  ║  │ [Comprar ▼] [Tipo ▼] [Ubicación...] [🔍 Buscar]│     ║ │
│  ║  └─────────────────────────────────────────────────┘     ║ │
│  ╚══════════════════════════════════════════════════════════╝ │
│                                                              │
│  ── PROPIEDADES DESTACADAS ──                                │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐                       │
│  │Card 1│ │Card 2│ │Card 3│ │Card 4│                       │
│  └──────┘ └──────┘ └──────┘ └──────┘                       │
│                                                              │
│  ── ¿QUÉ QUIERES HACER? (4 CTAs) ──                        │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐   │
│  │ 🏡 Comprar │ │ 🔑 Alquilar│ │ 💰 Vender  │ │ 👤 Agente  │   │
│  └───────────┘ └───────────┘ └───────────┘ └───────────┘   │
│                                                              │
│  ── ESTADÍSTICAS (contadores animados) ──                   │
│  [2,000+ Agentes] [85+ Oficinas] [15,000+ Inmuebles]       │
│                                                              │
│  ── TESTIMONIOS ──                                          │
│  (Carrusel con citas de clientes)                           │
│                                                              │
│  FOOTER                                                      │
└──────────────────────────────────────────────────────────────┘
```

### 🔍 Página 2: Búsqueda de Inmuebles (Split View)

```
┌──────────────────────────────────────────────────────────────┐
│  HEADER                                                      │
├──────────────────────────────────────────────────────────────┤
│  [COMPRAR] [ALQUILAR] [AGENTES] [OFICINAS]                  │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ [Tipo▼] [📍 Ubicación...    ] [Palabra clave] [BUSCAR]│  │
│  │ [Precio▼] [Hab▼] [Baños▼] [Metraje▼] [Est.▼] [Limpiar]│ │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌─────────────────────┬─────────────────────────────────┐  │
│  │                     │  "57 resultados"  [Ordenar ▼]   │  │
│  │    MAPA LEAFLET     │  ┌────────┐ ┌────────┐          │  │
│  │    (con markers     │  │ Card 1 │ │ Card 2 │          │  │
│  │     de precios)     │  └────────┘ └────────┘          │  │
│  │                     │  ┌────────┐ ┌────────┐          │  │
│  │    📍 250K          │  │ Card 3 │ │ Card 4 │          │  │
│  │    📍 120K          │  └────────┘ └────────┘          │  │
│  │    📍 65K           │                                  │  │
│  │                     │  [← 1 2 3 4 5 ... →]            │  │
│  └─────────────────────┴─────────────────────────────────┘  │
│  FOOTER                                                      │
└──────────────────────────────────────────────────────────────┘
```

### 🏢 Página 3: Detalle del Inmueble

```
┌──────────────────────────────────────────────────────────────┐
│  HEADER                                                      │
├──────────────────────────────────────────────────────────────┤
│  ← Volver a resultados                                       │
│                                                              │
│  ╔══════════════════════════════════════════════════════════╗ │
│  ║  GALERÍA DE IMÁGENES (Swiper fullwidth)                 ║ │
│  ║  [📷 1/8] [🎥 Video] [🔄 360°]                          ║ │
│  ╚══════════════════════════════════════════════════════════╝ │
│                                                              │
│  ┌─────────────────────────────┬─────────────────────────┐  │
│  │                             │  ┌─────────────────────┐│  │
│  │  "En Venta Apartamento..."  │  │  AGENTE CARD        ││  │
│  │  Código: 317226             │  │  📷 Vilmar Salazar   ││  │
│  │  Precio: $ 150.000          │  │  📞 Llamar           ││  │
│  │                             │  │  💬 WhatsApp         ││  │
│  │  Datos del Inmueble:        │  │  📧 Email            ││  │
│  │  • 2 Hab | 2 Baños | 1 Est │  │                     ││  │
│  │  • 87 m² construidos       │  │  RE/MAX Lider        ││  │
│  │  • $1,724/m²               │  └─────────────────────┘│  │
│  │                             │                         │  │
│  │  Ubicación:                 │  ┌─────────────────────┐│  │
│  │  Anzoátegui > Lechería     │  │  MAPA               ││  │
│  │  Complejo Turístico El Morro│  │  📍                  ││  │
│  │                             │  └─────────────────────┘│  │
│  │  Descripción:               │                         │  │
│  │  "RES. FLAMINGO (Av R-9..."│                         │  │
│  └─────────────────────────────┴─────────────────────────┘  │
│                                                              │
│  ── INMUEBLES SIMILARES ──                                   │
│  ┌──────┐ ┌──────┐ ┌──────┐                                │
│  │Card  │ │Card  │ │Card  │                                │
│  └──────┘ └──────┘ └──────┘                                │
│  FOOTER                                                      │
└──────────────────────────────────────────────────────────────┘
```

### PropertyCard — Estructura de la Tarjeta

```
┌─────────────────────────────────┐
│  ┌─────────────────────────────┐│
│  │  IMAGEN (con carousel dots) ││
│  │  [📷 1/8] [🎥] [🔄 360°]    ││
│  └─────────────────────────────┘│
│                                  │
│  En Venta Apartamento Av. R9... │
│  "SE VENDE APARTAMENTO EN P.B..."│
│                                  │
│  Precio: $ 150.000              │
│  Código RE/MAX: 317226          │
│                                  │
│  Ciudad: Lechería / Urbaneja    │
│  Urbanización: Complejo El Morro│
│                                  │
│  🛏️ 2  │ 🛁 2  │ 🚗 1  │ 📐 87m²│
└─────────────────────────────────┘
```

---

## 7. Web Scraping Strategy

### Enfoque: Server-Side Scraping via Next.js API Routes

En lugar de scraping del lado del cliente (que sería bloqueado por CORS), usaremos **Next.js API Routes** como proxy/scraper:

```
[Cliente Browser] → [Next.js API Route] → [remax.com.ve] → [Parse HTML] → [JSON Response]
```

### 7.1 Estrategia por Endpoint

#### A. Proxy del Autocompletar (Direct API)
- **No requiere scraping** — la API de autocompletar responde JSON directamente
- Solo necesitamos un proxy para evitar CORS

```typescript
// app/api/ubicaciones/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');
  const tipoOperacion = searchParams.get('tipoOperacion') || '183';
  const tipoInmueble = searchParams.get('tipoInmueble') || '91';
  
  const response = await fetch(
    `https://www.remax.com.ve/api/buscador/ubicacion/autocompletar?q=${q}&tipoOperacion=${tipoOperacion}&tipoInmueble=${tipoInmueble}`
  );
  const data = await response.json();
  return Response.json(data);
}
```

#### B. Scraping de Listado de Inmuebles (HTML Parsing)
- Fetch del HTML de la página de resultados
- Parsear con un DOM parser (Cheerio)
- Extraer datos de cada tarjeta de propiedad

```typescript
// Pseudocódigo del parser
async function scrapeListings(filters: SearchFilters): Promise<InmuebleListado[]> {
  const url = buildSearchUrl(filters);
  const html = await fetch(url).then(r => r.text());
  
  // Usar cheerio para parsear
  const $ = cheerio.load(html);
  
  // Extraer cada card del grid
  const listings = $('.grid-inmuebles-container .card').map((_, el) => ({
    id: extractCodigoRemax($(el)),
    titulo: $(el).find('h2, h3').first().text(),
    precio: extractPrecio($(el)),
    habitaciones: extractNumber($(el), 'hotel'),
    banos: extractNumber($(el), 'bathtub'),
    estacionamientos: extractNumber($(el), 'directions_car'),
    area: extractArea($(el)),
    ciudad: extractCiudad($(el)),
    urbanizacion: extractUrbanizacion($(el)),
    imagen: extractImageUrl($(el)),
    url: $(el).find('a').attr('href'),
  }));
  
  return listings;
}
```

#### C. Scraping de Detalle de Inmueble
- Fetch de la página de detalle individual
- Parsear toda la información extendida

#### D. Scraping de Agentes
- Fetch de `/nuestros-agentes`
- Paginación automática si es necesario

### 7.2 Caching Strategy

```typescript
// In-memory cache con TTL
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 15 * 60 * 1000; // 15 minutos

function getCachedOrFetch(key: string, fetcher: () => Promise<any>) {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  const data = await fetcher();
  cache.set(key, { data, timestamp: Date.now() });
  return data;
}
```

### 7.3 Rate Limiting

- Máximo **2 requests/segundo** a remax.com.ve
- Delay aleatorio entre 500ms-1500ms entre requests
- Rotación de User-Agent headers
- Retry con backoff exponencial en caso de 429/503

### 7.4 Dependencias Necesarias

```json
{
  "dependencies": {
    "cheerio": "^1.0.0",     // Parser de HTML
    "sharp": "^0.33.0",      // Procesamiento de imágenes (optional)
    "leaflet": "^1.9.0",     // Mapas
    "react-leaflet": "^4.0", // React wrapper para Leaflet
    "swiper": "^11.0",       // Carruseles de imágenes
    "lucide-react": "^0.400" // Iconos
  }
}
```

---

## 8. Fases de Implementación

### 📌 Fase 1: Fundación (1-2 días)
- [ ] Setup del proyecto Next.js con Tailwind 4
- [ ] Definir variables CSS y sistema de diseño
- [ ] Crear `types/index.ts` con todas las interfaces
- [ ] Instalar dependencias (cheerio, leaflet, swiper)
- [ ] Crear componentes base: Header, Footer, Button, Badge, Skeleton

### 📌 Fase 2: API & Scraping Layer (2-3 días)
- [ ] Implementar `lib/scraper/remax-scraper.ts`
- [ ] Implementar `lib/scraper/parser.ts` (HTML → JSON)
- [ ] Crear `lib/scraper/cache.ts`
- [ ] API Route: `GET /api/ubicaciones` (proxy autocompletar)
- [ ] API Route: `GET /api/inmuebles` (scraping listado)
- [ ] API Route: `GET /api/inmuebles/[id]` (scraping detalle)
- [ ] API Route: `GET /api/agentes` (scraping agentes)
- [ ] Testear todos los endpoints con diferentes filtros

### 📌 Fase 3: Landing Page / Home (1-2 días)
- [ ] Hero Section con búsqueda integrada
- [ ] Featured Listings (cards con datos reales)
- [ ] Services Grid (Comprar, Alquilar, Vender, Agente)
- [ ] Stats Counter animado
- [ ] Testimonials carousel
- [ ] Animaciones de entrada (scroll-triggered)

### 📌 Fase 4: Búsqueda de Inmuebles (2-3 días)
- [ ] SearchFilters completo con todos los dropdowns
- [ ] LocationAutocomplete (usando proxy de la API)
- [ ] Split View: Mapa + Listado
- [ ] PropertyCard con imagen carousel
- [ ] Integración con Leaflet (markers de precios)
- [ ] Paginación
- [ ] Loading skeletons
- [ ] URL sync (filtros en query params)

### 📌 Fase 5: Detalle del Inmueble (1-2 días)
- [ ] Image Gallery (Swiper fullwidth)
- [ ] Property Info panel
- [ ] Agent Card con botones de contacto
- [ ] Mapa de ubicación
- [ ] Similar Listings carousel

### 📌 Fase 6: Páginas Secundarias (1 día)
- [ ] Directorio de Agentes
- [ ] Página de Contacto
- [ ] Nosotros / About

### 📌 Fase 7: Polish & Deploy (1 día)
- [ ] Responsive design (mobile-first)
- [ ] SEO: meta tags, OG images, sitemap
- [ ] Performance: lazy loading, image optimization
- [ ] Error handling y fallbacks
- [ ] Testing final de todos los flows

---

## Resumen de Decisiones Técnicas

| Decisión | Elección | Razón |
|----------|----------|-------|
| **Scraping vs API** | Híbrido | API de ubicaciones directo + Scraping HTML para listados |
| **Parser HTML** | Cheerio | Ligero, server-side, sin headless browser |
| **Mapas** | Leaflet + OpenStreetMap | Mismo que usa RE/MAX, gratis, sin API key |
| **Carousel** | Swiper.js | Mismo que usa RE/MAX, touch-friendly |
| **Imágenes** | CDN directo de RE/MAX | Las URLs son públicas y accesibles |
| **Caching** | In-memory con TTL 15min | Reduce carga al servidor de RE/MAX |
| **Iconos** | Lucide React | Modernos, tree-shakeable |
| **Deploy target** | Vercel | Nativo Next.js, edge functions |

---

> **Nota:** Este plan está basado en el análisis directo de https://www.remax.com.ve realizado el 2026-02-20, incluyendo inspección del DOM, intercepción de network requests, y pruebas de los endpoints API descubiertos.
