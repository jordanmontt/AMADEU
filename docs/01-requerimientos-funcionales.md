# 01 — Requerimientos funcionales

> Estado: aprobado para la v1 (prototipo). Fecha: 2026-11-24.
> Este documento describe **qué** es la aplicación y **qué** tiene que hacer. El **cómo** está en [02 – Technical requirements](02-technical-requirements.md).

## 1. Propósito

Crear el **Archivo Marcelo de Urioste**, un archivo digital público de su obra (poesía, música, dibujos, pinturas, videos y documentos). Tiene tres objetivos:

1. **Recuperar y preservar** su producción con rigor de archivo: cada pieza tiene su ficha y su procedencia.
2. **Acercarla a nuevas generaciones** con la música, la imagen y la palabra en un mismo lugar.
3. **Servir de prototipo demostrativo** para conseguir financiamiento de otras instituciones. Por eso tiene que estar bien hecho aunque el presupuesto sea mínimo.

El sitio acompaña la edición conmemorativa del libro: un **código QR impreso** lleva al lector directamente al archivo.

## 2. Públicos

| Público | Qué busca | Cómo llega |
|---|---|---|
| Lectores del libro | Escuchar las canciones y ver los dibujos de lo que están leyendo | QR impreso en el libro |
| Público general, investigadores | Explorar y citar la obra | Buscadores, enlaces, redes |
| Financiadores e instituciones | Ver el potencial del proyecto completo | Enlace directo, presentación |

## 3. Alcance

### 3.1 Versión 1 (prototipo)

- **RF-01.** La v1 publica solo el universo **_Sangre y Sueño_**, tratado como **una sola obra con varias partes**:
  - el poemario (*Relatos poéticos de Diego Calahumana*, 1981);
  - el cancionero (1996);
  - las grabaciones: el disco Discolandia de 1984, las grabaciones caseras de 1993–95 y los recitales de 1981.
- **RF-02.** La sección **Videos** publica **todos** los videos disponibles con derechos autorizados, sean o no de *Sangre y Sueño* (por ejemplo *Los Caminos del Hombre*, documentales y la presentación de 1996).
- **RF-03.** Las demás obras aparecen en la portada como tarjetas **«próximamente»**: *Fuego desvelado*, *Talismán de viento*, *Cristal de silencio*, *El libro de las odas*, *Nuevas odas para Silvia*, *Haikus* y *Cartas de amor de Telmo Castro*. La Fundación confirma la lista. Existen como obras reales en el panel de administración, marcadas como no publicadas.
- **RF-04.** El sitio es **público**, sin registro ni bloqueo.

### 3.2 Fuera de la v1 (futuro)

- La aplicación Android (ver §10).
- El zoom profundo por mosaicos (IIIF) en la galería.
- La letra sincronizada línea por línea con el audio.
- La versión en inglés: la interfaz queda preparada, pero no se traduce todavía.
- La descarga de audio para escuchar sin conexión.

## 4. Estructura e información

La columna vertebral del archivo es la **obra**, no el tipo de archivo.

```
Inicio
├── Obras
│   └── Sangre y Sueño (obra)
│       ├── Sección (ej. «Relatos poéticos», «Cancionero») — ordenables
│       │   └── Texto (poema / canción) — ordenables
│       └── …
├── Escuchar   (vista transversal: todas las grabaciones)
├── Galería    (vista transversal: dibujos, acuarelas, pinturas, fotos, documentos)
├── Leer       (vista transversal: todos los textos)
├── Videos     (sección propia)
├── Marcelo    (biografía y cronología)
└── Buscar
```

- **RF-05.** Una **obra** se divide en **secciones ordenadas** y cada sección en **textos ordenados**. La Fundación puede crear, renombrar y reordenar secciones y textos desde el admin. Nada de esta estructura queda fijo en el código.
- **RF-06.** Las grabaciones, los dibujos y los videos son colecciones aparte, **enlazadas** a los textos que les corresponden.
- **RF-07.** Escuchar, Galería y Leer son **vistas transversales** de todo el archivo, con filtros (por obra, año, tipo, serie, técnica).
- **RF-08.** Los videos **no** están ligados a los poemas: tienen su propia sección. Si en el futuro se hacen videoclips de poemas (se prevén uno o dos), se enlazan al poema correspondiente.

## 5. Páginas

### 5.1 Inicio

- **RF-10.** El título es «Archivo Marcelo de Urioste» y el subtítulo «El regocijo de vivir — poesía, música y memoria».
- **RF-11.** Tiene una portada de alto impacto con un **dibujo animado** de Marcelo y una referencia visual a La Paz y el Illimani.
- **RF-12.** Lleva una entrada destacada a *Sangre y Sueño*, accesos a Escuchar, Galería, Leer, Videos y Marcelo, y las tarjetas de obras «próximamente».

### 5.2 Página de la obra (*Sangre y Sueño*)

- **RF-13.** Muestra la presentación y el contexto de la obra, y el índice de secciones y textos en el orden definido en el admin.
  - Una parte de la obra puede ser un **disco**: muestra sus temas en el orden del disco, cada uno enlazado a su letra. *Sangre y Sueño* tiene tres partes, como la edición conmemorativa: la de 1981, el disco de 1984 y la de 1995.
- **RF-14.** Tiene un acceso para **escuchar toda la obra** (cola de reproducción con las grabaciones principales en orden).
- **RF-15.** Es la página a la que lleva el **QR único** del libro (ver RF-60).

### 5.3 Página de un texto (poema o canción)

- **RF-16.** Muestra el **texto** del poema o la letra de la canción.
- **RF-17.** Muestra **todas las versiones** grabadas de la canción, al mismo nivel, sin una principal, cada una con su fuente, año y créditos. Van en el orden de los grupos de Escuchar: el disco de 1984, los recitales, las grabaciones de estudio de 1995–1996 y las caseras. Así lo pidió la Fundación el 30 de noviembre de 2026 ([ADR 0066](adr/0066-every-version-at-the-same-level.md)).
- **RF-18.** Si no existe grabación, el texto se muestra igual, con la nota **«Grabación no disponible en el archivo»**.
- **RF-19.** Muestra los **dibujos que ilustran** el texto. Muchos dibujos a tinta llevan versos de las canciones escritos a mano.
- **RF-20.** Muestra el **facsímil** (la página original escaneada) cuando exista. La lectura principal siempre es el texto transcrito.
- **RF-83.** Cada poema de la parte de 1981 muestra como página original las **páginas del libro impreso de 1981** donde está, escaneadas, con su signatura del Archivo Digital (por ejemplo `SYS-04-LIB-01.tif`). La tapa, la portada, el índice y la contratapa del libro también están en el archivo del sitio.
- **RF-84.** Cada poema muestra sus **partituras** en una sección propia, «Partituras», aparte de los dibujos y con su enlace arriba: las pasadas en limpio de 1996, los borradores y la versión para orquesta de «Cordillera Real». Cada página lleva su signatura del Archivo Digital (por ejemplo `SYS-04-PAR-01.tif`). En la galería, las partituras tienen su propio filtro.
- **RF-85.** Las **canciones grabadas en 1996** (carpeta «Sangre y Sueño ProAudio 1996» del disco) están todas en el sitio, entre las versiones de su canción y en el grupo «Sangre y Sueño (1995–1996)» de Escuchar. Cada una dice en su nota qué archivo del Archivo Digital es su original. Las que podrían repetir una toma que ya estaba se marcan para confirmar de oído.
- **RF-86.** Cada poema muestra en una sección propia, «Cancioneros y manuscritos», las **páginas donde fue escrito** antes y después del libro: los seis cancioneros mecanografiados (1968–1981), las hojas sueltas, los borradores a mano, «Fuego desvelado» (1995) y el cuaderno de cuecas (1996), de la más antigua a la más reciente y con su enlace arriba. Cada página lleva su signatura del Archivo Digital. Las copias escaneadas dos veces aparecen una sola vez.
- **RF-87.** Las **pinturas en color** de cada poema están todas en el sitio y llevan a su poema, con su signatura del Archivo Digital. Si de una pintura solo queda la foto del álbum, se publica la foto y se dice.
- **RF-88.** Cada obra puede tener una **cronología** (`/<obra>/cronologia/`), enlazada desde su página: los hechos en orden, cada uno con cuándo pasó tan preciso como lo dice el archivo, dónde lo dice, lo que está por confirmar, y sus afiches, recortes, grabaciones, videos y textos. La de Sangre y Sueño reúne todo lo que el archivo dice de la presentación del libro en 1981, de la primera velada al disco de 1984 y la presentación de 1996. La Fundación la edita en el panel.
- **RF-89.** La **galería** se ordena en secciones: primero las imágenes de cada obra (Sangre y Sueño), después cada **serie** de dibujos y pinturas en el orden en que Marcelo las guardó (caballos, rostros y manos, Huamán Poma, García Lorca, personajes de La Paz, Diego Calahumana, dibujos para Sylvia y las demás), con su descripción, y al final «Otras imágenes». Los filtros ocultan las secciones que quedan vacías. La Fundación edita las series y su orden en el panel. No se publican los dibujos que pueden ser de Camila.
- **RF-21.** Muestra **notas críticas** (comentarios del editor, variantes entre ediciones) solo cuando tengan contenido.
- **RF-22.** Indica la **edición o fuente** del texto. Mientras no exista el texto canónico, se usa el del Tomo I de *El Regocijo de Vivir* (Plural, 2012), marcado internamente como provisional (ver §8).
- **RF-77.** La **letra entera** queda a la izquierda y los **dibujos** a la derecha. Mientras pasan los dibujos, la letra sigue a la vista; si no cabe en la pantalla, baja con la página para que no quede ningún verso escondido. En el teléfono va primero la letra y después los dibujos. Es la forma B que se aprobó el 17 de diciembre de 2026 sobre las maquetas de «Alcalde de la Canción» y «Cordillera Real».
- **RF-78.** Al principio de la página hay **llamadas** a cada clase de material que tiene el texto (grabaciones, dibujos, página original), con cuántas piezas hay de cada una. Llevan a su sección. Las que el texto no tiene no aparecen.
- **RF-23.** Si hay lecturas en voz de Marcelo de ese poema, se incluyen como una grabación más. Existen muy pocas.

### 5.4 Escuchar

- **RF-24.** Lista todas las grabaciones con filtros por obra, tipo (canción, recital, lectura, entrevista), año y procedencia.
  - Las grabaciones se agrupan siempre en este orden: *Sangre y Sueño* (1984), Recital 1, Recital 2, *Sangre y Sueño* (1995–1996), Grabación casera 1, Grabación casera 2 (solo guitarra), Lecturas y Entrevistas. Es una lista fija: el panel ofrece solo estos grupos. Orden pedido por Rafo el 30 de noviembre de 2026.
- **RF-25.** Las grabaciones largas (recitales de 30 a 46 minutos, entrevistas) se pueden escuchar completas.
  - **Limitación conocida:** el hosting gratuito no acepta archivos de más de 25 MB. Las grabaciones que lo superan (unas 8, de más de ~30 minutos) se publican recomprimidas en **mono a 64 kbps**, de forma automática. El archivo original en calidad completa se conserva en el repositorio y en Internet Archive. Una grabación de más de ~52 minutos tendría que dividirse. Mejora futura: partir los recitales en una pista por canción ([ADR 0045](adr/0045-long-audio-recompressed-at-build.md)).

### 5.5 Galería

- **RF-26.** Muestra dibujos, acuarelas, pinturas, fotografías y documentos con filtros por serie, técnica, año y obra relacionada.
- **RF-27.** Cada pieza se ve en buena resolución con **zoom y desplazamiento**. El zoom profundo queda para el futuro.
- **RF-28.** Las **hojas con varios paneles** se muestran como «hoja completa» y sus paneles sueltos como piezas relacionadas, enlazadas en ambos sentidos.
- **RF-29.** La ficha de un dibujo enlaza el texto o la canción que ilustra.
  - Al hacer clic en un dibujo de la página de una canción se abre la galería filtrada por esa canción, con todos sus dibujos. La galería tiene un filtro «Canción». Lo pidió la Fundación el 30 de noviembre de 2026.

### 5.6 Videos

- **RF-30.** Lista los videos (series como *Los Caminos del Hombre*, documentales, presentaciones) con su ficha.
- **RF-31.** Al principio se muestra solo la **miniatura**. El reproductor se carga **al hacer clic**, en modo de privacidad, sin rastreo antes de reproducir.

### 5.7 Marcelo

- **RF-32.** Tiene una biografía basada en el perfil de la propuesta original, que la Fundación revisa y amplía.
- **RF-33.** Tiene una **cronología**: 1952 nacimiento en La Paz · 1981 Premio Franz Tamayo y premio de la Alcaldía por *Cordillera Real* · 1983 fundación del Movimiento de la Nueva Canción Boliviana · 1984 disco *Sangre y Sueño* y Festival de Quito · 1985 Premio Perspectiva por *Fuego desvelado* · 1997 fallecimiento en Washington D. C.
- **RF-34.** Incluye fotografías de Marcelo, como el retrato en el micrófono y la foto del afiche.

### 5.8 Buscar

- **RF-35.** Busca en todo el archivo: títulos, **títulos alternativos**, letras, poemas y fichas.
- **RF-36.** Funciona también **sin conexión**.

## 6. Ficha archivística

- **RF-40.** Cada pieza (texto, grabación, dibujo, video, documento) tiene una **ficha visible** con estos campos, según corresponda:
  - código de inventario, título y títulos alternativos;
  - fecha, técnica o formato, medidas o duración;
  - serie o colección, procedencia y créditos;
  - estado de derechos y licencia;
  - enlace al original de preservación, si existe;
  - **cómo citar** la pieza, con su enlace permanente.
- **RF-41.** Los campos siguen el estándar **Dublin Core** (ver RT, §4.3).

## 7. Experiencia

### 7.1 Identidad visual

- **RF-45.** El tono es **editorial-archivístico**: papel cálido, tipografía con serifa para poemas y letras, y los propios dibujos de Marcelo como elementos gráficos (por ejemplo el personaje del sombrero de copa).
- **RF-46.** Debe evitar la apariencia de plantilla genérica de aplicación.

### 7.2 Reproductor de audio

- **RF-47.** Un **mini-reproductor fijo** en la parte inferior **sigue sonando al navegar** entre páginas.
- **RF-48.** Tiene **cola de reproducción** («escuchar toda la obra», agregar a la cola) y controles estándar (reproducir, pausa, anterior, siguiente, barra de progreso).
- **RF-49.** En la página de una canción, la **letra** se ve junto al audio. No hay sincronización línea por línea en la v1.

### 7.3 Dibujos animados

- **RF-50.** En la v1 se animan **2 o 3 dibujos «estrella»** de forma artesanal, combinando el trazo que se dibuja solo con partes que se mueven. Los demás se muestran estáticos y se animan en versiones futuras.
- **RF-51.** La primera animación es **«Alcalde de la canción»** (`93.tif`): el hombre de sombrero de copa **rasguea la guitarra mientras suena una canción** en el reproductor. Otros candidatos son el guitarrista con notas musicales (`29B.tif`) y el guitarrista con el corazón atravesado (`8D.tif`).
- **RF-52.** Las animaciones respetan la preferencia del sistema de **«reducir movimiento»**: en ese caso se muestra el dibujo estático.

### 7.4 Uso sin conexión e instalación

- **RF-53.** El sitio se puede **instalar** en el teléfono como aplicación (PWA).
- **RF-54.** Después de la primera visita funcionan **sin conexión** la estructura, los textos, las fichas y el buscador. El audio y el video requieren conexión.

### 7.5 Idioma

- **RF-55.** La interfaz y el contenido están **solo en español** en la v1, preparados para agregar inglés sin rehacer el sitio.

### 7.6 Accesibilidad

- **RF-56.** El sitio cumple **WCAG 2.2 AA**:
  - contraste suficiente y navegación completa con teclado;
  - texto alternativo en las imágenes y lectura correcta con lectores de pantalla;
  - transcripciones de las entrevistas cuando existan.

### 7.7 Navegación

- **RF-73.** En una página larga, al bajar aparece un botón **«Volver arriba»** que lleva al principio de la página. No tapa el reproductor. Lo pidió la Fundación el 30 de noviembre de 2026.

## 8. Contenido y derechos

- **RF-57.** **Solo se publica** lo que tiene el estado de derechos **«autorizado»**. Cada pieza tiene un campo de derechos (autorizado / pendiente / restringido). La Fundación gestiona las autorizaciones en paralelo y el sitio sale con lo autorizado que haya en ese momento.
- **RF-58.** El **texto canónico** de *Sangre y Sueño* está en elaboración. Hasta entonces se usa el del Tomo I (2012) como provisional. El canónico **cambiará el orden y el título de muchos poemas**, así que:
  - cada texto tiene una **identidad permanente** que no depende de su título ni de su posición;
  - guarda sus **títulos alternativos** (el del Tomo I, el del disco y el de la grabación), que el buscador también encuentra;
  - su **orden** es explícito y editable;
  - tiene un **enlace permanente** (`/id/<id>/`) que siempre lleva a su página actual aunque cambien el título y la URL. Ese es el enlace para citar; las URLs basadas en el título pueden cambiar.
- **RF-59.** La carga inicial de *Sangre y Sueño* se hace de forma automatizada. Después, la Fundación completa y corrige las fichas desde el admin.
- **RF-76.** La parte de 1981 tiene los **41 textos del libro de 1981**, cada uno con su página. «Encuentros», que el Word del editor escribe en negrita y no como título, es un texto aparte y no el final de «Nuestra Señora de La Paz». Los números de página del Word no aparecen entre los versos. Se decidió el 17 de diciembre de 2026.
- **RF-79.** Cada dibujo del **block de dibujos con versos** («Proyectos Block Dibujos Gris») que ilustra un poema de *Sangre y Sueño* está en el sitio, en la página de su poema, con su descripción y con su **signatura del Archivo Digital** (por ejemplo `SYS-04-DIB-03.tif`), que dice en qué carpeta de la copia está el original. Cada viñeta recortada apunta a la hoja de la que sale. Los títulos, descripciones y relaciones se propusieron mirando cada dibujo, y la Fundación los confirma desde el admin.

## 9. QR, medición y panel de administración

### 9.1 QR

- **RF-60.** Hay **un solo QR** para todo el libro. Apunta a la página de *Sangre y Sueño* en el dominio de la Fundación (previsto: `marcelodeurioste.org/sangre-y-sueno`) y lleva una marca para medir cuántas visitas llegan desde el libro.
- **RF-61.** La dirección del QR **no cambia nunca**, aunque cambie la aplicación.

### 9.2 Estadísticas

- **RF-62.** El sitio mide las visitas **sin cookies** y sin banner de consentimiento. Hay un **panel público** de estadísticas que se puede compartir con financiadores.

### 9.3 Panel de administración (`/admin`)

- **RF-65.** Lo usa una persona **sin conocimientos de informática**. La interfaz está en español y entra con **usuario y contraseña**, sin cuenta de GitHub.
- **RF-66.** Permite **crear y editar** obras, secciones, textos, grabaciones, dibujos y otras imágenes, videos, la biografía y la cronología, **incluidas obras nuevas además de *Sangre y Sueño***.
- **RF-67.** Permite **subir audio e imágenes** directamente desde el formulario, sin ayuda del desarrollador. Las imágenes se optimizan solas al publicarse. Todo se guarda en el repositorio del proyecto, sin servicios de pago ni tarjeta ([ADR 0044](adr/0044-media-in-the-repository.md)).
- **RF-68.** Permite **relacionar** piezas: este dibujo ilustra esta canción, esta grabación es una versión de esta canción, este panel pertenece a esta hoja.
- **RF-69.** Permite **reordenar** secciones y textos.
- **RF-70.** Lo que se guarda **se publica directamente**, en uno o dos minutos, sin paso de aprobación.
- **RF-71.** Si una ficha tiene un error grave (falta un campo obligatorio o un enlace roto), la publicación se detiene y el sitio anterior sigue en línea.
- **RF-72.** **Lista de pendientes de la Fundación** (`/admin/pendientes/`). Muestra todo lo que falta hacer en el archivo, agrupado y con un enlace para editar cada pieza: derechos por confirmar, dudas anotadas, canciones sin grabación, grabaciones sin canción, videos por subir a YouTube, textos provisionales, imágenes sin código de inventario y archivos subidos que ninguna ficha usa.
  - La lista **se calcula a partir del propio contenido** cada vez que se publica: es la única fuente de verdad. No hay una lista aparte que mantener; una tarea desaparece sola cuando se corrige la pieza ([ADR 0046](adr/0046-pending-tasks-derived-from-content.md)).
  - Cada ficha tiene un campo **«Qué falta revisar»** para anotar dudas. Mientras tenga texto, la pieza aparece en la lista; al borrarlo, desaparece. Es distinto de las **notas**, que son información permanente de archivo.
  - La página no aparece en el sitio público ni en los buscadores.
- **RF-74.** La página de pendientes dice **si el último cambio se publicó**, si se está publicando o si no se pudo publicar. Lo pidió el desarrollador el 11 de diciembre de 2026.
- **RF-75.** Si un cambio guardado en el panel no se publica, **llega un correo** a una lista de direcciones. La lista puede tener varias y se cambia sin tocar el código ([ADR 0068](adr/0068-tell-people-when-a-change-is-not-published.md)).

## 10. Aplicación Android (futuro)

- **RF-80.** Más adelante habrá una aplicación Android **dedicada solo a *Sangre y Sueño***, que acompaña al libro.
- **RF-81.** «Restringida» significa que **contiene un solo libro**, no que esté bloqueada: no requiere código ni compra.
- **RF-82.** La app debería poder leer los textos sin conexión. La descarga de audio para escuchar sin conexión se evaluará en ese momento.

## 11. Pendientes de contenido

Son tareas de la Fundación o de los editores, no decisiones de diseño. Los pendientes sobre piezas concretas se ven en la lista de pendientes (RF-72); las demás tareas están en el [inventario](inventario/README.md).

- El texto canónico de *Sangre y Sueño*, que está en elaboración.
- El escaneo de un ejemplar de la edición de 1981, para el facsímil.
- Las autorizaciones de derechos: TVB/Bolivisión, Pro-Audio, Radio Cristal, Montgomery County y Plural editores (texto).
- Resolver los duplicados y los nombres dudosos del archivo.
- Relacionar los códigos del inventario de dibujos con los nombres de archivo.
- Tener el logo en formato vectorial.
- Comprar el dominio y crear las cuentas de la Fundación.
