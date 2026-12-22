/* =========================================================
   NexoDatos — Banner y gestión de cookies

   Cumple las pautas de la AEPD:
   - Nada que use cookies no necesarias se carga hasta que el
     visitante acepta.
   - "Aceptar" y "Rechazar" están al mismo nivel.
   - Seguir navegando NO cuenta como aceptar.
   - La elección se puede cambiar en cualquier momento desde el
     enlace "Configurar cookies" del pie.
   - La elección se recuerda 12 meses; después se vuelve a preguntar.

   ─────────────────────────────────────────────────────────
   CÓMO AÑADIR ALGO NUEVO QUE USE COOKIES (por ejemplo, analítica)
   ─────────────────────────────────────────────────────────
   1. Añade la categoría en CATEGORIAS (más abajo), por ejemplo:
        { id: 'analitica', nombre: 'Análisis',
          descripcion: 'Nos ayudan a saber cuántas personas visitan la web.',
          servicios: 'Google Analytics' }
   2. Escribe el script bloqueado en el HTML así:
        <script type="text/plain" data-cookie-categoria="analitica"
                data-cookie-src="https://www.googletagmanager.com/gtag/js?id=XXXX"></script>
      (o con el código dentro en lugar de data-cookie-src)
   3. Para un iframe o una imagen externa:
        <iframe data-cookie-categoria="analitica" data-cookie-src="https://..."></iframe>
   4. Sube VERSION para que se vuelva a pedir permiso a todo el mundo.
   5. Añade el servicio a la tabla de la política de privacidad.
   ========================================================= */
(function () {
  'use strict';

  var VERSION = 1;                       // súbela al añadir categorías o servicios nuevos
  var DURACION_DIAS = 365;               // tiempo que se recuerda la elección
  var CLAVE = 'nexodatos-consentimiento';

  var EN = document.documentElement.lang === 'en';   // versión en inglés (carpeta /en/)

  var CATEGORIAS = EN ? [
    {
      id: 'necesarias',
      nombre: 'Necessary',
      descripcion: 'Essential for the website to work and to remember your cookie choice. They cannot be switched off.',
      servicios: 'NexoDatos',
      obligatoria: true
    },
    {
      id: 'externos',
      nombre: 'Maps and external content',
      descripcion: 'They let us show content from other companies inside the website. Those companies may set their own cookies.',
      servicios: 'Google Maps (office map)'
    }
  ] : [
    {
      id: 'necesarias',
      nombre: 'Necesarias',
      descripcion: 'Imprescindibles para que la web funcione y para recordar tu elección sobre las cookies. No se pueden desactivar.',
      servicios: 'NexoDatos',
      obligatoria: true
    },
    {
      id: 'externos',
      nombre: 'Mapas y contenidos externos',
      descripcion: 'Permiten mostrar contenidos de otras empresas dentro de la web. Esas empresas pueden instalar sus propias cookies.',
      servicios: 'Google Maps (mapa de la oficina)'
    }
  ];

  // Textos del aviso y del panel
  var TX = EN ? {
    titulo: 'We use cookies',
    texto: 'We use necessary cookies to make the website work and, with your permission, third-party cookies to show you content such as the map of our office. You can accept them, reject them or choose which ones you want.',
    masInfo: 'More information', rechazar: 'Reject', configurar: 'Settings', aceptar: 'Accept',
    panelTitulo: 'Cookie settings',
    panelIntro: 'Choose which cookies you allow. You can change your choice at any time from the "Cookie settings" link in the footer.',
    permitir: 'Allow cookies: ', servicios: 'Services: ', siempre: ' · Always active',
    rechazarTodas: 'Reject all', guardar: 'Save my choice', aceptarTodas: 'Accept all'
  } : {
    titulo: 'Usamos cookies',
    texto: 'Usamos cookies necesarias para que la web funcione y, si nos das permiso, cookies de terceros para mostrarte contenidos como el mapa de nuestra oficina. Puedes aceptarlas, rechazarlas o elegir cuáles quieres.',
    masInfo: 'Más información', rechazar: 'Rechazar', configurar: 'Configurar', aceptar: 'Aceptar',
    panelTitulo: 'Configurar cookies',
    panelIntro: 'Elige qué cookies permites. Puedes cambiar tu elección cuando quieras desde el enlace "Configurar cookies" del pie de página.',
    permitir: 'Permitir cookies de ', servicios: 'Servicios: ', siempre: ' · Siempre activas',
    rechazarTodas: 'Rechazar todas', guardar: 'Guardar mi elección', aceptarTodas: 'Aceptar todas'
  };

  // Ruta a la política de privacidad según la carpeta de la página
  var RUTA_PRIVACIDAD = (/\/paginas\//.test(location.pathname) ? '' : 'paginas/') + 'privacidad.html#politica-cookies';

  /* ---------- Guardar y leer la elección ---------- */
  function leer() {
    try {
      var d = JSON.parse(localStorage.getItem(CLAVE));
      if (!d || d.version !== VERSION) return null;
      if (Date.now() - d.fecha > DURACION_DIAS * 864e5) return null;
      return d;
    } catch (e) { return null; }
  }

  function guardar(permitidas) {
    var d = { version: VERSION, fecha: Date.now(), categorias: permitidas };
    try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) { /* navegador sin almacenamiento */ }
    consentimiento = d;
    aplicar();
    document.dispatchEvent(new CustomEvent('cookies:cambio', { detail: permitidas }));
  }

  // Para volver a ver el aviso (pruebas o presentaciones): abrir la web con ?cookies=reiniciar
  if (/[?&]cookies=reiniciar\b/.test(location.search)) {
    try { localStorage.removeItem(CLAVE); } catch (e) { /* sin almacenamiento */ }
  }

  var consentimiento = leer();

  function permitida(id) {
    if (id === 'necesarias') return true;
    return !!(consentimiento && consentimiento.categorias && consentimiento.categorias[id]);
  }

  /* ---------- Activar lo que tenga permiso ---------- */
  function aplicar() {
    // Scripts bloqueados: <script type="text/plain" data-cookie-categoria="...">
    document.querySelectorAll('script[type="text/plain"][data-cookie-categoria]').forEach(function (bloqueado) {
      if (!permitida(bloqueado.dataset.cookieCategoria)) return;
      var s = document.createElement('script');
      if (bloqueado.dataset.cookieSrc) s.src = bloqueado.dataset.cookieSrc; else s.text = bloqueado.text;
      bloqueado.replaceWith(s);
    });

    // Iframes e imágenes: data-cookie-src
    document.querySelectorAll('[data-cookie-categoria][data-cookie-src]:not(script)').forEach(function (el) {
      var cat = el.dataset.cookieCategoria;
      var bloque = el.closest('[data-nd-externo]');
      if (permitida(cat)) {
        if (!el.getAttribute('src')) el.setAttribute('src', el.dataset.cookieSrc);
        if (bloque) bloque.classList.add('nd-externo--activo');
      } else {
        // Si se retira el permiso, se descarga el contenido
        if (el.getAttribute('src')) el.removeAttribute('src');
        if (bloque) bloque.classList.remove('nd-externo--activo');
      }
    });
  }

  /* ---------- Banner ---------- */
  var banner = document.createElement('section');
  banner.className = 'nd-aviso';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-live', 'polite');
  banner.setAttribute('aria-labelledby', 'nd-aviso-titulo');
  banner.hidden = true;
  banner.innerHTML =
    '<div class="nd-aviso__texto">' +
      '<p class="nd-aviso__titulo" id="nd-aviso-titulo">' + TX.titulo + '</p>' +
      '<p>' + TX.texto + ' <a href="' + RUTA_PRIVACIDAD + '">' + TX.masInfo + '</a></p>' +
    '</div>' +
    '<div class="nd-aviso__botones">' +
      '<button type="button" class="nd-aviso__boton" data-accion="rechazar">' + TX.rechazar + '</button>' +
      '<button type="button" class="nd-aviso__boton nd-aviso__boton--texto" data-accion="configurar">' + TX.configurar + '</button>' +
      '<button type="button" class="nd-aviso__boton" data-accion="aceptar">' + TX.aceptar + '</button>' +
    '</div>';

  /* ---------- Panel de configuración ---------- */
  var panel = document.createElement('dialog');
  panel.className = 'nd-preferencias';
  panel.setAttribute('aria-labelledby', 'nd-preferencias-titulo');
  var filas = CATEGORIAS.map(function (c) {
    return '<li class="nd-preferencias__categoria">' +
      '<div class="nd-preferencias__cabecera">' +
        '<strong>' + c.nombre + '</strong>' +
        '<label class="interruptor' + (c.obligatoria ? ' interruptor--fijo' : '') + '">' +
          '<input type="checkbox" data-categoria="' + c.id + '"' + (c.obligatoria ? ' checked disabled' : '') + '>' +
          '<span class="interruptor__pista" aria-hidden="true"></span>' +
          '<span class="visualmente-oculto">' + TX.permitir + c.nombre + '</span>' +
        '</label>' +
      '</div>' +
      '<p>' + c.descripcion + '</p>' +
      '<p class="nd-preferencias__servicios">' + TX.servicios + c.servicios + (c.obligatoria ? TX.siempre : '') + '</p>' +
    '</li>';
  }).join('');
  panel.innerHTML =
    '<form method="dialog" class="nd-preferencias__form">' +
      '<h2 id="nd-preferencias-titulo">' + TX.panelTitulo + '</h2>' +
      '<p class="nd-preferencias__intro">' + TX.panelIntro + '</p>' +
      '<ul class="nd-preferencias__lista">' + filas + '</ul>' +
      '<div class="nd-aviso__botones">' +
        '<button type="button" class="nd-aviso__boton" data-accion="rechazar">' + TX.rechazarTodas + '</button>' +
        '<button type="button" class="nd-aviso__boton" data-accion="guardar">' + TX.guardar + '</button>' +
        '<button type="button" class="nd-aviso__boton" data-accion="aceptar">' + TX.aceptarTodas + '</button>' +
      '</div>' +
    '</form>';

  document.body.appendChild(banner);
  document.body.appendChild(panel);

  function todas(valor) {
    var r = {};
    CATEGORIAS.forEach(function (c) { if (!c.obligatoria) r[c.id] = valor; });
    return r;
  }

  function mostrarBanner(si) {
    banner.hidden = !si;
    document.documentElement.classList.toggle('nd-aviso-pendiente', si);
  }

  function abrirPanel() {
    panel.querySelectorAll('input[data-categoria]').forEach(function (i) {
      if (!i.disabled) i.checked = permitida(i.dataset.categoria);
    });
    if (typeof panel.showModal === 'function') panel.showModal(); else panel.setAttribute('open', '');
  }

  function cerrarPanel() {
    if (typeof panel.close === 'function') panel.close(); else panel.removeAttribute('open');
  }

  function accion(e) {
    var boton = e.target.closest('[data-accion]');
    if (!boton) return;
    var a = boton.dataset.accion;
    if (a === 'aceptar') guardar(todas(true));
    if (a === 'rechazar') guardar(todas(false));
    if (a === 'guardar') {
      var r = {};
      panel.querySelectorAll('input[data-categoria]:not(:disabled)').forEach(function (i) { r[i.dataset.categoria] = i.checked; });
      guardar(r);
    }
    if (a === 'configurar') { abrirPanel(); return; }
    mostrarBanner(false);
    cerrarPanel();
  }

  banner.addEventListener('click', accion);
  panel.addEventListener('click', accion);

  // Enlaces "Configurar cookies" del pie y botones "Aceptar y ver" de los contenidos bloqueados
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-abrir-cookies]')) { e.preventDefault(); abrirPanel(); }
    var permitir = e.target.closest('[data-permitir-cookies]');
    if (permitir) {
      var r = (consentimiento && consentimiento.categorias) ? Object.assign({}, consentimiento.categorias) : todas(false);
      r[permitir.dataset.permitirCookies] = true;
      guardar(r);
      mostrarBanner(false);
    }
  });

  // API mínima por si otros scripts necesitan saber si hay permiso
  window.NexoCookies = { permitida: permitida, configurar: abrirPanel };

  aplicar();
  mostrarBanner(!consentimiento);
})();
