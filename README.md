# AMADEU — Archivo Marcelo de Urioste

Archivo digital público de la obra de **Marcelo de Urioste Nardín** (La Paz, 1952 – Washington D. C., 1997): poeta, músico, cantautor, dibujante, investigador y comunicador boliviano.

La primera versión (v1) publica el universo **_Sangre y Sueño_**: su cancionero, en la edición conmemorativa de 2027, y sus grabaciones. Las demás obras, entre ellas los *Relatos poéticos de Diego Calahumana*, aparecen como «próximamente» y se agregarán desde el panel de administración.

El sitio está en línea, provisionalmente, en https://marcelo-de-urioste.pages.dev/ hasta que la Fundación tenga su dominio.

## Documentación

La documentación para la Fundación está en español y la documentación técnica en inglés. Índice en [`docs/`](docs/README.md):

- [Requerimientos funcionales](docs/01-requerimientos-funcionales.md): qué es la aplicación, qué contiene y cómo se ve.
- [Technical requirements](docs/02-technical-requirements.md) (en inglés): tecnologías, modelo de datos y operación.
- [Architecture](docs/architecture.md) (en inglés): componentes, flujo de datos y despliegue.
- [Architecture Decision Records](docs/adr/README.md) (en inglés): cada decisión con su contexto, su porqué y las alternativas descartadas.
- [CONTRIBUTING.md](CONTRIBUTING.md) (en inglés): cómo instalar, probar y publicar.
- [Inventario del archivo](docs/inventario/README.md): qué material existe y qué falta.
- [Guía del panel de administración](docs/guia-del-panel.md): cómo editar el archivo, para la Fundación.
- [Lo que falta hacer](docs/pendientes-de-la-fundacion.md): lo que solo la Fundación puede hacer o decidir.
- [Deployment](docs/deployment.md) (en inglés): cómo se publica el sitio y qué cuentas hay que conectar.

## Resumen técnico

- Sitio estático con [Astro](https://astro.build) e instalable como PWA, alojado en Cloudflare Pages.
- Sin base de datos: el contenido son archivos Markdown/YAML de este repositorio y se edita con [Sveltia CMS](https://github.com/sveltia/sveltia-cms) en `/admin`.
- Audio e imágenes en este mismo repositorio (sin servicios de pago ni tarjeta), videos en YouTube y originales de preservación en Internet Archive.
- El código está en inglés y la interfaz y las URLs en español.

## Licencias

- **Código:** MIT (ver [LICENSE](LICENSE)), © Sebastian Jordan Montaño.
- **Contenido** (la obra de Marcelo de Urioste: textos, grabaciones, dibujos, videos): todos los derechos reservados, salvo que la ficha de una pieza indique otra licencia.
