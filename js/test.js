/* =========================================================
   NexoDatos — Test "¿Qué necesita tu empresa?" (paginas/test.html)

   Autodiagnóstico basado en las preguntas de nuestro estudio de
   mercado (Google Forms). Según las respuestas, suma puntos a cada
   servicio y recomienda el que más encaja, junto con un "nivel de
   madurez digital" de 0 a 100.

   Todo funciona en el navegador: las respuestas no se envían a
   ningún sitio. Los textos están en español e inglés (TEXTOS.es /
   TEXTOS.en); se usa el idioma de la página (<html lang="...">).
   ========================================================= */
(function () {
  'use strict';

  var raiz = document.getElementById('test');
  if (!raiz) return;

  var IDIOMA = document.documentElement.lang === 'en' ? 'en' : 'es';
  var FORMULARIO_ESTUDIO = 'https://docs.google.com/forms/d/e/1FAIpQLSdD-_3TLeVUnEoJlsxHFyXzjIXqbmAvNm9lfa4X5W7Qh-s0bg/viewform';

  /* ---------- Servicios que puede recomendar ----------
     "opcion" debe coincidir con el texto del desplegable del formulario de contacto */
  var SERVICIOS = {
    auditoria: {
      es: { nombre: 'Auditoría y diagnóstico de datos', opcion: 'Auditoría y diagnóstico', precio: 'Gratis si después contratas la migración',
            texto: 'Analizamos cómo gestionáis hoy la información, detectamos cuellos de botella y riesgos, y os damos una hoja de ruta clara.' },
      en: { nombre: 'Data audit and diagnosis', opcion: 'Data audit and diagnosis', precio: 'Free if you then hire the migration',
            texto: 'We analyse how you manage your information today, spot bottlenecks and risks, and give you a clear roadmap.' }
    },
    migracion: {
      es: { nombre: 'Migración integral de datos', opcion: 'Migración integral', precio: '2.500 € – 3.000 € (proyecto cerrado)',
            texto: 'Pasamos vuestra información de papel, Excel o programas antiguos a una base de datos moderna, sin perder datos.' },
      en: { nombre: 'Full data migration', opcion: 'Full data migration', precio: '€2,500 – €3,000 (fixed-price project)',
            texto: 'We move your information from paper, Excel or old software to a modern database, without losing any data.' }
    },
    desarrollo: {
      es: { nombre: 'Base de datos a medida', opcion: 'Base de datos a medida', precio: 'Desde 3.500 €',
            texto: 'Diseñamos desde cero una base de datos adaptada a vuestro negocio, preparada para automatizar tareas e informes.' },
      en: { nombre: 'Custom database', opcion: 'Custom database', precio: 'From €3,500',
            texto: 'We design a database from scratch, tailored to your business and ready to automate tasks and reports.' }
    },
    mantenimiento: {
      es: { nombre: 'Mantenimiento y optimización', opcion: 'Mantenimiento y optimización', precio: '150 € – 400 € al mes',
            texto: 'Aceleramos vuestro sistema actual, corregimos errores y nos encargamos de las copias de seguridad y el soporte.' },
      en: { nombre: 'Maintenance and optimisation', opcion: 'Maintenance and optimisation', precio: '€150 – €400 per month',
            texto: 'We speed up your current system, fix errors and take care of backups and support.' }
    }
  };

  /* ---------- Preguntas (basadas en nuestro Google Form) ----------
     puntos: lo que suma cada respuesta a cada servicio
     madurez: lo que suma al nivel de madurez digital (0-100)
     motivo: frase que se muestra en el resultado si se elige esa respuesta */
  var PREGUNTAS = [
    {
      id: 'gestion',
      es: '¿Cómo gestionáis hoy la información y los datos principales de vuestra empresa?',
      en: 'How do you currently manage your company’s main information and data?',
      opciones: [
        { es: 'Principalmente en papel o archivos físicos', en: 'Mainly on paper or physical files',
          puntos: { migracion: 3, auditoria: 1 }, madurez: 5,
          motivo: { es: 'Trabajáis sobre todo en papel: digitalizarlo es el primer paso.', en: 'You work mainly on paper: digitising it is the first step.' } },
        { es: 'Con hojas de Excel o Google Sheets compartidas', en: 'With shared Excel or Google Sheets files',
          puntos: { migracion: 3 }, madurez: 35,
          motivo: { es: 'Vuestros datos están en hojas de cálculo, que se quedan cortas cuando la empresa crece.', en: 'Your data lives in spreadsheets, which fall short as the company grows.' } },
        { es: 'Con bases de datos locales o servidores propios', en: 'With local databases or our own servers',
          puntos: { mantenimiento: 2, auditoria: 1 }, madurez: 65,
          motivo: { es: 'Ya tenéis base de datos: ahora toca sacarle el máximo partido.', en: 'You already have a database: now it’s time to get the most out of it.' } },
        { es: 'Una mezcla de varias cosas', en: 'A mix of several things',
          puntos: { auditoria: 2, migracion: 2 }, madurez: 25,
          motivo: { es: 'Tenéis la información repartida en varios sitios: conviene unificarla.', en: 'Your information is spread across several places: it should be unified.' } }
      ]
    },
    {
      id: 'problema',
      es: '¿Cuál es el principal problema técnico que tenéis en el día a día?',
      en: 'What is the main technical problem you face day to day?',
      opciones: [
        { es: 'Lentitud en consultas, carga de datos o informes', en: 'Slow queries, data loading or reports',
          puntos: { mantenimiento: 3 }, madurez: 5,
          motivo: { es: 'La lentitud se soluciona optimizando consultas e índices.', en: 'Slowness is solved by optimising queries and indexes.' } },
        { es: 'Datos duplicados, inconsistentes o dispersos', en: 'Duplicated, inconsistent or scattered data',
          puntos: { migracion: 2, auditoria: 1 }, madurez: 0,
          motivo: { es: 'Los datos duplicados desaparecen al ordenarlos en una base de datos bien diseñada.', en: 'Duplicated data disappears once it is organised in a well-designed database.' } },
        { es: 'Falta de automatización', en: 'Lack of automation',
          puntos: { desarrollo: 3 }, madurez: 10,
          motivo: { es: 'Para automatizar tareas e informes hace falta una base de datos pensada para ello.', en: 'Automating tasks and reports needs a database designed for it.' } },
        { es: 'Ninguno, todo funciona correctamente', en: 'None, everything works fine',
          puntos: { mantenimiento: 1, auditoria: 1 }, madurez: 20,
          motivo: { es: 'Todo funciona: el reto es mantenerlo así y prevenir problemas.', en: 'Everything works: the challenge is keeping it that way and preventing problems.' } }
      ]
    },
    {
      id: 'inversion',
      es: 'Si contratarais un servicio externo en los próximos 12 meses, ¿en qué invertiríais primero?',
      en: 'If you hired an external service in the next 12 months, what would you invest in first?',
      opciones: [
        { es: 'Digitalización: pasar de papel o Excel a una base de datos profesional', en: 'Digitisation: moving from paper or Excel to a professional database',
          puntos: { migracion: 3 }, madurez: 0 },
        { es: 'Migración: llevar la base de datos actual a la nube o a un sistema más moderno', en: 'Migration: moving the current database to the cloud or a more modern system',
          puntos: { migracion: 2, desarrollo: 1 }, madurez: 5 },
        { es: 'Optimización: acelerar el rendimiento y corregir errores del sistema actual', en: 'Optimisation: speeding up and fixing the current system',
          puntos: { mantenimiento: 3 }, madurez: 5 },
        { es: 'Mantenimiento continuo: delegar copias de seguridad y soporte técnico', en: 'Ongoing maintenance: outsourcing backups and technical support',
          puntos: { mantenimiento: 3 }, madurez: 5 }
      ]
    },
    {
      id: 'herramientas',
      multiple: true,
      es: '¿Con qué herramientas está familiarizada vuestra empresa?',
      en: 'Which tools is your company familiar with?',
      ayuda: { es: 'Puedes marcar varias.', en: 'You can choose more than one.' },
      opciones: [
        { es: 'MySQL', en: 'MySQL', puntos: {}, madurez: 6 },
        { es: 'MongoDB', en: 'MongoDB', puntos: {}, madurez: 6 },
        { es: 'MariaDB', en: 'MariaDB', puntos: {}, madurez: 6 },
        { es: 'SQLite', en: 'SQLite', puntos: {}, madurez: 6 },
        { es: 'Ninguna', en: 'None', puntos: { auditoria: 1 }, madurez: 0, exclusiva: true }
      ]
    },
    {
      id: 'modalidad',
      es: '¿Qué forma de contratación se ajusta mejor a vuestras necesidades o presupuesto?',
      en: 'Which type of contract best fits your needs or budget?',
      opciones: [
        { es: 'Proyecto cerrado con alcance y precio fijo', en: 'Fixed-scope, fixed-price project',
          puntos: { migracion: 1, desarrollo: 1 }, madurez: 0 },
        { es: 'Auditoría inicial con informe de recomendaciones y hoja de ruta', en: 'Initial audit with a recommendations report and roadmap',
          puntos: { auditoria: 3 }, madurez: 0 },
        { es: 'Suscripción mensual (mantenimiento + horas de optimización)', en: 'Monthly subscription (maintenance + optimisation hours)',
          puntos: { mantenimiento: 2 }, madurez: 0 }
      ]
    },
    {
      id: 'freno',
      es: '¿Qué es lo que más os frena para empezar un proyecto así hoy?',
      en: 'What is holding you back the most from starting a project like this today?',
      opciones: [
        { es: 'El precio o la falta de presupuesto', en: 'The price or lack of budget', puntos: { auditoria: 1 }, madurez: 0, clave: 'precio' },
        { es: 'La falta de tiempo', en: 'Lack of time', puntos: {}, madurez: 0, clave: 'tiempo' },
        { es: 'No sabemos por dónde empezar', en: 'We don’t know where to start', puntos: { auditoria: 2 }, madurez: 0, clave: 'inicio' },
        { es: 'Nada, queremos empezar ya', en: 'Nothing, we want to start now', puntos: {}, madurez: 0, clave: 'ya' }
      ]
    }
  ];

  var RESPUESTA_FRENO = {
    precio: { es: 'Como el presupuesto os preocupa, empezad por la auditoría: es gratis si después contratáis la migración, y nuestros precios están por debajo de los de la competencia en Málaga.',
              en: 'Since budget is a concern, start with the audit: it is free if you then hire the migration, and our prices are below the competition in Málaga.' },
    tiempo: { es: 'No necesitáis dedicarle tiempo: nosotros nos encargamos de todo el proceso y trabajamos sin parar vuestra actividad.',
              en: 'You don’t need to spend time on it: we handle the whole process and work without stopping your business.' },
    inicio: { es: 'Es lo más habitual. La auditoría inicial existe justo para eso: os decimos por dónde empezar y en qué orden.',
              en: 'That is very common. The initial audit exists precisely for that: we tell you where to start and in what order.' },
    ya:     { es: '¡Genial! Pedid vuestro presupuesto cerrado y os respondemos en menos de 24 horas.',
              en: 'Great! Ask for your fixed-price quote and we will reply within 24 hours.' }
  };

  var T = {
    es: {
      empezar: 'Empezar el test', siguiente: 'Siguiente', anterior: 'Anterior', verResultado: 'Ver mi resultado',
      pregunta: 'Pregunta', de: 'de', elige: 'Elige una respuesta para continuar.',
      recomendado: 'Te recomendamos', tambien: 'También te puede interesar', porque: 'Por qué',
      madurez: 'Nivel de madurez digital', niveles: ['Inicial', 'En camino', 'Avanzado'],
      pedir: 'Pedir este servicio', repetir: 'Repetir el test', precio: 'Precio',
      estudioTitulo: '¿Nos ayudas con nuestro estudio?',
      estudioTexto: 'Estas preguntas vienen de nuestro estudio de mercado. Si tienes una empresa, puedes responderlo en Google Forms (2 minutos).',
      estudioBoton: 'Responder el estudio',
      aviso: 'Este test es orientativo y tus respuestas no se envían a ningún sitio.',
      contacto: '../index.html'
    },
    en: {
      empezar: 'Start the test', siguiente: 'Next', anterior: 'Back', verResultado: 'See my result',
      pregunta: 'Question', de: 'of', elige: 'Choose an answer to continue.',
      recomendado: 'We recommend', tambien: 'You may also be interested in', porque: 'Why',
      madurez: 'Digital maturity level', niveles: ['Starting out', 'On the way', 'Advanced'],
      pedir: 'Request this service', repetir: 'Take the test again', precio: 'Price',
      estudioTitulo: 'Will you help us with our study?',
      estudioTexto: 'These questions come from our market study. If you run a business, you can answer it on Google Forms (2 minutes, in Spanish).',
      estudioBoton: 'Answer the study',
      aviso: 'This test is for guidance only and your answers are not sent anywhere.',
      contacto: '../index.html'
    }
  }[IDIOMA];

  /* ---------- Estado ---------- */
  var actual = -1;                       // -1 = portada del test
  var respuestas = {};                   // id de pregunta -> índice o lista de índices

  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function pintarPregunta() {
    var p = PREGUNTAS[actual];
    var elegidas = [].concat(respuestas[p.id] !== undefined ? respuestas[p.id] : []);
    var tipo = p.multiple ? 'checkbox' : 'radio';
    var opciones = p.opciones.map(function (o, i) {
      return '<label class="test__opcion">' +
        '<input type="' + tipo + '" name="op-' + p.id + '" value="' + i + '"' + (elegidas.indexOf(i) !== -1 ? ' checked' : '') + '>' +
        '<span class="test__opcion-tarjeta"><span class="test__marca" aria-hidden="true"></span>' + esc(o[IDIOMA]) + '</span>' +
      '</label>';
    }).join('');
    var progreso = Math.round((actual) / PREGUNTAS.length * 100);

    raiz.innerHTML =
      '<div class="test__progreso" role="progressbar" aria-valuemin="0" aria-valuemax="' + PREGUNTAS.length + '" aria-valuenow="' + (actual + 1) + '">' +
        '<span style="width:' + progreso + '%"></span>' +
      '</div>' +
      '<fieldset class="test__pregunta">' +
        '<legend><span class="test__contador">' + T.pregunta + ' ' + (actual + 1) + ' ' + T.de + ' ' + PREGUNTAS.length + '</span>' + esc(p[IDIOMA]) + '</legend>' +
        (p.ayuda ? '<p class="test__ayuda">' + esc(p.ayuda[IDIOMA]) + '</p>' : '') +
        '<div class="test__opciones">' + opciones + '</div>' +
      '</fieldset>' +
      '<p class="test__error" role="alert" hidden>' + T.elige + '</p>' +
      '<div class="test__navegacion">' +
        (actual > 0 ? '<button type="button" class="test__boton test__boton--secundario" data-accion="anterior">← ' + T.anterior + '</button>' : '<span></span>') +
        '<button type="button" class="boton" data-accion="siguiente">' + (actual === PREGUNTAS.length - 1 ? T.verResultado : T.siguiente + ' →') + '</button>' +
      '</div>';

    // "Ninguna" es excluyente con el resto de herramientas
    if (p.multiple) {
      raiz.querySelectorAll('input').forEach(function (inp) {
        inp.addEventListener('change', function () {
          var o = p.opciones[+inp.value];
          if (!inp.checked) return;
          raiz.querySelectorAll('input').forEach(function (otro) {
            if (otro === inp) return;
            if (o.exclusiva || p.opciones[+otro.value].exclusiva) otro.checked = false;
          });
        });
      });
    }
    raiz.querySelector('legend').setAttribute('tabindex', '-1');
    raiz.querySelector('legend').focus({ preventScroll: true });
  }

  function guardarRespuesta() {
    var p = PREGUNTAS[actual];
    var marcadas = [].map.call(raiz.querySelectorAll('input:checked'), function (i) { return +i.value; });
    if (!marcadas.length) return false;
    respuestas[p.id] = p.multiple ? marcadas : marcadas[0];
    return true;
  }

  function calcular() {
    var puntos = { auditoria: 0, migracion: 0, desarrollo: 0, mantenimiento: 0 };
    var madurez = 0, motivos = [], freno = null;
    PREGUNTAS.forEach(function (p) {
      [].concat(respuestas[p.id]).forEach(function (i) {
        var o = p.opciones[i];
        Object.keys(o.puntos).forEach(function (s) { puntos[s] += o.puntos[s]; });
        madurez += o.madurez;
        if (o.motivo) motivos.push(o.motivo[IDIOMA]);
        if (o.clave) freno = o.clave;
      });
    });
    var orden = Object.keys(puntos).sort(function (a, b) { return puntos[b] - puntos[a]; });
    return { principal: orden[0], secundario: orden[1], madurez: Math.min(100, madurez), motivos: motivos, freno: freno };
  }

  function pintarResultado() {
    var r = calcular();
    var s1 = SERVICIOS[r.principal][IDIOMA], s2 = SERVICIOS[r.secundario][IDIOMA];
    var nivel = r.madurez < 35 ? 0 : r.madurez < 70 ? 1 : 2;
    var enlace = function (s) { return T.contacto + '?servicio=' + encodeURIComponent(s.opcion) + '#contacto'; };

    raiz.innerHTML =
      '<div class="test__resultado">' +
        '<p class="etiqueta">' + T.recomendado + '</p>' +
        '<h2 tabindex="-1">' + esc(s1.nombre) + '</h2>' +
        '<p class="test__resultado-texto">' + esc(s1.texto) + '</p>' +
        '<p class="test__precio"><strong>' + T.precio + ':</strong> ' + esc(s1.precio) + '</p>' +

        '<div class="test__madurez">' +
          '<div class="test__madurez-cabecera"><span>' + T.madurez + '</span><strong>' + r.madurez + '/100 · ' + T.niveles[nivel] + '</strong></div>' +
          '<div class="test__barra" aria-hidden="true"><span style="width:' + r.madurez + '%"></span></div>' +
        '</div>' +

        (r.motivos.length ? '<h3>' + T.porque + '</h3><ul class="test__motivos">' + r.motivos.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : '') +
        (r.freno ? '<p class="test__freno">' + esc(RESPUESTA_FRENO[r.freno][IDIOMA]) + '</p>' : '') +

        '<div class="test__acciones">' +
          '<a class="boton" href="' + enlace(s1) + '">' + T.pedir + '</a>' +
          '<button type="button" class="test__boton test__boton--secundario" data-accion="repetir">↺ ' + T.repetir + '</button>' +
        '</div>' +

        '<div class="test__secundario">' +
          '<span>' + T.tambien + ':</span> <a href="' + enlace(s2) + '">' + esc(s2.nombre) + '</a> · ' + esc(s2.precio) +
        '</div>' +

        '<div class="test__estudio">' +
          '<div><strong>' + T.estudioTitulo + '</strong><p>' + T.estudioTexto + '</p></div>' +
          '<a class="test__boton test__boton--secundario" href="' + FORMULARIO_ESTUDIO + '" target="_blank" rel="noopener">' + T.estudioBoton + ' ↗</a>' +
        '</div>' +
        '<p class="test__aviso">' + T.aviso + '</p>' +
      '</div>';
    raiz.querySelector('h2').focus({ preventScroll: true });
    raiz.scrollIntoView({ block: 'start' });
  }

  raiz.addEventListener('click', function (e) {
    var b = e.target.closest('[data-accion]');
    if (!b) return;
    var a = b.dataset.accion;
    if (a === 'empezar') { actual = 0; pintarPregunta(); }
    if (a === 'anterior') { guardarRespuesta(); actual--; pintarPregunta(); }
    if (a === 'siguiente') {
      if (!guardarRespuesta()) { raiz.querySelector('.test__error').hidden = false; return; }
      actual++;
      if (actual < PREGUNTAS.length) pintarPregunta(); else pintarResultado();
    }
    if (a === 'repetir') { respuestas = {}; actual = 0; pintarPregunta(); }
  });

  // Al elegir una respuesta se oculta el aviso de "elige una respuesta"
  raiz.addEventListener('change', function () {
    var err = raiz.querySelector('.test__error');
    if (err) err.hidden = true;
  });

  // Portada del test
  raiz.querySelector('[data-accion="empezar"]').textContent = T.empezar;
})();
