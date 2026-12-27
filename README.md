# Comercios Hubanti

Plataforma para que pequeños comercios sostenibles de Colombia creen su página web sin conocimientos técnicos.

El diseño replica el Figma **“Wireframes · Comercio (MVP)”** (archivo Hubanti-Proyecto): colores, tipografía (Montserrat + Inter, Poppins en el pie), estructura y componentes. Única variación aceptada: los botones llevan una sola flecha al final, hacia adelante.

> Estado: **solo front**, con datos de ejemplo. No hay backend: la cuenta, los borradores y las versiones publicadas se guardan en `localStorage`.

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
| `/registro?plan=crece` | Registro en 6 pasos + revisión final |
| `/admin` | Panel · Inicio (métricas, próximos pasos, vista previa) |
| `/admin/sitios` | Mis sitios: landing, web y tienda según el plan (entrada de “Editor de web”) |
| `/admin/editor` | Editor tipo muro del sitio elegido (`?editar=perfil` abre el perfil, `?editar=practicas` la Huella verde) |
| `/admin/disposiciones` | Disposición de tu sitio (Alimentos, Artesanía, Servicios). `/admin/plantillas` redirige aquí |
| `/admin/productos/nuevo` | Cargar producto (`?id=` para editar uno) |
| `/admin/publicar` | Revisa antes de publicar |
| `/admin/guias` | Guías cortas |
| `/[slug]` | Sitio publicado del comercio (`?pagina=productos` para las pestañas) |
| `/terminos` | Términos y condiciones (texto provisional) |

El panel solo se usa desde 1024 px; la landing de Hubanti, el registro y los sitios publicados son responsivos.

## Planes y sitios

Cada cuenta tiene un plan, y el plan define qué sitios puede tener. Todos comparten las 3 disposiciones (Alimentos, Artesanía, Servicios).

| Plan | Precio | Sitios | Lo que cambia |
| --- | --- | --- | --- |
| Semilla | 3 meses gratis, luego $19.900/mes | Landing | Una sola página sin productos (perfil, historia, prácticas), WhatsApp, 5 paletas y 3 tipografías |
| Crece | $29.900/mes · $299.000/año | Landing + Web | Web con pestañas y pestaña Productos con buscador y orden (menor/mayor precio, A–Z, Z–A); hasta 100 productos; 10 paletas y 5 tipografías |
| Florece | $59.900/mes · $599.000/año | Landing + Web + Tienda | Tienda con categorías, carrito y pagos en línea; envíos con Melonn; dominio propio; estadísticas avanzadas; 10 paletas, 10 tipografías y paleta personalizada |

Pagos y envíos están **simulados**: la pasarela y la integración con Melonn (costos por validar) quedan para el backend.

## Sitios y cuentas de ejemplo

El comercio de ejemplo es **Huerta La Esperanza**. Sus tres sitios se ven sin iniciar sesión:

| Sitio | Dirección | Qué mirar |
| --- | --- | --- |
| Landing | [`/huerta-la-esperanza`](http://localhost:3000/huerta-la-esperanza) | Una página sin productos: perfil, historia y prácticas |
| Web | [`/huerta-la-esperanza-web`](http://localhost:3000/huerta-la-esperanza-web) | Pestañas Inicio, Productos, Nuestra historia y Contacto; [`?pagina=productos`](http://localhost:3000/huerta-la-esperanza-web?pagina=productos) tiene buscador y orden |
| Tienda | [`/huerta-la-esperanza-tienda`](http://localhost:3000/huerta-la-esperanza-tienda?pagina=productos) | Lo de la web más categorías (Despensa, Frescos de la huerta, Huerta en casa), carrito y pago simulado |

Para entrar al panel con la cuenta de ejemplo de cada plan, abre (desde un portátil, ≥ 1024 px):

| Cuenta | Dirección | Sitios en “Mis sitios” |
| --- | --- | --- |
| Plan Semilla | [`/admin?demo=semilla`](http://localhost:3000/admin?demo=semilla) | Mi landing (web y tienda aparecen bloqueadas) |
| Plan Crece | [`/admin?demo=crece`](http://localhost:3000/admin?demo=crece) | Mi landing y Mi web (la tienda aparece bloqueada) |
| Plan Florece | [`/admin?demo=florece`](http://localhost:3000/admin?demo=florece) | Mi landing, Mi web y Mi tienda |

`?demo=` **reemplaza** la cuenta guardada en el navegador por la de ejemplo (útil para volver a empezar). Sin ese parámetro, el panel abre la cuenta guardada, o la de Crece si no hay ninguna. Desde “Mis sitios” también puedes mejorar el plan (simulado): los sitios nuevos se crean con el mismo perfil, estilo y productos.

Mientras un sitio no esté publicado, su dirección muestra el borrador como vista previa en ese navegador.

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
├── data/sample-site.ts     Comercio de ejemplo: sus 3 sitios y una cuenta por plan
├── data/colombia.json      Departamentos y municipios (DIVIPOLA del DANE, datos.gov.co)
└── lib/                    Tipos, catálogo y planes, paletas, reducer, cuenta, almacenamiento, registro
```

## Decisiones clave

- **Lo que ves es lo que verán tus clientes.** `components/site/Wall.tsx` dibuja el muro del editor y la página publicada.
- **Paletas, no colores sueltos.** El comercio elige una paleta con nombre (`lib/theme.ts`; cuántas depende del plan) o, en Florece, arma una personalizada escogiendo principal, secundario y fondo de una tabla de colores; nunca escribe colores.
- **Container queries.** El muro responde al ancho de su contenedor, por eso la vista “Celular” del editor muestra el diseño móvil real.
- **Una cuenta, varios sitios.** `Account` guarda el plan y sus sitios (`lib/types.ts`); el panel edita el sitio activo. `lib/account.ts` crea los sitios que faltan al cambiar de plan.
- **Sin backend todavía.** Cambiar `lib/storage.ts` (cuenta y sitios publicados) y `lib/documents.ts` (PDF legales del pie, en IndexedDB) por llamadas a la API cuando exista.
