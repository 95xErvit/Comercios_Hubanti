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
| `/admin` | Panel · Inicio (bienvenida, métricas, aviso de prácticas y «Editar mi página», que lleva a Mis sitios). En Crece y Florece, con más de un sitio, «Ver métricas de» elige el sitio |
| `/admin/sitios` | Mis sitios: landing, web y tienda según el plan (entrada de “Editor de web”). `?crear=web` o `?crear=tienda` abre «Crea tu web completa» |
| `/admin/plan/pago?plan=crece&ciclo=mensual` | Confirma tu cambio de plan: mensual o anual en el resumen, tarjeta, PSE o Nequi, procesando y «¡Listo!» (pago simulado) |
| `/admin/editor` | Editor tipo muro del sitio elegido (`?editar=perfil` abre el perfil, `?editar=practicas` la Huella verde) |
| `/admin/temas` | Temas: los del tipo de sitio activo (5 de landing, 10 de web, 10 de tienda). `/admin/plantillas` y `/admin/disposiciones` redirigen aquí |
| `/admin/productos/nuevo` | Cargar producto (`?id=` para editar uno) |
| `/admin/publicar` | Revisa antes de publicar |
| `/admin/guias` | Guías cortas |
| `/[slug]` | Sitio publicado del comercio (`?pagina=productos` para las pestañas) |
| `/terminos` | Términos y condiciones (texto provisional) |

El panel solo se usa desde 1024 px; la landing de Hubanti, el registro y los sitios publicados son responsivos.

## Planes y sitios

Cada cuenta tiene un plan, y el plan define qué sitios puede tener. Cada tipo de sitio tiene sus temas: 5 de landing, 10 de web y 10 de tienda.

### Temas

En el código se llaman «disposiciones» (`layouts`).

- **Qué cambian:** solo la estructura (portada, marco de las secciones, catálogo, tarjeta de producto, pestañas y ritmo). Nunca cambian los colores ni las fuentes: los elige el comercio en «Estilo de tu página». «Combina bien con…» es solo una sugerencia en texto.
- **Dónde viven:** el registro está en `src/lib/layouts.ts`. Las variantes están dentro de las piezas de `src/components/site/Wall.tsx`, que usan por igual el editor, la vista previa y la página publicada. Las variables de estructura (`--site-max-width`, `--site-section-gap`, `--site-card-radius`, `--site-heading-scale`, `--site-photo-ratio`) van solo en el contenedor del sitio.
- **Datos:** la disposición se guarda en `site.layoutId`. El campo `template` (Vitrina, Mosaico, Perfil) se conserva y se mantiene en la más parecida, para poder volver a la versión anterior sin perder datos. Un sitio sin `layoutId` usa la equivalente de su `template`.
- **Diseño:** el sistema completo está en `docs/disposiciones.md`.
- **Ancho:** el contenido publicado llega a 1120, 1400 o 1600 px según el tema, y los catálogos suman una columna desde 1280 px.
- **Editor:** la vista del sitio tiene su propio desplazamiento y queda fija mientras se bajan los controles de la derecha.

| Plan | Precio | Sitios | Lo que cambia |
| --- | --- | --- | --- |
| Semilla | 3 meses gratis, luego $19.900/mes | Landing | Una sola página sin productos (perfil, historia, prácticas), WhatsApp, 5 paletas y 3 tipografías |
| Crece | $29.900/mes · $299.000/año | Landing + Web | Web con pestañas y pestaña Productos con buscador y orden (menor/mayor precio, A–Z, Z–A); hasta 100 productos; 10 paletas y 5 tipografías |
| Florece | $59.900/mes · $599.000/año | Landing + Web + Tienda | Tienda con categorías, carrito y pagos en línea; envíos con Melonn; dominio propio; estadísticas avanzadas; 10 paletas y 10 tipografías |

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

`?demo=` **reemplaza** la cuenta guardada en el navegador por la de ejemplo (útil para volver a empezar). Sin ese parámetro, el panel abre la cuenta guardada, o la de Crece si no hay ninguna. Desde “Mis sitios” también puedes cambiar de plan (simulado); ver [Flujos](#flujos).

Mientras un sitio no esté publicado, su dirección muestra el borrador como vista previa en ese navegador.

## Flujos

- **Mejorar el plan.** En Mis sitios, la tarjeta bloqueada muestra «Mejorar a Crece» o «Mejorar a Florece». El botón abre el modal «Cambia de plan, Obtén más beneficios.» (mensual o anual, lo incluido y lo no incluido en cada plan), luego «Continuar con X», el pago, el estado procesando y «¡Listo, ya tienes plan X!». Desde ahí, «Crear mi web completa» (o «Crear tienda en línea») abre el modal de creación: nombre, tipo y tema. Cambiar de plan no crea sitios: la tarjeta desbloqueada muestra «Crear web» o «Crear tienda» hasta que el sitio existe. Un sitio nuevo copia el perfil, el estilo y las secciones del sitio más completo que ya tengas; si lo creas desde la landing, empieza sin productos.
- **Elegir plan.** El modal de planes es el único lugar para cambiar de plan: lo abren «Mejorar a…», «Mi plan» (en Mis sitios y en el menú de la cuenta), «Ver planes» del editor y «Cambiar de plan» del resumen del pago.
- **Menú de la cuenta.** Los tres puntos del encabezado abren Mi perfil (foto, nombres, apellidos, nombre corto, fecha de nacimiento, celular y correo), Acceso y seguridad (correo de acceso y cambio de contraseña, simulado), Mi plan y Cerrar sesión. El encabezado muestra el nombre corto o, si no hay, el primer nombre y el primer apellido.
- **Bajar de plan.** Se confirma sin pago. Los sitios que el plan nuevo no incluye no se borran: quedan bloqueados como borrador y vuelven al mejorar.
- **Editar secciones.** En el editor, cada sección tiene asa para arrastrar, ↑ ↓, Ocultar/Mostrar y Editar. Misión, Visión, Valores, Reseñas, Preguntas, Ubicación, Aliados, Equipo, Galería, Video y Texto se editan en modales con «Mostrar sección». Productos y prácticas se editan en línea. «Ordenar secciones» deja fijos la portada arriba y el pie abajo, y se maneja con el puntero o con el teclado.
- **Tienda (Florece).** La tarjeta «Ventas en línea» del editor abre «Configurar ventas»: carrito con pedido mínimo y unidades máximas, mostrar o quitar el botón de WhatsApp, métodos de pago y envíos (costo, envío gratis desde y Melonn). En la tienda pública, «Agregar al carrito» abre el panel lateral «Tu carrito» y lleva a «Finaliza tu compra» con datos de entrega y pago simulado. Si el comercio quita WhatsApp, desaparece de todo el sitio: perfil, contacto, flotante, producto y pie.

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
- **Paletas, no colores sueltos.** El comercio elige una paleta con nombre (`lib/theme.ts`; cuántas depende del plan) o, en cualquier plan, arma una personalizada: elige principal, secundario y fondo con un cuadro de color, una barra de tono o su código hex. El texto y los botones se ajustan solos para que se lean sobre esos colores.
- **Container queries.** El muro responde al ancho de su contenedor, por eso las vistas “Celular” y “Tablet” del editor (en los tres tipos de sitio) muestran el diseño real de cada pantalla.
- **Una cuenta, varios sitios.** `Account` guarda el plan y sus sitios (`lib/types.ts`); el panel edita el sitio activo. `lib/account.ts` dice qué sitios permite el plan y crea uno nuevo a partir de los que ya existen.
- **Sin backend todavía.** Cambiar `lib/storage.ts` (cuenta y sitios publicados) y `lib/documents.ts` (PDF legales del pie, en IndexedDB) por llamadas a la API cuando exista.
