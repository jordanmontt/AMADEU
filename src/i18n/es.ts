/**
 * Spanish UI strings (RF-55, RT-43). Components never hard-code UI text: they read it from
 * here, so an English file can be added later with the same keys.
 */
export const es = {
  site: {
    name: 'Archivo Marcelo de Urioste',
    /** Under the icon of the installed app, where space is short. */
    shortName: 'Marcelo de Urioste',
    tagline: 'El regocijo de vivir — poesía, música y memoria',
    skipToContent: 'Saltar al contenido',
    backToTop: 'Volver arriba',
    backToTopShort: 'Arriba',
    mainNavigation: 'Principal',
    footer:
      'Archivo digital de la obra de Marcelo de Urioste Nardín (La Paz, 1952 – Washington D. C., 1997). ' +
      'Los textos, grabaciones, dibujos y videos tienen todos los derechos reservados, salvo que la ficha indique otra licencia.',
    footerFoundation: 'Una edición de la Fundación Marcelo de Urioste.',
    statistics: 'Estadísticas públicas de visitas (sin cookies)',
  },
  nav: {
    obras: 'Obras',
    escuchar: 'Escuchar',
    galeria: 'Galería',
    leer: 'Leer',
    videos: 'Videos',
    marcelo: 'Marcelo',
    buscar: 'Buscar',
  },
  home: {
    title: 'El regocijo de vivir',
    subtitle: 'Poesía, música y memoria',
    lede: 'Poesía, canciones, dibujos y voz de Marcelo de Urioste (La Paz, 1952 – Washington D. C., 1997).',
    enterWork: 'Entrar a',
    worksHeading: 'Obras',
    upcoming: 'Próximamente',
    listenHeading: 'Para empezar a escuchar',
    listenAll: 'Todas las grabaciones',
    galleryHeading: 'Del cuaderno de dibujos',
    galleryAll: 'Toda la galería',
  },
  works: {
    title: 'Obras',
    intro:
      'Los libros, discos y cuadernos de Marcelo de Urioste. Las obras marcadas «próximamente» se irán sumando al archivo.',
  },
  chronicle: {
    title: 'Cronología',
    intro: 'Lo que pasó con la obra, en orden, con lo que el archivo guarda de cada hecho.',
    link: 'Cronología',
    linkSummary: (count: number) =>
      count === 1
        ? 'Un hecho, con lo que el archivo guarda de él.'
        : `${count} hechos, en orden, con lo que el archivo guarda de cada uno.`,
    sources: 'Dónde lo dice el archivo:',
    doubt: 'Por confirmar:',
    recordingsLabel: (title: string) => `Grabaciones de «${title}»`,
    textsLabel: 'Textos',
    videosLabel: 'Videos',
  },
  work: {
    contentsHeading: 'Contenido',
    textCount: (count: number) => (count === 1 ? '1 texto' : `${count} textos`),
    trackCount: (count: number) => (count === 1 ? '1 tema' : `${count} temas`),
  },
  text: {
    backToWork: 'Volver a la obra',
    recordingsHeading: 'Grabaciones',
    recordingUnavailable: 'Grabación no disponible en el archivo.',
    provisionalNote:
      'Texto provisional, tomado de la edición indicada en la ficha. Será reemplazado por el texto de su edición definitiva.',
    dedicationLabel: 'Dedicatoria',
    /** Other titles the text was published or recorded under (RF-35). */
    altTitles: (titles: readonly { title: string; source: string }[]) =>
      `También titulado ${titles.map(({ title, source }) => `«${title}» (${source})`).join(', ')}.`,
    notesHeading: 'Notas de la edición',
    /** The superscript link from a verse to its note (ADR 0057). */
    noteCall: (number: number) => `Nota ${String(number)}`,
    noteBack: (number: number) => `Volver al verso de la nota ${String(number)}`,
    criticalNotesHeading: 'Notas críticas',
    illustrationsHeading: 'Dibujos',
    scoresHeading: 'Partituras',
    manuscriptsHeading: 'Cancioneros y manuscritos',
    /** The column with the whole poem, beside the drawings (RF-77). */
    versesHeading: 'Letra',
    /** The links at the top of a text page to each kind of material it has (RF-78). */
    callsLabel: 'En esta página',
    facsimileHeading: 'Página original',
    recordHeading: 'Ficha',
    page: (pages: string) => `p. ${pages}`,
  },
  recording: {
    play: (title: string) => `Escuchar «${title}»`,
    pause: (title: string) => `Pausar «${title}»`,
    enqueue: (title: string) => `Agregar «${title}» a la cola`,
    enqueueShort: 'A la cola',
    /** One credit of a recording: "Dirección musical: Ana Pérez". */
    credit: (role: string, name: string) =>
      `${role.charAt(0).toUpperCase()}${role.slice(1)}: ${name}`,
  },
  player: {
    label: 'Reproductor',
    play: 'Reproducir',
    pause: 'Pausar',
    previous: 'Anterior',
    next: 'Siguiente',
    position: 'Posición en la grabación',
    positionText: (elapsed: string, total: string) => `${elapsed} de ${total}`,
    queue: 'Cola',
    queueHeading: 'Cola de reproducción',
    /** Read after the count on the queue button: "Cola 2 grabaciones". */
    queueUnit: (count: number) => (count === 1 ? 'grabación' : 'grabaciones'),
    remove: (title: string) => `Quitar «${title}» de la cola`,
    nowPlaying: 'Sonando',
    lyrics: 'Ver la letra',
    added: (count: number) =>
      count === 0
        ? 'Ya estaba en la cola.'
        : count === 1
          ? 'Agregada a la cola.'
          : `${String(count)} grabaciones agregadas a la cola.`,
    loadError: (title: string) => `No se pudo cargar «${title}».`,
    offline: (title: string) =>
      `«${title}» necesita conexión a internet: las grabaciones no se guardan para escuchar sin conexión.`,
    playWork: 'Escuchar toda la obra',
    playWorkSummary: (count: number, duration: string) =>
      `${String(count)} ${count === 1 ? 'grabación' : 'grabaciones'}, ${duration}`,
  },
  listen: {
    title: 'Escuchar',
    intro:
      'Todas las grabaciones del archivo: canciones, recitales y lecturas de Marcelo de Urioste.',
    noCollection: 'Otras grabaciones',
    filtersLabel: 'las grabaciones',
    count: (count: number) => (count === 1 ? '1 grabación' : `${String(count)} grabaciones`),
    versionOf: 'Versión de',
  },
  gallery: {
    title: 'Galería',
    intro: 'Dibujos, acuarelas, pinturas y documentos de Marcelo de Urioste.',
    otherPictures: 'Otras imágenes',
    sheetHeading: 'Hoja completa',
    panelsHeading: 'Viñetas de esta hoja',
    illustratesHeading: 'Ilustra',
    viewLarge: 'Ampliar la imagen',
    /** The zoom viewer (RF-27). */
    zoom: {
      close: 'Cerrar',
      zoom: 'Acercar o alejar',
      previous: 'Anterior',
      next: 'Siguiente',
      error: 'No se pudo cargar la imagen.',
    },
    filtersLabel: 'la galería',
    count: (count: number) => (count === 1 ? '1 imagen' : `${String(count)} imágenes`),
  },
  read: {
    title: 'Leer',
    intro: 'Todos los textos publicados, obra por obra.',
    filtersLabel: 'los textos',
    count: (count: number) => (count === 1 ? '1 texto' : `${String(count)} textos`),
  },
  videos: {
    title: 'Videos',
    intro: 'Programas de televisión, documentales y presentaciones.',
    empty:
      'Los videos se publicarán cuando estén en el canal de la Fundación y tengan sus autorizaciones.',
    play: (title: string) => `Reproducir «${title}» (se carga desde YouTube)`,
    notYetOnYouTube: 'Este video todavía no está publicado en YouTube.',
  },
  marcelo: {
    title: 'Marcelo de Urioste',
    timelineHeading: 'Cronología',
    photographsHeading: 'Fotografías',
  },
  search: {
    title: 'Buscar',
    intro: 'Busca en títulos, letras, poemas y fichas de todo el archivo.',
    noScript: 'El buscador necesita JavaScript.',
  },
  filters: {
    label: (what: string) => `Filtrar ${what}`,
    work: 'Obra',
    kind: 'Tipo',
    year: 'Año',
    collection: 'Procedencia',
    technique: 'Técnica',
    series: 'Serie',
    text: 'Canción',
    all: 'Todos',
    option: (label: string, count: number) => `${label} (${String(count)})`,
    clear: 'Quitar filtros',
    none: 'Nada coincide con estos filtros.',
  },
  kinds: {
    poem: 'Poema',
    song: 'Canción',
    recital: 'Recital',
    reading: 'Lectura',
    interview: 'Entrevista',
    lecture: 'Conferencia',
    instrumental: 'Instrumental',
    drawing: 'Dibujo',
    watercolor: 'Acuarela',
    painting: 'Pintura',
    photo: 'Fotografía',
    document: 'Documento',
    manuscript: 'Cancionero o manuscrito',
    score: 'Partitura',
    poster: 'Afiche',
  },
  record: {
    fields: {
      work: 'Obra',
      section: 'Sección',
      kind: 'Tipo',
      date: 'Fecha',
      place: 'Lugar',
      technique: 'Técnica',
      dimensions: 'Medidas',
      duration: 'Duración',
      collection: 'Colección',
      venue: 'Lugar',
      series: 'Serie',
      inscription: 'Inscripción',
      source: 'Fuente',
      inventoryCode: 'Código de inventario',
      rightsHolder: 'Titular de derechos',
      license: 'Derechos',
      original: 'Original',
      permalink: 'Enlace para citar',
    },
    licenses: {
      'all-rights-reserved': 'Todos los derechos reservados',
    } as Readonly<Record<string, string>>,
    originalLink: 'Ver en Internet Archive',
  },
  permalink: {
    redirecting: 'Redirigiendo…',
  },
  pendingTasks: {
    title: 'Pendientes de la Fundación',
    intro:
      'Esta lista se calcula a partir del contenido del archivo cada vez que se publica. ' +
      'Una tarea desaparece sola cuando el contenido ya no la necesita: por ejemplo, al marcar ' +
      'los derechos como autorizados o al borrar el campo «Qué falta revisar».',
    nothingPending: 'No hay pendientes.',
    edit: 'Editar',
    total: (count: number) => (count === 1 ? '1 pendiente' : `${count} pendientes`),
    kinds: {
      'rights-pending': {
        title: 'Confirmar derechos',
        help: 'Piezas con derechos pendientes: no se publican hasta marcarlas como autorizadas.',
      },
      review: {
        title: 'Revisar',
        help: 'Dudas anotadas en el campo «Qué falta revisar».',
      },
      'song-without-recording': {
        title: 'Canciones sin grabación',
        help: 'Canciones sin ninguna grabación en el archivo.',
      },
      'recording-without-text': {
        title: 'Grabaciones sin canción',
        help: 'Grabaciones de música que todavía no están relacionadas con su letra.',
      },
      'duplicate-recording': {
        title: 'Grabaciones repetidas',
        help:
          'Grabaciones de la misma canción y con la misma duración que otra: casi seguro, el mismo ' +
          'audio subido dos veces. Si es así, borra la ficha que sobra.',
      },
      'video-without-youtube': {
        title: 'Videos sin publicar en YouTube',
        help: 'Falta subir el video al canal de la Fundación y anotar su identificador.',
      },
      'provisional-text': {
        title: 'Textos provisionales',
        help: 'Textos tomados de una edición anterior, que se reemplazarán por el de su edición definitiva.',
      },
      'artwork-without-inventory-code': {
        title: 'Imágenes sin código de inventario',
        help: 'Falta relacionar la imagen con su código del inventario de dibujos.',
      },
    },
    duplicateOf: (title: string, id: string) => `Parece la misma grabación que «${title}» (${id}).`,
    unusedFiles: {
      title: 'Archivos sin usar',
      help:
        'Imágenes o audios subidos que ninguna ficha usa; por ejemplo, el de una ficha borrada, ' +
        'porque el panel no borra el archivo junto con su ficha. No impiden publicar. ' +
        'Si sobran, bórralos en el panel, en «Recursos».',
    },
    collections: {
      works: 'Obra',
      texts: 'Texto',
      recordings: 'Grabación',
      artworks: 'Imagen',
      videos: 'Video',
      people: 'Persona',
      events: 'Hecho de la cronología',
      series: 'Serie',
    },
    /** The types of the filter, in plural: what each task is about. */
    types: {
      works: 'Obras',
      texts: 'Textos',
      recordings: 'Audios',
      artworks: 'Imágenes',
      videos: 'Videos',
      people: 'Personas',
      events: 'Cronología',
      series: 'Series',
      'unused-files': 'Archivos sin usar',
    },
    filtersLabel: 'los pendientes',
  },
  /** Whether the last change reached the site (RF-74). */
  publication: {
    checking: 'Comprobando si el último cambio se publicó…',
    publishing: () => 'Publicando el último cambio… Tarda unos minutos.',
    published: (date: string) => `Publicado. El último cambio llegó al sitio el ${date}.`,
    failed: (date: string) =>
      `No se publicó el último cambio (${date}). El sitio sigue en línea con la versión anterior. ` +
      'Avísale a Sebastián.',
    unknown: 'No se pudo comprobar si el último cambio se publicó. Vuelve a abrir esta página.',
  },
  /** Read-only helper pages of the admin panel (ADR 0059). */
  adminOverview: {
    navLabel: 'Ayuda del panel',
    panel: 'Abrir el panel',
    images: 'Imágenes',
    recordings: 'Grabaciones',
    texts: 'Textos',
    pending: 'Pendientes',
    guide: 'Guía',
    imagesIntro:
      'Todas las imágenes del archivo, para encontrar una a simple vista. «Editar» la abre en el panel; ' +
      'su título es el que aparece al elegirla en un campo como «Imagen de portada».',
    recordingsIntro:
      'Todas las grabaciones, para escucharlas antes de editarlas. «Editar» abre la grabación en el panel.',
    textsIntro:
      'Todos los textos de cada obra, en el orden en que aparecen en el sitio, con su número de orden.',
    edit: 'Editar',
    notPublished: 'No publicada',
    rightsPending: 'Sin publicar: derechos pendientes. La imagen y el audio se ven al autorizarla.',
    textsOf: (titles: readonly string[]) => `Versión de: ${titles.join(', ')}`,
    noText: 'Sin texto vinculado',
    order: (order: number) => `n.º ${String(order)}`,
  },
} as const;

export type UiStrings = typeof es;
