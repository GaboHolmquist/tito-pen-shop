# PROJECT BRIEF — Tito Pen Shop

Sitio web editorial e interactivo de plumas fuente, tintas y archivo vintage.  
Ecosistema **Kori** (hermano de `korikamera.store` y administrable próximamente desde **Kori Films Control** en `korifilms.cl`).

> **Estado actual**: **Desarrollo Local únicamente**. No desplegado ni conectado a dominio público hasta recibir la orden `WEBUP`.

---

## Stack tecnológico

- **Frontend**: React 19 + Vite + Tailwind CSS v4
- **Animaciones**: GSAP (`ScrollTrigger`) + Framer Motion
- **Iconografía**: Lucide React (`lucide-react`)
- **Tipografías**: Google Fonts (`Cormorant Garamond`, `Plus Jakarta Sans`, `JetBrains Mono`)
- **Base de datos de catálogo (fase local)**: JSON estructurado en `src/data/pens.json` (diseñado con esquema compatible para futura sincronización con **Kori Films Control** en `korifilms.cl`)
- **Pasarela de pago**: Mercado Pago Checkout Pro (`/api/create-preference.js` y `/api/payment-webhook.js`, igual que en `korikamera.store`)
  - Variables requeridas en Vercel al desplegar (`WEBUP`): `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`, `BASE_URL`
- **Imágenes**: Activos estáticos optimizados en `public/images/pens/`

---

## Arquitectura y Secciones del Sitio

1. **Header Editorial Fijo**: Navegación minimalista (`Colección`, `Segunda Mano & Vintage`, `Anatomía`, `Contacto`) + indicador de progreso de lectura.
2. **Hero & Pluma Interactiva Scroll-Driven (`FountainPenScrollRig.jsx`)**:
   - En desktop, una pluma fuente vectorial de alta precisión permanece anclada en el lateral derecho.
   - A medida que el usuario hace scroll (`GSAP ScrollTrigger`), la pluma ejecuta una coreografía mecánica en 4 actos:
     1. **Reposo**: Pluma cerrada, laca y clip dorado.
     2. **Destapado**: El capuchón se desenrosca y asciende revelando el **plumín dorado 18K** con grabado y alimentador.
     3. **Despiece Anatómico**: El barril desciende exponiendo el convertidor dorado con nivel de tinta, sección de agarre y etiquetas técnicas (`Capuchón`, `Plumín Dorado`, `Alimentador`, `Convertidor`, `Barril`).
     4. **Cierre**: Reensamblaje sutil hacia el archivo y pie de página.
   - Respeta `prefers-reduced-motion`.
3. **Colección Principal — Jinhao 82 (4 ítems iniciales)**:
   - `jinhao-82-ivory`: Jinhao 82 Ivory & Gold
   - `jinhao-82-obsidian`: Jinhao 82 Obsidian Lacquer
   - `jinhao-82-matcha`: Jinhao 82 Matcha Translucent
   - `jinhao-82-burgundy`: Jinhao 82 Burgundy Demonstrator
4. **Sección Segunda Mano & Archivo Vintage (2 ítems iniciales)**:
   - `lamy-logo-steel`: Lamy Logo Acero Cepillado (Segunda Mano — grado A)
   - `sheaffer-1990-vintage`: Sheaffer 1990 Lacado & Oro (Archivo Vintage)
5. **Modal Nativo de Detalle (`<dialog>`)**:
   - Vista ampliada con especificaciones de plumín (`EF`, `F`, `M`), sistema de carga, estado de conservación y botón de consulta/reserva.

---

## Integración futura con Kori Films Control (`korifilms.cl`)

El esquema de `src/data/pens.json` está preparado para ser consumido y editado desde el panel de control centralizado de **Kori Films Control**:
- Cada ítem posee `id`, `slug`, `category` (`"collection"` | `"vintage"`), `condition` (`"new"` | `"preowned"` | `"vintage"`), `brand`, `model`, `edition`, `priceCLP`, `stock`, `nibSizes`, `fillingSystem`, `year`, `image`, `featured`, `active`.
- En la siguiente fase se conectará un endpoint API / JSON remoto gestionado desde `korifilms.cl` para añadir, editar, pausar o actualizar stock e imágenes sin tocar código.

---

## Comandos frecuentes (Local)

```bash
# Instalar dependencias
npm install

# Levantar servidor de desarrollo local
npm run dev

# Compilar para verificar producción local
npm run build
```
