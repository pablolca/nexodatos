/* =========================================================
   NexoDatos — Asistente virtual ("Biz")

   Usa la API gratuita de Pollinations.ai (https://pollinations.ai).

   CÓMO ACTIVAR LA IA:
     1. Entra en https://enter.pollinations.ai y crea una cuenta gratis.
     2. En "Keys" crea una clave publicable (empieza por "pk_"),
        que es la pensada para usarse en páginas web.
     3. Pégala en API_KEY, aquí abajo.

   Mientras API_KEY esté vacía, o si la API falla, el asistente
   contesta con un banco de respuestas locales, así que la web
   nunca se queda sin ayuda.

   Para cambiar la información que conoce el asistente, edita
   INFO_EMPRESA. Para cambiar de proveedor, edita preguntarIA().
   ========================================================= */
(function () {
  'use strict';

  var API_KEY = '';   // ← pega aquí tu clave publicable pk_...
  var API_URL = 'https://gen.pollinations.ai/v1/chat/completions';
  // Ruta hasta la carpeta "paginas" según desde dónde se cargue el chat
  var RUTA_PAGINAS = /\/paginas\//.test(location.pathname) ? '' : 'paginas/';

  var TIEMPO_MAXIMO = 20000;   // ms antes de usar las respuestas locales
  var MAX_HISTORIAL = 10;      // mensajes que se envían como contexto

  var INFO_EMPRESA = [
    'Eres "Biz", el asistente virtual de NexoDatos, una empresa de Málaga capital que ayuda a PYMES a',
    'crear, migrar y mantener sus bases de datos. Eslogan: "Hacemos florecer tus datos".',
    'Fundadores: Pablo León Cabezas y Andrés Rosado Peinado, desarrolladores de aplicaciones multiplataforma.',
    '',
    'SERVICIOS Y PRECIOS:',
    '1. Auditoría y diagnóstico de datos: gratis o con descuento si después se contrata la migración.',
    '2. Migración integral de datos (de Excel, libretas o sistemas antiguos a bases de datos relacionales o NoSQL): proyecto cerrado entre 2.500 € y 3.000 € según volumen.',
    '3. Desarrollo de bases de datos a medida, en la nube o en servidores locales: desde 3.500 € según complejidad.',
    '4. Mantenimiento y optimización continua (soporte, copias de seguridad, monitorización): de 150 € a 400 € al mes.',
    'Tecnologías: MySQL, PostgreSQL, SQL Server, Oracle, MongoDB, Firebase, SQLite, MariaDB y servicios cloud.',
    'Forma de trabajar: 1) analizamos, 2) diseñamos, 3) migramos, 4) mantenemos.',
    '',
    'CONTACTO: formulario de la sección Contacto de la página principal, email info@nexodatos.es,',
    'teléfono todavía sin asignar. Horario: lunes a viernes de 9:00 a 18:00.',
    'UBICACIÓN: oficina en la calle Comedias (entreplanta), centro histórico de Málaga, CP 29008.',
    'Es una calle peatonal: se recomienda venir en transporte público. Oficina de 51 m², diáfana y reformada,',
    'con aire acondicionado, dos aseos y mesa de reuniones para 3-4 personas.',
    'EMPLEO: en la página "Trabaja con nosotros" (enlace "Empleo" del menú) se puede enviar el currículum y elegir departamento:',
    'Desarrollo de bases de datos (abierto), Migración de datos (abierto), Prácticas FP/universidad (abierto),',
    'Soporte y mantenimiento, Comercial y atención al cliente, Marketing y comunicación (estos tres en bolsa de empleo).',
    'LEGAL: la "Política de privacidad" y el "Aviso legal" están enlazados en el pie de todas las páginas.',
    'Los CV se guardan 12 meses. Derechos de protección de datos: privacidad@nexodatos.es.',
    '',
    'NORMAS: responde siempre en español (o en el idioma del usuario), de forma breve (máximo 4-5 frases),',
    'cercana y profesional. No uses tablas. No inventes datos que no estén aquí: si no lo sabes,',
    'recomienda el formulario de contacto. Puedes responder dudas generales sobre bases de datos y',
    'digitalización. Nunca pidas datos personales ni contraseñas.'
  ].join('\n');

  /* ---------- Respuestas locales (por si falla la API) ---------- */
  var RESPUESTAS_LOCALES = [
    { claves: ['aviso legal', 'condiciones de uso', 'terminos', 'cif', 'nif'],
      texto: 'Los datos de la empresa y las condiciones de uso de la web están en el Aviso legal, enlazado en el pie de la página.' },
    { claves: ['tarda', 'plazo', 'cuanto tiempo', 'dura', 'semanas'],
      texto: 'Depende del volumen de datos, pero una migración típica de una PYME suele estar lista en 2 a 4 semanas. Tras la auditoría inicial te damos un plazo cerrado.' },
    { claves: ['nosql', 'relacional', 'sql', 'mongodb', 'mysql', 'postgres'],
      texto: 'Las bases de datos SQL (MySQL, PostgreSQL…) guardan la información en tablas relacionadas y son ideales para datos bien estructurados como clientes, facturas o stock. Las NoSQL (MongoDB, Firebase…) son más flexibles y van mejor con datos cambiantes o muy grandes. En la auditoría te recomendamos la que mejor encaje con tu negocio.' },
    { claves: ['auditori', 'diagnostic', 'analisis'],
      texto: 'En la auditoría analizamos cómo gestionas hoy tu información, detectamos cuellos de botella y riesgos de pérdida de datos y te proponemos mejoras. Es gratis si después contratas la migración.' },
    { claves: ['mantenimiento', 'copia', 'backup', 'seguridad', 'soporte'],
      texto: 'Con el mantenimiento nos encargamos del soporte técnico, las copias de seguridad, la monitorización y la optimización de consultas para que tu sistema vaya siempre rápido. Cuesta entre 150 € y 400 € al mes.' },
    { claves: ['nube', 'cloud', 'servidor'],
      texto: 'Podemos montar tu base de datos en la nube o en un servidor local de tu empresa. Te ayudamos a elegir según tu presupuesto, seguridad y necesidad de acceso desde varios sitios.' },
    { claves: ['precio', 'cuesta', 'cuanto', 'tarifa', 'presupuesto', 'coste', 'vale'],
      texto: 'Nuestros precios: la auditoría inicial es gratis si contratas la migración, la migración integral cuesta entre 2.500 € y 3.000 €, una base de datos a medida desde 3.500 € y el mantenimiento entre 150 € y 400 € al mes. Si quieres un presupuesto cerrado, escríbenos desde el formulario de contacto.' },
    { claves: ['servicio', 'haceis', 'ofreceis', 'ofrecen', 'que hac'],
      texto: 'Ofrecemos cuatro servicios para PYMES: auditoría y diagnóstico de datos, migración integral de datos, desarrollo de bases de datos a medida y mantenimiento y optimización continua.' },
    { claves: ['migra', 'excel', 'libreta', 'papel'],
      texto: 'Pasamos tu información de Excel, libretas o programas antiguos a una base de datos moderna y segura, sin perder datos y con copias de seguridad durante todo el proceso. Es un proyecto cerrado de 2.500 € a 3.000 €.' },
    { claves: ['trabaj', 'empleo', 'curriculum', 'cv', 'vacante', 'practica'],
      texto: 'Puedes enviarnos tu currículum desde la página "Trabaja con nosotros" (enlace "Empleo" del menú). Ahora mismo tenemos abiertos Desarrollo de bases de datos, Migración de datos y Prácticas de FP o universidad.' },
    { claves: ['donde', 'ubica', 'direccion', 'oficina', 'local', 'malaga'],
      texto: 'Estamos en la calle Comedias (entreplanta), en pleno centro histórico de Málaga (29008). Es una calle peatonal, así que te recomendamos venir en transporte público. Tienes el mapa en la sección "Ubicación" de la página principal.' },
    { claves: ['contact', 'email', 'correo', 'telefono', 'llamar', 'horario'],
      texto: 'Puedes escribirnos a info@nexodatos.es o usar el formulario de contacto de la página principal. Atendemos de lunes a viernes de 9:00 a 18:00.' },
    { claves: ['quien', 'fundador', 'equipo', 'pablo', 'andres'],
      texto: 'NexoDatos la han fundado Pablo León Cabezas y Andrés Rosado Peinado, dos desarrolladores de aplicaciones multiplataforma de Málaga.' },
    { claves: ['privacidad', 'datos personales', 'rgpd', 'proteccion'],
      texto: 'Tienes toda la información en nuestra política de privacidad, enlazada en el pie de la página. Puedes ejercer tus derechos escribiendo a privacidad@nexodatos.es.' },    { claves: ['hola', 'buenas', 'buenos dias', 'buenas tardes'],
      texto: '¡Hola! Soy Biz, el asistente de NexoDatos. Puedo contarte nuestros servicios y precios, cómo trabajamos o cómo enviarnos tu currículum. ¿Qué necesitas?' },
    { claves: ['gracias'],
      texto: '¡De nada! Si necesitas algo más, aquí estoy.' }
  ];

  var SUGERENCIAS = [
    '¿Qué servicios ofrecéis?',
    '¿Cuánto cuesta una migración?',
    'Quiero trabajar con vosotros',
    '¿Dónde estáis?'
  ];

  function sinTildes(texto) {
    return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  function respuestaLocal(pregunta) {
    var p = sinTildes(pregunta);
    for (var i = 0; i < RESPUESTAS_LOCALES.length; i++) {
      var r = RESPUESTAS_LOCALES[i];
      for (var j = 0; j < r.claves.length; j++) {
        if (p.indexOf(r.claves[j]) !== -1) return r.texto;
      }
    }
    return 'No tengo una respuesta para eso. Puedo contarte nuestros servicios, precios, plazos, tecnologías o cómo trabajar con nosotros. Para cualquier otra consulta, escríbenos desde el formulario de contacto o a info@nexodatos.es.';
  }

  /* ---------- Llamada a la API ---------- */
  function preguntarIA(historial) {
    if (!API_KEY) return Promise.reject(new Error('Sin clave de API'));

    var control = new AbortController();
    var temporizador = setTimeout(function () { control.abort(); }, TIEMPO_MAXIMO);

    return fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + API_KEY
      },
      signal: control.signal,
      body: JSON.stringify({
        model: 'openai',
        messages: [{ role: 'system', content: INFO_EMPRESA }].concat(historial.slice(-MAX_HISTORIAL))
      })
    })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (datos) {
        var texto = datos && datos.choices && datos.choices[0] && datos.choices[0].message &&
                    datos.choices[0].message.content;
        if (!texto || !texto.trim()) throw new Error('Respuesta vacía');
        return limpiar(texto);
      })
      .finally(function () { clearTimeout(temporizador); });
  }

  // Quita el formato Markdown y posibles anuncios añadidos por el servicio gratuito
  function limpiar(texto) {
    return texto
      .split(/\n-{3,}\n|\n\*\*Sponsor|\n🌸 \*\*Ad\*\*/)[0]
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/^#+\s*/gm, '')
      .replace(/^\s*[-*]\s+/gm, '• ')
      .trim();
  }

  /* ---------- Interfaz ---------- */
  /* Icono de Biz: la biznaga del logo, pero con un bocadillo de chat
     en el centro en lugar de la base de datos.
     colores = { petalos, bocadillo, puntos, borde } */
  function iconoBiz(tamano, colores, clase) {
    var petalos = '';
    for (var i = 0; i < 8; i++) {
      var angulo = i * Math.PI / 4;
      var x = (32 + 21 * Math.sin(angulo)).toFixed(1);
      var y = (32 - 21 * Math.cos(angulo)).toFixed(1);
      petalos += '<circle cx="' + x + '" cy="' + y + '" r="6.5"/>';
    }
    return '<svg class="biz ' + (clase || '') + '" viewBox="0 0 64 64" width="' + tamano + '" height="' + tamano + '" aria-hidden="true">' +
      '<g class="biz__petalos" fill="' + colores.petalos + '">' + petalos + '</g>' +
      // Bocadillo: rectángulo redondeado con "colita" abajo a la izquierda
      '<path class="biz__bocadillo" d="M23 21h18a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H31l-7 6v-6.3A6 6 0 0 1 17 35v-8a6 6 0 0 1 6-6z" ' +
        'fill="' + colores.bocadillo + '" stroke="' + colores.borde + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<g class="biz__puntos" fill="' + colores.puntos + '">' +
        '<circle cx="25.5" cy="31" r="2.4"/><circle cx="32" cy="31" r="2.4"/><circle cx="38.5" cy="31" r="2.4"/>' +
      '</g></svg>';
  }

  // Botón flotante (fondo amarillo) y avatar de la cabecera (fondo grafito)
  var ICONO_LANZADOR = iconoBiz(44, { petalos: '#18181b', bocadillo: '#ffffff', puntos: '#18181b', borde: '#facc15' }, 'chat__icono-abrir');
  var ICONO_LOGO = iconoBiz(32, { petalos: '#ffffff', bocadillo: '#facc15', puntos: '#18181b', borde: '#27272a' });

  var raiz = document.createElement('div');
  raiz.className = 'chat';
  raiz.innerHTML =
    '<button type="button" class="chat__lanzador" aria-expanded="false" aria-controls="chat-panel" aria-label="Abrir el asistente virtual">' +
      ICONO_LANZADOR +
      '<svg class="chat__icono-cerrar" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
      '<span class="chat__burbuja-aviso">¿Te ayudo?</span>' +
    '</button>' +
    '<section class="chat__panel" id="chat-panel" role="dialog" aria-label="Asistente virtual de NexoDatos" hidden>' +
      '<header class="chat__cabecera">' +
        '<span class="chat__avatar">' + ICONO_LOGO + '</span>' +
        '<div><strong>Biz · Asistente NexoDatos</strong><span class="chat__estado">En línea</span></div>' +
        '<button type="button" class="chat__reiniciar" aria-label="Empezar una conversación nueva" title="Nueva conversación">' +
          '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>' +
        '</button>' +
      '</header>' +
      '<div class="chat__mensajes" aria-live="polite"></div>' +
      '<div class="chat__sugerencias"></div>' +
      '<form class="chat__form">' +
        '<label class="visualmente-oculto" for="chat-entrada">Escribe tu pregunta</label>' +
        '<input id="chat-entrada" type="text" maxlength="500" autocomplete="off" placeholder="Escribe tu pregunta…">' +
        '<button type="submit" aria-label="Enviar"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>' +
      '</form>' +
      '<p class="chat__legal">Respuestas generadas por IA. No compartas datos personales. <a href="' + RUTA_PAGINAS + 'privacidad.html#chatbot">Privacidad</a></p>' +
    '</section>';
  document.body.appendChild(raiz);

  var lanzador = raiz.querySelector('.chat__lanzador');
  var panel = raiz.querySelector('.chat__panel');
  var zonaMensajes = raiz.querySelector('.chat__mensajes');
  var zonaSugerencias = raiz.querySelector('.chat__sugerencias');
  var formulario = raiz.querySelector('.chat__form');
  var entrada = raiz.querySelector('#chat-entrada');
  var botonEnviar = formulario.querySelector('button');
  var estado = raiz.querySelector('.chat__estado');

  var historial = [];
  var ocupado = false;

  function anadirMensaje(texto, quien) {
    var burbuja = document.createElement('div');
    burbuja.className = 'chat__mensaje chat__mensaje--' + quien;
    burbuja.textContent = texto;          // textContent: nunca se interpreta como HTML
    zonaMensajes.appendChild(burbuja);
    zonaMensajes.scrollTop = zonaMensajes.scrollHeight;
    return burbuja;
  }

  function mostrarEscribiendo() {
    var el = document.createElement('div');
    el.className = 'chat__mensaje chat__mensaje--bot chat__escribiendo';
    el.setAttribute('aria-label', 'Biz está escribiendo');
    el.innerHTML = '<span></span><span></span><span></span>';
    zonaMensajes.appendChild(el);
    zonaMensajes.scrollTop = zonaMensajes.scrollHeight;
    return el;
  }

  function pintarSugerencias() {
    zonaSugerencias.innerHTML = '';
    SUGERENCIAS.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = s;
      b.addEventListener('click', function () { enviar(s); });
      zonaSugerencias.appendChild(b);
    });
  }

  function bienvenida() {
    zonaMensajes.innerHTML = '';
    historial = [];
    anadirMensaje('¡Hola! Soy Biz, el asistente virtual de NexoDatos 🌼 Pregúntame por nuestros servicios, precios, cómo trabajamos o cómo enviarnos tu currículum.', 'bot');
    pintarSugerencias();
    zonaSugerencias.hidden = false;
  }

  function enviar(texto) {
    texto = texto.trim();
    if (!texto || ocupado) return;

    ocupado = true;
    botonEnviar.disabled = true;
    zonaSugerencias.hidden = true;
    anadirMensaje(texto, 'usuario');
    historial.push({ role: 'user', content: texto });
    entrada.value = '';
    estado.textContent = 'Escribiendo…';
    raiz.classList.add('chat--pensando');   // los pétalos del avatar giran

    var escribiendo = mostrarEscribiendo();

    preguntarIA(historial)
      .catch(function () { return respuestaLocal(texto); })
      .then(function (respuesta) {
        escribiendo.remove();
        anadirMensaje(respuesta, 'bot');
        historial.push({ role: 'assistant', content: respuesta });
        ocupado = false;
        botonEnviar.disabled = false;
        estado.textContent = 'En línea';
        raiz.classList.remove('chat--pensando');
        entrada.focus();
      });
  }

  function abrir() {
    panel.hidden = false;
    raiz.classList.add('chat--abierto');
    lanzador.setAttribute('aria-expanded', 'true');
    lanzador.setAttribute('aria-label', 'Cerrar el asistente virtual');
    if (!zonaMensajes.children.length) bienvenida();
    setTimeout(function () { entrada.focus(); }, 50);
  }

  function cerrar() {
    panel.hidden = true;
    raiz.classList.remove('chat--abierto');
    lanzador.setAttribute('aria-expanded', 'false');
    lanzador.setAttribute('aria-label', 'Abrir el asistente virtual');
  }

  lanzador.addEventListener('click', function () {
    raiz.classList.add('chat--visto');
    if (panel.hidden) abrir(); else cerrar();
  });

  raiz.querySelector('.chat__reiniciar').addEventListener('click', bienvenida);

  formulario.addEventListener('submit', function (e) {
    e.preventDefault();
    enviar(entrada.value);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) {
      cerrar();
      lanzador.focus();
    }
  });
})();
