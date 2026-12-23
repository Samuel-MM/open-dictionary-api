import type { Dict } from './en';

export const es: Dict = {
  meta: {
    home: {
      title: 'Open Dictionary API: API de diccionario de inglés gratis y abierta',
      description:
        'API de diccionario abierta y gratis para inglés: 1,36 millones de palabras con definiciones, audio, etimologías y traducciones de Wiktionary. Sin clave de API ni registro. Alternativa directa a dictionaryapi.dev.',
    },
    docs: {
      title: 'Referencia de la API: endpoints, errores y límites | Open Dictionary API',
      description:
        'Referencia de la API gratuita de diccionario de inglés: entradas v2 y v3, traducciones, reglas de palabras, manejo del 404, límite de peticiones, CORS, caché y licencias.',
    },
    notFound: {
      title: 'Página no encontrada | Open Dictionary API',
      description: 'Esta página no existe. Vuelve al inicio de Open Dictionary API o a la documentación.',
    },
    ogAlt: 'Open Dictionary API: una API de diccionario de inglés gratuita y sin clave',
  },
  nav: {
    label: 'Principal',
    home: 'Inicio',
    docs: 'Documentación',
    github: 'GitHub',
    skip: 'Saltar al contenido',
    language: 'Idioma',
    theme: 'Cambiar entre tema claro y oscuro',
  },
  englishOnly: {
    title: 'Solo en inglés',
    text: 'La API y todo el contenido del diccionario están solo en inglés. Solo este sitio está traducido: palabras, definiciones y ejemplos se devuelven en inglés.',
  },
  hero: {
    title: 'La API de diccionario abierta y gratis para inglés',
    lead: 'Definiciones, pronunciaciones, audio, etimologías y traducciones de 1,36 millones de palabras en inglés, a partir de Wiktionary. Sin clave de API, sin registro y compatible con dictionaryapi.dev.',
    docs: 'Leer la documentación',
    github: 'Ver en GitHub',
    facts: {
      words: { value: '1,36 M', label: 'palabras y expresiones en inglés' },
      audio: { value: '115 mil', label: 'audios con licencia y autor' },
      translations: { value: '143 mil', label: 'palabras con traducciones' },
      key: { value: 'Ninguna', label: 'clave de API o registro necesarios' },
    },
  },
  playground: {
    label: 'Pruébala',
    route: 'Ruta',
    routes: {
      v2: 'Entradas v2',
      v3: 'Entradas v3',
      translations: 'Traducciones',
    },
    routeHints: {
      v2: 'La misma respuesta que dictionaryapi.dev.',
      v3: 'Entrada completa con etimologías, audio y relaciones.',
      translations: 'La palabra en cientos de otros idiomas.',
    },
    word: 'Palabra en inglés',
    placeholder: 'Escribe una palabra en inglés',
    submit: 'Buscar',
    loading: 'Buscando',
    examples: 'Ejemplos',
    examplesNote: 'Son solo ejemplos. Puedes buscar cualquiera de las cerca de 1,36 millones de palabras y expresiones en inglés.',
    status: 'Estado',
    time: 'Tiempo',
    requestUrl: 'URL de la petición',
    curl: 'La misma petición con curl',
    copy: 'Copiar',
    copied: 'Copiado',
    response: 'Respuesta',
    showAll: 'Mostrar todo',
    showLess: 'Mostrar menos',
    hiddenLines: 'líneas más',
    idle: 'Elige un ejemplo o escribe una palabra y pulsa Buscar.',
    empty: 'Primero escribe una palabra.',
    notFound: 'Esa palabra no está en el diccionario. Revisa la ortografía, usa un apóstrofo recto como en don\'t e inténtalo de nuevo.',
    rateLimited: 'Demasiadas búsquedas en poco tiempo. Espera unos segundos e inténtalo de nuevo.',
    failed: 'El diccionario no respondió como se esperaba. Inténtalo de nuevo en un momento.',
    network: 'No se pudo conectar con el diccionario. Revisa tu conexión e inténtalo de nuevo.',
  },
  quickstart: {
    title: 'Inicio rápido',
    lead: 'Haz una petición GET. No hay nada que instalar ni claves que gestionar.',
    terminal: 'Terminal',
    javascript: 'JavaScript',
    python: 'Python',
  },
  migration: {
    titleStart: '¿Vienes de',
    titleEnd: '?',
    lead: 'La v2 mantiene las mismas rutas, campos y orden. Cambia el host y deja el resto de tu código igual.',
    note: 'Una diferencia: una palabra desconocida devuelve un 404 cuyo cuerpo no es JSON, así que revisa el código de estado en lugar de leer el cuerpo.',
  },
  how: {
    title: 'Cómo funciona',
    lead: 'Sin servidor de aplicación y sin base de datos. Cada palabra es un archivo JSON estático servido desde el borde.',
    steps: {
      source: { title: 'Wiktionary', text: 'Voluntarios escriben y revisan las entradas.' },
      extract: { title: 'Wiktextract y kaikki.org', text: 'El volcado en inglés se convierte en datos estructurados.' },
      build: { title: 'Compilación mensual', text: 'Cada palabra se regenera cada mes a partir del último volcado.' },
      serve: { title: 'JSON estático en R2', text: 'Los archivos están detrás de una CDN y se guardan en caché 24 horas.' },
    },
  },
  docsCta: {
    title: 'Todo lo demás está en la documentación',
    text: 'Endpoints, ejemplos de respuesta completos, reglas de palabras, errores, límite de peticiones y licencias en una sola página.',
    link: 'Abrir la documentación',
  },
  faq: {
    title: 'Preguntas frecuentes',
    items: {
      free: {
        question: '¿La Open Dictionary API es realmente gratis?',
        answer:
          'Sí. Todas las rutas son gratis, sin clave de API, sin registro y sin plan de pago. El único límite es de uso justo: hasta 100 peticiones cada 10 segundos por dirección IP.',
      },
      lookup: {
        question: '¿Cómo obtengo la definición de una palabra con la API?',
        answer:
          'Haz una petición GET a https://api.opendictionary.dev/api/v2/entries/en/ seguida de la palabra, por ejemplo /api/v2/entries/en/hello. La respuesta es JSON con las definiciones, ejemplos, fonética, sinónimos y antónimos de cada significado.',
      },
      alternative: {
        question: '¿Puedo usarla en lugar de la Free Dictionary API de dictionaryapi.dev?',
        answer:
          'Sí. La ruta v2 devuelve los mismos campos en el mismo orden que dictionaryapi.dev, así que solo cambias el host. La única diferencia es el 404 de palabras desconocidas, cuyo cuerpo no es JSON.',
      },
      audio: {
        question: '¿La API devuelve pronunciación y audio?',
        answer:
          'Sí. La ruta v3 devuelve pronunciaciones IPA agrupadas por acento y unos 115 mil audios de Wikimedia Commons, cada uno con enlaces MP3 y OGG, licencia y autor. La ruta v2 devuelve los mismos audios en el formato de dictionaryapi.dev.',
      },
      limit: {
        question: '¿Cuál es el límite de peticiones?',
        answer:
          'Hasta 100 peticiones cada 10 segundos por dirección IP. Por encima de eso la API responde HTTP 429 durante unos segundos. Las respuestas se guardan en caché 24 horas, así que guardar en caché de tu lado te mantiene muy por debajo del límite.',
      },
      source: {
        question: '¿De dónde vienen los datos del diccionario?',
        answer:
          'De Wiktionary, extraídos por Wiktextract y publicados por kaikki.org. Los datos se regeneran cada mes a partir del último volcado y se comparten bajo CC BY-SA 4.0.',
      },
      languages: {
        question: '¿Incluye otros idiomas además del inglés?',
        answer:
          'El diccionario cubre solo palabras en inglés. La ruta de traducciones da cada palabra inglesa en cientos de otros idiomas.',
      },
      browser: {
        question: '¿Puedo llamar a la API directamente desde el navegador?',
        answer:
          'Sí. Todas las respuestas permiten cualquier origen por CORS, así que un fetch simple funciona desde cualquier página sin proxy.',
      },
      relations: {
        question: '¿Devuelve sinónimos, antónimos y ejemplos?',
        answer:
          'Sí. La ruta v2 devuelve sinónimos, antónimos y un ejemplo por definición. La ruta v3 añade hiperónimos, hipónimos, términos derivados y relacionados, citas y etiquetas de uso en cada acepción.',
      },
      commercial: {
        question: '¿Puedo usar la API en una app comercial?',
        answer:
          'Sí. La API es gratis para cualquier proyecto, comercial o no. Los datos del diccionario están bajo CC BY-SA 4.0: da crédito a Wiktionary y comparte bajo la misma licencia los datos del diccionario que adaptes. Cada audio tiene su propia licencia, que viene junto a él.',
      },
      dataset: {
        question: '¿Puedo descargar el diccionario completo?',
        answer:
          'Sí. Descarga el volcado en inglés de kaikki.org o genera los mismos archivos JSON con el repositorio de código abierto en GitHub. Hazlo así en lugar de recorrer la API.',
      },
      mcp: {
        question: '¿Pueden usar el diccionario asistentes de IA como Claude, Cursor o VS Code?',
        answer:
          'Sí. Instala el servidor MCP gratuito con npx open-dictionary-mcp. Da a los asistentes tres herramientas para definir, pronunciar y traducir palabras en inglés, y recorta las entradas largas para que quepan en el contexto del modelo.',
      },
    },
  },
  docs: {
    title: 'Referencia de la API',
    lead: 'Tres rutas de solo lectura bajo un mismo host. Las respuestas son JSON en UTF-8.',
    toc: 'En esta página',
    updated: 'Última actualización',
    baseUrl: 'URL base',
    machine: 'También disponible como <a href="/openapi.json">especificación OpenAPI 3.1</a> y como <a href="/llms-full.txt">texto plano para asistentes de IA</a>, en inglés.',
    example: 'Ejemplo',
    endpoints: {
      title: 'Endpoints',
      v2: 'Reemplazo directo de <code>api.dictionaryapi.dev</code>. Mismos campos, mismo orden.',
      v3: 'Entrada completa: cada etimología, pronunciaciones por acento, audio con licencia y autor, formas flexionadas, acepciones con etiquetas, ejemplos y todo tipo de relaciones.',
      translations: 'Traducciones de la palabra a otros idiomas, con categoría gramatical y sentido. Solo para <code>hello</code> hay 884.',
      trimmed: 'Respuestas reales para <code>hello</code>, recortadas.',
      shape: 'Los arrays siempre están presentes. Los campos opcionales se omiten cuando Wiktionary no tiene valor.',
    },
    words: {
      title: 'Reglas de palabras',
      case: 'No se distingue entre mayúsculas y minúsculas: <code>Hello</code>, <code>HELLO</code> y <code>hello</code> devuelven la misma entrada.',
      apostrophe: 'Usa un apóstrofo recto, como en <code>don\'t</code>. Los apóstrofos tipográficos no se encuentran.',
      spaces: 'Las expresiones de varias palabras usan un espacio normal codificado en la URL: <code>ice%20cream</code>.',
    },
    errors: {
      title: 'Errores',
      text: 'Una palabra desconocida devuelve HTTP 404. El cuerpo de un 404 es una página HTML, no JSON, y puede cambiar. Revisa siempre el código de estado antes de leer el cuerpo.',
      compat: 'A diferencia de dictionaryapi.dev, v2 no devuelve un cuerpo JSON <code>No Definitions Found</code>.',
    },
    fairUse: {
      title: 'Uso justo y límite de peticiones',
      limit: 'Cada dirección IP puede hacer hasta 100 peticiones cada 10 segundos. No hay clave ni plan de pago.',
      cache: 'Guarda las respuestas en caché de tu lado cuando puedas y envía un <code>User-Agent</code> descriptivo si haces muchas peticiones.',
      dump: '¿Necesitas todo el conjunto de datos? Descarga el <a href="https://kaikki.org/dictionary/English/">volcado de kaikki.org</a> o genéralo con el <a href="https://github.com/Samuel-MM/open-dictionary-api">repositorio</a> en lugar de recorrer la API.',
    },
    cors: {
      title: 'CORS y caché',
      text: 'Las respuestas son <code>application/json; charset=utf-8</code>, aceptan cualquier origen (<code>Access-Control-Allow-Origin: *</code>) y se guardan en caché 24 horas, así que puedes llamar a la API directamente desde el navegador.',
    },
    mcp: {
      title: 'Servidor MCP para asistentes de IA',
      text: 'El paquete <a href="https://www.npmjs.com/package/open-dictionary-mcp">open-dictionary-mcp</a> permite que Claude, Cursor, VS Code y otros clientes MCP usen el diccionario con tres herramientas: <code>define_word</code>, <code>get_pronunciation</code> y <code>translate_word</code>. Se ejecuta en tu equipo con Node.js 20 o superior, no necesita clave y recorta las entradas largas para que quepan en el contexto del modelo.',
      claudeCode: 'Claude Code',
      config: 'Otros clientes, en su archivo de configuración MCP',
    },
    license: {
      title: 'Licencia y créditos',
      data: 'El contenido del diccionario viene de Wiktionary, extraído por Wiktextract y publicado por kaikki.org, bajo CC BY-SA 4.0. Cada respuesta incluye la licencia y las URL de origen en Wiktionary.',
      audio: 'Los audios vienen de Wikimedia Commons. Cada archivo tiene su propia licencia y autor, que se devuelven junto a él.',
      code: 'El código de la API y de este sitio tiene licencia MIT.',
    },
  },
  footer: {
    data: 'Datos del diccionario de Wiktionary vía Wiktextract y kaikki.org, bajo CC BY-SA 4.0. Audio de Wikimedia Commons, cada archivo con su propia licencia.',
    code: 'Código bajo licencia MIT.',
  },
  notFound: {
    title: 'Página no encontrada',
    text: 'Esta página no existe. Si buscabas una palabra, usa el área de pruebas de la página de inicio.',
    home: 'Ir al inicio',
    docs: 'Abrir la documentación',
  },
};
