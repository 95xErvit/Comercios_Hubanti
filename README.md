# Comercios Hubanti

Plataforma para que pequeños comercios sostenibles de Colombia creen su página web sin conocimientos técnicos.

El diseño replica el Figma **“Wireframes · Comercio (MVP)”** (archivo Hubanti-Proyecto): colores, tipografía (Montserrat + Inter, Poppins en el pie), estructura y componentes. Única variación aceptada: los botones llevan una sola flecha al final, hacia adelante.

> Estado: **solo front**, con datos de ejemplo. No hay backend: el borrador y la versión publicada se guardan en `localStorage`.

## Stack

- Next.js 16 (App Router) y React 19
- TypeScript
- Tailwind CSS 4 (tokens del Figma en `src/app/globals.css`)
- Node.js ≥ 20.9

## Comandos

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm run lint
npm run typecheck
```

## Flujo y rutas

| Ruta | Pantalla del Figma |
| --- | --- |
| `/` | 01 · Vende con Hubanti (landing comercio) |
| `/registro?plan=crece` | Registro en 7 pasos + revisión final |
| `/admin` | Panel · Inicio (métricas, próximos pasos, vista previa) |
| `/admin/editor` | Editor tipo muro (`?editar=perfil` abre el perfil, `?editar=practicas` la Huella verde) |
| `/admin/plantillas` | Galería de plantillas |
| `/admin/productos/nuevo` | Cargar producto (`?id=` para editar uno) |
| `/admin/publicar` | Revisa antes de publicar |
| `/admin/guias` | Guías cortas |
| `/[slug]` | Página publicada del comercio (`?pagina=tienda` para las pestañas) |
| `/terminos` | Términos y condiciones (texto provisional) |

Ejemplo: `/huerta-la-esperanza`. El panel solo se usa desde 1024 px; la landing, el registro y la página publicada son responsivos.

## Estructura

```
src/
├── app/                    Rutas (App Router) y fuentes
├── components/
│   ├── ui/                 Componentes del Figma: botón, píldora, etiqueta, contador, campos, toggles, alertas, modal
│   ├── marketing/          Encabezado y pie públicos
│   ├── registro/           Asistente de registro
│   ├── panel/              Proveedor de estado, encabezado/menú, tarjetas, vista previa
│   │   └── editor/         Muro editable, formularios por sección, columna de estilo, modales
│   └── site/               Piezas del muro (Wall) y página publicada
├── data/sample-site.ts     Comercio de ejemplo
└── lib/                    Tipos, catálogo, paletas, reducer, almacenamiento, registro
```

## Decisiones clave

- **Lo que ves es lo que verán tus clientes.** `components/site/Wall.tsx` dibuja el muro del editor y la página publicada.
- **Paletas, no colores sueltos.** El comercio elige Tierra, Bosque u Océano (`lib/theme.ts`); nunca escribe colores.
- **Container queries.** El muro responde al ancho de su contenedor, por eso la vista “Celular” del editor muestra el diseño móvil real.
- **Sin backend todavía.** Cambiar `lib/storage.ts` por llamadas a la API cuando exista.
