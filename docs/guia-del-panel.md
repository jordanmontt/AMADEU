---
title: Guía del panel
---

Esta guía es para quien edita el archivo desde la Fundación. No hace falta saber programar. También está dentro del panel, en `/admin/guia/`.

## Entrar

El panel está en la dirección del sitio seguida de `/admin/`, por ejemplo `https://marcelodeurioste.org/admin/`. Se entra con el **usuario y la contraseña** que te da la persona que administra el panel. La primera vez el panel te pide elegir una contraseña nueva.

Los menús aparecen en el idioma de tu navegador. Si salen en otro idioma, en **Configuración** puedes elegir «Español».

## Qué hay en el panel

| Sección | Qué contiene |
|---|---|
| **Obras** | Los libros, discos y cuadernos, con sus partes en orden. Una parte puede ser un disco: *Sangre y Sueño* tiene la de 1981, el disco de 1984 y la de 1995. |
| **Textos** | Los poemas y las letras de canciones. Se abren agrupados por libro, como carpetas; arriba de la lista puedes agruparlos por sección. |
| **Audios** | Las grabaciones: canciones, recitales, lecturas, entrevistas. Se abren agrupados como en Escuchar: disco de 1984, recitales, estudio, caseras, lecturas y entrevistas. |
| **Imágenes** | Dibujos, acuarelas, pinturas, fotografías, documentos y afiches. Se abren agrupadas por técnica (tinta, acuarela…); arriba de la lista puedes agruparlas por serie. |
| **Videos** | Programas, documentales y presentaciones. |
| **Personas** | Quienes aparecen en los créditos de las grabaciones y los videos. |
| **Biografía y cronología** | El texto sobre Marcelo y la lista de fechas de su vida. |

## Páginas de ayuda

El panel muestra las piezas solo por su título. Para encontrarlas a simple vista hay páginas de ayuda, enlazadas entre sí:

- **Imágenes** (`/admin/imagenes/`): todas las imágenes con su miniatura. Así sabes cuál es «Lunita lunita» antes de elegirla como portada.
- **Grabaciones** (`/admin/grabaciones/`): todos los audios, cada uno con su reproductor.
- **Textos** (`/admin/textos/`): los textos de cada obra en el orden del sitio, con su número de orden.
- **Pendientes** (`/admin/pendientes/`): lo que falta hacer en el archivo.
- **Guía** (`/admin/guia/`): esta guía.

En cada una, **Editar** abre la pieza en el panel.

## Lo que se guarda se publica

Cuando guardas, el cambio aparece en el sitio **en unos minutos (entre 5 y 10)**. No hay que aprobarlo.

Antes de publicar, el sistema revisa que todo esté bien: fechas bien escritas, enlaces que apunten a piezas que existen, campos obligatorios llenos. Si algo está mal, **no se publica nada** y el sitio sigue como estaba. Mientras no se arregle, tampoco se publican los cambios que vengan después.

Para saber si tu cambio se publicó, abre **Pendientes** (`/admin/pendientes/`): lo dice arriba. Si dice «No se publicó», avísale a Sebastián. Además llega un correo a las personas encargadas.

## Agregar un texto

1. En **Textos**, pulsa **Nuevo**.
2. Escribe el **título**. El nombre del archivo se forma a partir del título y no cambia después, aunque cambies el título: es el identificador permanente del texto.
3. Elige la **obra** y la **sección**.
4. En **Orden en la sección** usa números con huecos (10, 20, 30…). Así puedes meter un texto entre dos sin renumerar los demás.
5. En **Texto** escribe un verso por línea y deja una línea en blanco entre estrofas.
6. Si el texto tiene **notas de la edición**, márcalas como en el libro: en el verso escribe `[^1]` justo después de la palabra, y en **Notas de la edición** escribe la nota empezando por `[^1]: `. Deja una línea en blanco entre nota y nota. En el sitio, el número aparece pequeño junto a la palabra y lleva a la nota.
7. En **Derechos** elige **Autorizado** solo si la Fundación tiene la autorización. Mientras diga «Pendiente», el texto no se publica.

## Agregar un audio

1. En **Audios**, pulsa **Nuevo**.
2. Sube el **audio** en MP3, de hasta 95 MB. Si el archivo es más grande, pide ayuda: hay que reducirlo antes.
3. Escribe la **duración en segundos**. Por ejemplo, 4 minutos y 5 segundos son 245.
4. En **Textos de los que es versión**, elige la canción o el poema. Así el audio aparece en la página del texto.
5. En **Grupo en Escuchar**, elige dónde aparece: el disco de 1984, Recital 1, Recital 2, el estudio de 1995–1996, Grabación casera 1, Grabación casera 2 (solo guitarra), Lecturas o Entrevistas. Si es un tema de un disco, escribe también su **Número de pista**: la página de la obra muestra los temas en ese orden.
6. Si un texto tiene varias versiones, en su página se muestran todas, al mismo nivel, en el orden de esos grupos.

Si una canción aparece dos veces con la misma duración, casi seguro es el mismo audio subido dos veces: Pendientes lo avisa en «Grabaciones repetidas».

## Agregar una imagen

1. En **Imágenes**, pulsa **Nuevo**.
2. Sube la **imagen**, de hasta 10 MB. El sitio la optimiza solo. Antes de subirla, mira en la página **Imágenes** si ya está en el archivo: muchos cuadros ya están cargados, y una misma obra no debe tener dos fichas.
3. Escribe la **descripción para quien no ve la imagen**. Es obligatoria: describe lo que se ve en una o dos frases. Por ejemplo: «Dibujo a tinta: un hombre de sombrero de copa toca la guitarra frente a una iglesia».
4. En **Textos que ilustra**, elige los textos. El dibujo aparecerá en la página de cada uno.
5. Si es una viñeta recortada de una hoja con varios dibujos, elige la hoja en **Hoja de la que es una viñeta**.

## Poner una imagen en un texto

La imagen se pone desde **su propia ficha**, no desde la del texto:

1. Busca la imagen en la página de ayuda **Imágenes**. Si no está, súbela una sola vez (ver «Agregar una imagen»).
2. Pulsa **Editar** para abrirla en el panel.
3. En **Textos que ilustra**, agrega el texto y guarda.

No subas otra vez una imagen que ya está: cada subida crea una copia y una ficha nueva. El campo **Página original (facsímil)** del texto es solo para el escaneo de la página del libro, no para sus dibujos.

En el sitio, al hacer clic en un dibujo de una canción se abre la galería con todos los dibujos de esa canción.

## Fechas

Las fechas se escriben así:

| Quieres decir | Escribes |
|---|---|
| 1984 | `1984` |
| mayo de 1993 | `1993-05` |
| 12 de junio de 1981 | `1981-06-12` |
| entre 1993 y 1995 | `1993/1995` |

## Lo que falta hacer

La página **Pendientes**, en `/admin/pendientes/`, muestra todo lo que todavía falta en el archivo:
- derechos por confirmar;
- dudas anotadas;
- canciones sin grabación;
- videos que no están en YouTube;
- grabaciones repetidas;
- archivos sin usar.

Arriba de la lista, el filtro **Tipo** muestra solo los pendientes de textos, audios, imágenes o videos; «Todos» vuelve a mostrar todo.

Cada tarea tiene un enlace para abrir la pieza en el panel.

**Archivos sin usar.** Al borrar una ficha, el panel no borra su imagen o su audio: el archivo queda guardado. No impide publicar, pero ocupa lugar. Si sobra, bórralo en el panel, en **Recursos**.

Para anotar una duda sobre una pieza, escríbela en **Qué falta revisar**. Aparece en Pendientes hasta que la borres.

La lista se actualiza sola con cada publicación. Cuando arreglas algo, desaparece de la lista.
