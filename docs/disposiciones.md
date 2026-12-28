# Disposiciones de los sitios · Fase 3: sistema de diseño

Rama: `disposiciones-v2`. Para volver al estado anterior: `git checkout main`.

Este documento define **cómo se construyen** las 25 disposiciones aprobadas en la fase 2 (5 de landing, 10 de web y 10 de tienda). La implementación espera la aprobación de esta fase.

## 1. Lo que no se toca

- **«Estilo de tu página»**: paleta, color libre, tipografía, tamaño del texto, forma de los botones y pie de página. `themeStyle()` de `lib/theme.ts` sigue siendo el único lugar de los colores y las fuentes del comercio.
- **El administrador de Hubanti**: tokens de `@theme`, `components/ui/*`, `PanelChrome`, `StyleCard`, `FooterCard` y la distribución del editor.
- **Las reglas de los planes**, el carrito, el pago, el catálogo (búsqueda, orden y categorías) y las secciones.
- **El orden y la visibilidad de las secciones.** Los decide el comercio. Una disposición cambia cómo se ve cada sección, nunca en qué lugar va. Esto ajusta la fase 2: «Cercanía» no adelanta las reseñas, sino que les da más presencia donde el comercio las haya puesto.

## 2. Datos

```ts
// lib/types.ts
export type LayoutId =
  | "titular" | "raiz" | "pulso" | "cercania" | "calma"                         // landing
  | "hoja" | "revista" | "reticula" | "barrio" | "sobrio"
  | "bloque" | "oficio" | "ciudad" | "amable" | "huella"                       // web
  | "mercado" | "pasarela" | "boutique" | "oferta" | "taller"
  | "precision" | "pop" | "catalogo" | "diario" | "puro";                      // tienda

export interface Site {
  // …
  template: TemplateId;   // se conserva tal cual: la versión de main lo sigue leyendo
  layoutId?: LayoutId;    // nuevo; main lo ignora
}
```

- **La disposición que se usa se calcula al leer el sitio, sin reescribir datos guardados:**
  - `layoutOf(site)` devuelve `site.layoutId` si existe y corresponde al tipo de sitio.
  - Si no, la traduce desde `template` con esta tabla:

    | Tipo de sitio | Vitrina (`alimentos`) | Mosaico (`artesania`) | Perfil (`servicios`) |
    | --- | --- | --- | --- |
    | Landing | Raíz | Titular | Calma |
    | Web | Hoja | Ciudad | Sobrio |
    | Tienda | Mercado | Taller | Diario |

- **Reducer:** la acción nueva `{ type: "disposicion", layoutId }` solo cambia `layoutId`. Se mantiene `plantilla`, para no romper llamadas que ya existen.
- **Sitio nuevo:** `CreateSiteModal` y `createSite` reciben un `LayoutId` del tipo que se crea. `template` toma el valor de la tabla en sentido inverso, para que `main` lo muestre con algo parecido.
- **Derivar un sitio:** cuando `deriveSite` pasa de un tipo a otro, como de landing a web, `layoutId` se traduce con la misma tabla. Así nunca queda una disposición de landing en una tienda.

## 3. Registro de disposiciones (`lib/layouts.ts`)

```ts
export interface Layout {
  id: LayoutId;
  siteType: SiteType;
  name: string;                 // "Raíz"
  description: string;          // una frase para el selector
  suggestion: { paletteId: PaletteId; fontId: FontId };   // solo texto: «Combina bien con Bosque y Natural»
  hero: HeroVariant;
  frame: FrameVariant;
  catalog: CatalogVariant;      // landing: "cuadricula" (sin efecto, no tiene productos)
  card: CardVariant;
  nav: NavVariant;              // landing: sin efecto (una sola página)
  rhythm: Rhythm;
}

export interface Rhythm {
  maxWidth: "angosto" | "medio" | "ancho";        // 680 · 1000 · 1180 px
  sectionGap: "junto" | "normal" | "amplio";      // 1 · 1.75 · 3.5 em
  cardRadius: "recto" | "suave" | "redondo";      // 0 · 0.75 em · 1.5 em
  headingScale: "contenida" | "normal" | "grande" | "enorme";   // 1 · 1.15 · 1.4 · 1.9
  photoRatio: "1/1" | "4/5" | "2/3" | "3/2";
  texture: "ninguna" | "papel" | "puntos";
}
```

Las funciones públicas son `LAYOUTS`, `layoutsFor(siteType)`, `getLayout(id)` y `layoutOf(site)`.

## 4. Variables de estructura

`WallTheme` agrega estas variables en su contenedor, junto a las de `themeStyle()`. **Nunca en `:root`.**

| Variable | Origen | La usan |
| --- | --- | --- |
| `--site-max-width` | `rhythm.maxWidth` | el contenedor de `PublicSite` (hoy fijo en 1000 px) |
| `--site-section-gap` | `rhythm.sectionGap` | el espacio entre secciones |
| `--site-card-radius` | `rhythm.cardRadius` | tarjetas y fotos (hoy fijo en `rounded-xl`) |
| `--site-heading-scale` | `rhythm.headingScale` | los títulos de la portada y de las secciones |
| `--site-photo-ratio` | `rhythm.photoRatio` | las fotos de producto |
| `--site-texture` | `rhythm.texture` | fondo del sitio, hecho con CSS a partir de `--site-soft` (sin imágenes) |

- **Utilidades nuevas en `globals.css`:** `rounded-site-card`, `gap-site-section`, `max-w-site` y `aspect-site-photo`, en el mismo patrón que `rounded-site`.
- **`--site-radius` no cambia:** sigue siendo la forma de los botones que elige el comercio, porque es parte de «Estilo de tu página».

## 5. Variantes de las piezas

Cada pieza lee la disposición con un contexto `LayoutContext`, que lo entrega `WallTheme`. Así no se pasa por cada componente. El editor, la vista previa y el sitio público quedan iguales automáticamente.

### 5.1 Portada · `WallProfile` · 10 variantes

Todas muestran los mismos datos: portada, logo, nombre, línea del perfil, biografía, hasta 3 prácticas y el botón de WhatsApp si corresponde. Conservan `coverAction` y `profileAction` para el editor.

| Variante | Composición | Disposiciones |
| --- | --- | --- |
| `perfil` | La de hoy: portada arriba y la fila de logo y nombre | (base, respaldo) |
| `titular` | Nombre y biografía a escala enorme a la izquierda, y la foto en una franja angosta a la derecha (abajo, en celular) | Titular, Revista |
| `dividido` | Dos columnas al 50 %: el texto y el botón grande en un bloque de color principal, y la foto | Pulso, Hoja |
| `inmersivo` | La foto a todo el ancho con el texto encima, sobre un velo que se oscurece hacia abajo para que se lea | Raíz, Ciudad, Pasarela |
| `centrado` | Logo, nombre y botón centrados, con mucho aire. La foto, si hay, va pequeña debajo | Calma, Amable, Boutique, Puro |
| `collage` | Tres círculos superpuestos (logo y fotos del equipo o de la galería), con el texto al lado | Cercanía, Barrio |
| `sello` | El logo dentro de un sello circular de borde doble, sobre la foto del proceso | Oficio, Taller |
| `banda` | Barra compacta con logo, nombre y el buscador del catálogo; la foto queda como fondo tenue | Retícula, Precisión, Diario, Mercado, Catálogo |
| `formas` | Bloques geométricos del color principal y el secundario, con el logo encima y sin foto | Bloque, Pop |
| `impacto` | Foto ambiental y debajo una franja con las prácticas del comercio en grande | Huella, Oferta* |

\* En «Oferta», la franja muestra los productos destacados y los que tienen pocas unidades, en vez de las prácticas. Es la misma estructura con otro contenido.

### 5.2 Marco de las secciones · `SectionCard` · 5 variantes

| Variante | Cómo se ve | Disposiciones |
| --- | --- | --- |
| `tarjeta` | La de hoy, con el radio `--site-card-radius` | Retícula, Barrio, Amable, Mercado, Diario, Pop, Precisión |
| `filete` | Sin caja: un filete fino arriba y el título a escala grande | Titular, Revista, Sobrio, Calma, Pasarela, Puro, Boutique |
| `banda` | De borde a borde del contenedor. Una sección sí y otra no lleva el fondo `--site-soft` o el color principal | Pulso, Ciudad, Oferta, Huella |
| `nota` | El fondo `--site-soft` sin borde, con el radio grande y orgánico. En una sección sí y otra no, la foto cambia de lado | Raíz, Hoja, Cercanía, Catálogo |
| `doble` | Un marco de doble línea fina, con el título centrado | Oficio, Taller, Bloque* |

\* En «Bloque», el marco lleva una franja de color en el costado.

**En el editor**, el borde verde de «editando» y la opacidad de las secciones ocultas mandan sobre cualquier variante. `EditableSection` sigue envolviendo el marco por fuera, así que el arrastre y los botones no cambian.

### 5.3 Catálogo · `ProductsLayout` y `StoreGrid` · 8 variantes

| Variante | Distribución | Disposiciones |
| --- | --- | --- |
| `cuadricula` | 2 columnas en celular y 3 desde 768 px (la de hoy) | Barrio, Amable, Mercado, Diario, Pop, Boutique |
| `densa` | 2 columnas en celular, 3 en tablet y 4 en computador | Retícula, Oferta |
| `mosaico` | El mosaico de hoy: un producto de cada cinco ocupa dos filas | Ciudad (sin espacio entre fotos), Taller |
| `editorial` | Asimétrica: el primer producto ocupa 7/12 y los demás van en 5/12 y 4/4/4 | Hoja, Revista, Bloque |
| `vertical` | 2 o 3 columnas con fotos 2:3 | Pasarela, Oficio |
| `lista` | Filas con foto pequeña, nombre, descripción y precio (la `ServiceRow` de hoy) | Sobrio, Huella, Puro (con foto grande) |
| `tabla` | Filas con columnas de nombre, categoría, existencias y precio; en celular se apilan | Precisión |
| `capitulos` | Una sección por categoría, con su título y una fila de productos que se desplaza | Catálogo |

- **La tienda mantiene `AddToCart` en todas.** «Agregar al carrito» y «Agregado ✓» funcionan igual, y solo cambia dónde va el botón.
- **El buscador, el orden y las categorías** (`CatalogToolbar`) siguen igual. Solo cambia cómo se ven los filtros de categoría:
  - chips, como hoy;
  - chips con miniatura (Mercado);
  - línea de texto (Pasarela);
  - lista desplegable (Boutique).

### 5.4 Tarjeta de producto · `ProductTile` · 6 variantes

| Variante | Cómo se ve | Disposiciones |
| --- | --- | --- |
| `flotante` | La de hoy: la foto con el precio en una píldora encima | Ciudad, Taller (con etiqueta) |
| `pie` | La foto y debajo el nombre y el precio | Retícula, Barrio, Mercado, Diario, Boutique, Pasarela, Revista |
| `etiqueta` | La foto y el precio como etiqueta colgante en una esquina | Oficio, Taller |
| `forma` | Un bloque del color secundario desplazado detrás de la foto | Bloque, Pop |
| `contorno` | Borde de 2 px y sombra dura de color, sin difuminado | Pop, Oferta |
| `limpia` | Sin borde, con la foto sobre `--site-soft` y el precio junto al nombre | Puro, Sobrio, Hoja, Amable, Huella |

Las insignias **«Destacado»** (`featured`) y **«Pocas unidades»** (existencias de 3 o menos) aparecen en Oferta, y la segunda también en Diario. Las prácticas del producto aparecen en Mercado y Huella. Son datos que ya existen.

### 5.5 Navegación · `WallTabs` · 4 variantes (solo web y tienda)

| Variante | Cómo se ve | Disposiciones |
| --- | --- | --- |
| `subrayada` | La de hoy | Hoja, Barrio, Oficio, Huella, Mercado, Taller, Catálogo |
| `centrada` | Pestañas centradas sin caja, sobre un filete | Revista, Sobrio, Pasarela, Boutique, Puro |
| `segmentos` | Un grupo de botones pegados, con el activo lleno | Retícula, Precisión, Diario |
| `pildoras` | Píldoras separadas, con la activa en el color principal | Bloque, Amable, Ciudad, Oferta, Pop |

El botón «Carrito (n)» sigue en la navegación en las 10 de tienda. En «Oferta» y «Diario» se suma una barra fija abajo en celular, que abre el mismo panel del carrito.

## 6. Las 25 disposiciones

| Disposición | Portada | Marco | Catálogo | Tarjeta | Navegación | Ancho · espacio · radio · títulos · foto · textura | Combina bien con |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Titular** | titular | filete | — | — | — | angosto · amplio · recto · enorme · 3/2 · ninguna | Pizarra · Editorial |
| **Raíz** | inmersivo | nota | — | — | — | medio · amplio · redondo · grande · 4/5 · papel | Bosque · Natural |
| **Pulso** | dividido | banda | — | — | — | ancho · junto · recto · grande · 3/2 · ninguna | Coral · Robusta |
| **Cercanía** | collage | nota | — | — | — | medio · normal · redondo · normal · 1/1 · ninguna | Océano · Amigable |
| **Calma** | centrado | filete | — | — | — | angosto · amplio · recto · contenida · 3/2 · ninguna | Pizarra · Elegante |
| **Hoja** | dividido | nota | editorial | limpia | subrayada | medio · amplio · suave · grande · 4/5 · papel | Oliva · Natural |
| **Revista** | titular | filete | editorial | pie | centrada | ancho · amplio · recto · enorme · 3/2 · ninguna | Vino · Editorial |
| **Retícula** | banda | tarjeta | densa | pie | segmentos | ancho · junto · suave · contenida · 1/1 · ninguna | Océano · Contemporánea |
| **Barrio** | collage | tarjeta | cuadricula | pie | subrayada | medio · normal · redondo · normal · 1/1 · ninguna | Tierra · Amigable |
| **Sobrio** | centrado | filete | lista | limpia | centrada | medio · amplio · recto · normal · 3/2 · ninguna | Pizarra · Moderna |
| **Bloque** | formas | doble | editorial | forma | pildoras | ancho · normal · recto · grande · 1/1 · ninguna | Lavanda · Contemporánea |
| **Oficio** | sello | doble | vertical | etiqueta | subrayada | medio · normal · suave · normal · 4/5 · papel | Cacao · Clásica |
| **Ciudad** | inmersivo | banda | mosaico | flotante | pildoras | ancho · junto · recto · enorme · 2/3 · ninguna | Pizarra · Robusta |
| **Amable** | centrado | tarjeta | cuadricula | limpia | pildoras | medio · normal · redondo · normal · 1/1 · puntos | Girasol · Suave |
| **Huella** | impacto | banda | lista | limpia | subrayada | ancho · amplio · suave · grande · 3/2 · ninguna | Bosque · Moderna |
| **Mercado** | banda | tarjeta | cuadricula | pie | subrayada | ancho · normal · suave · normal · 1/1 · papel | Bosque · Natural |
| **Pasarela** | inmersivo | filete | vertical | pie | centrada | ancho · normal · recto · enorme · 2/3 · ninguna | Pizarra · Editorial |
| **Boutique** | centrado | filete | cuadricula | pie | centrada | medio · amplio · recto · grande · 4/5 · ninguna | Cacao · Elegante |
| **Oferta** | impacto | banda | densa | contorno | pildoras | ancho · junto · suave · grande · 1/1 · ninguna | Coral · Robusta |
| **Taller** | sello | doble | mosaico | etiqueta | subrayada | medio · normal · suave · normal · 1/1 · papel | Tierra · Clásica |
| **Precisión** | banda | tarjeta | tabla | pie | segmentos | ancho · junto · suave · contenida · 1/1 · ninguna | Océano · Contemporánea |
| **Pop** | formas | tarjeta | cuadricula | contorno | pildoras | medio · normal · redondo · grande · 1/1 · puntos | Lavanda · Amigable |
| **Catálogo** | banda | nota | capitulos | pie | subrayada | ancho · amplio · suave · grande · 4/5 · ninguna | Oliva · Editorial |
| **Diario** | banda | tarjeta | cuadricula | pie | segmentos | medio · normal · suave · normal · 1/1 · ninguna | Girasol · Amigable |
| **Puro** | centrado | filete | lista | limpia | centrada | ancho · normal · recto · contenida · 1/1 · ninguna | Pizarra · Moderna |

**Revisión de diferencias:**
- **Dentro de cada catálogo**, ningún par de disposiciones comparte las 5 variantes, y la mayoría difiere en 3 o más.
- **Los casos más cercanos:**
  - **Sobrio y Puro** comparten portada, marco y navegación. Se separan por el ancho, por la foto grande de Puro y porque Puro es una tienda: la lista con «Agregar» es su catálogo.
  - **Mercado y Diario** comparten portada y marco. Se separan por la textura, los chips con foto de Mercado, la barra fija del carrito y la insignia de pocas unidades de Diario.

## 7. Selectores del administrador

Se tocan solo estos, con sus componentes de hoy:

- **`TemplateCard`** («Disposición de tu sitio» en el aside):
  - los mismos círculos, filtrados por `layoutsFor(site.siteType)`: 5 o 10, en una fila con desplazamiento horizontal;
  - el mismo «Ver todas las disposiciones»;
  - debajo, en texto, la sugerencia de la que está activa: «Combina bien con Bosque y Natural».
- **`/admin/disposiciones`:**
  - la misma tarjeta, la misma cuadrícula de 3 columnas y el mismo «Usar esta» / «Vista previa»;
  - la miniatura gris (`TemplateThumb`) se dibuja a partir de las variantes (portada, marco y catálogo), así que cada una se ve distinta sin imágenes nuevas.
- **`TemplatePreviewModal`:** sin cambios. Recibe un `layoutId` en vez de un `template`.
- **`CreateSiteModal`:** las miniaturas son las del tipo de sitio que se crea.
- **El texto «Cambiar de disposición no borra nada»** se mantiene.

## 8. Calidad

- **Accesibilidad:**
  - El texto sobre foto (`inmersivo`, `titular`) va siempre sobre un velo, para cumplir el contraste AA.
  - Las tablas (`tabla`) usan `<table>` con encabezados reales, y en celular se apilan con etiquetas.
  - El foco visible sigue con `--site-primary`.
- **Movimiento:** solo hay movimiento como respuesta a una acción: el rebote al agregar en Pop y el cambio de pestaña. Con `prefers-reduced-motion` se quita.
- **Celular:** cada variante se adapta con `@container`, así que la vista «Celular» y «Tablet» del editor muestran el diseño real. Se mantiene `scrollWidth = 390`.
- **Rendimiento:** no hay fuentes nuevas, porque la tipografía la elige el comercio. Las texturas son CSS. No se suman imágenes.

## 9. Fase 4 · Plan por etapas

Estado: la fase 3 está aprobada y este plan espera tu aprobación. Cada etapa termina con `rebuild.sh` (tsc, eslint y `next build`) sin errores y con un commit en `disposiciones-v2`, así que se puede volver a cualquier etapa.

### Etapa 1 · Datos (sin cambio visual)

| Archivo | Cambio |
| --- | --- |
| `lib/types.ts` | Se agregan `LayoutId` y `Site.layoutId?` |
| `lib/layouts.ts` (nuevo) | Registro de las 25 disposiciones, los tipos de variante, `layoutsFor`, `getLayout`, `layoutOf` y las tablas `LEGACY_TO_LAYOUT` y `LAYOUT_TO_LEGACY` |
| `lib/reducer.ts` | Acción `disposicion`. `plantilla` sigue igual |
| `data/sample-site.ts` | `deriveSite` traduce `layoutId` al cambiar de tipo |
| `lib/account.ts` · `PanelProvider.tsx` | `createSite` y `addSite` aceptan `LayoutId` |
| `lib/storage.ts` | `normalize` descarta un `layoutId` desconocido o de otro tipo de sitio. No escribe nada nuevo |

**Revisión:** un sitio guardado antes abre igual y `layoutOf` devuelve su equivalente.

### Etapa 2 · Variables y contexto (sin cambio visual)

| Archivo | Cambio |
| --- | --- |
| `components/site/Wall.tsx` | `WallTheme` agrega las 6 variables de estructura y entrega `LayoutContext`. Se exporta `useLayout()` |
| `app/globals.css` | Utilidades `max-w-site`, `gap-site-section`, `rounded-site-card` y `aspect-site-photo`, más las 2 texturas en CSS |
| `PublicSite.tsx` · `WallEditor.tsx` · `SitePreview.tsx` | Los valores fijos (`max-w-[1000px]`, `rounded-xl`, el espacio entre secciones) pasan a las utilidades |

**Revisión:** capturas antes y después del editor, la vista previa y el sitio público. Tienen que ser idénticas con la disposición equivalente a la de hoy.

### Etapa 3 · Variantes de las piezas

Cada variante se agrega como una rama dentro de la pieza que ya existe, sin duplicar páginas.

1. **Portada** (`WallProfile`): las 10 variantes. Se mantienen `coverAction` y `profileAction` del editor.
2. **Marco** (`SectionCard`): las 5 variantes. El estado de edición manda sobre la variante.
3. **Catálogo** (`ProductsLayout` y `StoreGrid`): las 8 variantes, y la forma de los filtros en `CatalogToolbar`.
   - Se reemplazan los 6 `if (site.template === …)`:
     - `Wall.tsx` en las líneas 60, 327 y 339;
     - `PublicSite.tsx` en las líneas 266 y 273;
     - `WallEditor.tsx` en las líneas 602 y 605;
     - `SitePreview.tsx` en la línea 76.
   - Un `grep` final verifica que no quede ninguno.
4. **Tarjeta** (`ProductTile`): las 6 variantes y las insignias «Destacado» y «Pocas unidades».
5. **Navegación** (`WallTabs`): las 4 variantes y la barra fija del carrito en celular para Oferta y Diario.

**Revisión:** al terminar cada pieza, en el editor y publicada, a 1440, 768 y 390 px.

### Etapa 4 · Registro y revisión de las 25

- Se llenan las 25 disposiciones con la tabla de la sección 6.
- Se hace una captura de cada una con 2 combinaciones de estilo: Bosque con Natural y Pizarra con Moderna.
- Se ajusta lo que se vea flojo y se comparan los pares cercanos.

### Etapa 5 · Selectores del administrador

| Archivo | Cambio |
| --- | --- |
| `EditorAside.tsx` (`TemplateCard`) | Círculos de `layoutsFor(site.siteType)` en una fila con desplazamiento, y la sugerencia en texto |
| `app/admin/disposiciones/page.tsx` | Tarjetas por tipo de sitio. `TemplateThumb` se arma a partir de las variantes |
| `TemplatePreviewModal.tsx` | Recibe un `LayoutId` |
| `CreateSiteModal.tsx` | Miniaturas del tipo de sitio que se crea |
| `lib/site.ts` | El paso «Elegiste la disposición» sigue igual |

### Etapa 6 · Regresión y documentación

- **Recorridos en Chrome sin interfaz:**
  - el administrador (Inicio, Mis sitios, Editor y Pago): sin cambios salvo los selectores;
  - «Estilo de tu página»: sin cambios;
  - el carrito y el pago en las 10 de tienda;
  - las secciones ocultas, el orden y el arrastre en el editor;
  - el celular con `scrollWidth` de 390 px;
  - `prefers-reduced-motion`.
- **Volver a `main`** con datos creados en la rama: los sitios se ven como hoy.
- Se actualiza el README.

### Fuera del alcance (requiere autorización aparte)

- Campos de producto para Precisión y Oferta (atributos y precio de antes).
- Cualquier cambio en los planes, los permisos o «Estilo de tu página».

## 10. Notas de la implementación

- **Portada `banda`:** no lleva el buscador; el buscador sigue en el catálogo, como en las demás disposiciones.
- **Catálogo `tabla`:** se arma como una lista con columnas y una fila de encabezados decorativa. Cada dato lleva su etiqueta para lectores de pantalla («Categoría:», «Disponibles:»), y en celular se apilan.
- **Bandas:** alternan el color de superficie y el de fondo, cada una con un filete de color arriba. No usan el tono suave, porque las fotos vacías lo usan y se perderían.
- **Vista previa:** con el contenido de ejemplo no hay fotos, así que las portadas se revisaron con los espacios vacíos. Con fotos reales, el velo de la portada inmersiva mantiene el contraste del texto.
