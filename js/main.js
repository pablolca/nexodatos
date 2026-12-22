/* =========================================================
   NexoDatos — interacción de la página
   1. Cabecera que cambia al hacer scroll
   2. Menú: enlace activo según la sección y cierre en móvil
   3. Aparición de elementos al hacer scroll + contadores
   4. Ficha ampliada del equipo
   5. Validación del formulario de contacto
   6. Año automático en el pie
   7. Formulario "Trabaja con nosotros" (departamentos, subida de CV, validación)
   0. (al principio) Modo oscuro e idioma
   ========================================================= */
(function () {
  'use strict';

  var reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var soportaObserver = 'IntersectionObserver' in window;
  var EN = document.documentElement.lang === 'en';   // textos del script en inglés en la versión /en/

  // Textos que muestra este script, en español y en inglés
  var M = EN ? {
    nombre: 'Please enter your name', email: 'Please enter a valid email', enviando: 'Sending…',
    graciasContacto: function (n) { return 'Thank you, ' + n + '! We will reply within 24 hours.'; },
    enviarContacto: 'Send request',
    formatoCv: 'Invalid format. Please upload a PDF, DOC or DOCX file.',
    pesoCv: function (t, max) { return 'The file is ' + t + '. The maximum size is ' + max + ' MB.'; },
    cambiarCv: ' · click to change it',
    nombreCompleto: 'Please enter your full name', telefono: 'Invalid phone number',
    perfil: 'Please paste the full link, starting with https://', faltaCv: 'Please attach your CV',
    revisa: 'Please check the highlighted fields.',
    graciasEmpleo: function (n, dep, mail) { return 'Thank you, ' + n + '! We have received your application for ' + dep + '. We will write to you at ' + mail + '.'; },
    enviarEmpleo: 'Send application'
  } : {
    nombre: 'Escribe tu nombre', email: 'Escribe un email válido', enviando: 'Enviando…',
    graciasContacto: function (n) { return '¡Gracias, ' + n + '! Te responderemos en menos de 24 horas.'; },
    enviarContacto: 'Enviar solicitud',
    formatoCv: 'Formato no válido. Sube un PDF, DOC o DOCX.',
    pesoCv: function (t, max) { return 'El archivo pesa ' + t + '. El máximo es ' + max + ' MB.'; },
    cambiarCv: ' · pulsa para cambiarlo',
    nombreCompleto: 'Escribe tu nombre y apellidos', telefono: 'Teléfono no válido',
    perfil: 'Pon el enlace completo, empezando por https://', faltaCv: 'Adjunta tu currículum',
    revisa: 'Revisa los campos marcados.',
    graciasEmpleo: function (n, dep, mail) { return '¡Gracias, ' + n + '! Hemos recibido tu candidatura para ' + dep + '. Te escribiremos a ' + mail + '.'; },
    enviarEmpleo: 'Enviar candidatura'
  };

  /* ---------- 0. Modo oscuro ----------
     El tema inicial lo pone un pequeño script en el <head> de cada página
     (para que no haya un parpadeo blanco). Aquí solo se cambia con el botón
     y se recuerda la elección del visitante en su navegador. */
  document.querySelectorAll('[data-cambiar-tema]').forEach(function (boton) {
    function actualizarEtiqueta() {
      var oscuro = document.documentElement.dataset.tema === 'oscuro';
      var texto = oscuro
        ? (EN ? 'Switch to light mode' : 'Cambiar a modo claro')
        : (EN ? 'Switch to dark mode' : 'Cambiar a modo oscuro');
      boton.setAttribute('aria-label', texto);
      boton.title = texto;
      boton.setAttribute('aria-pressed', oscuro ? 'true' : 'false');
    }
    boton.addEventListener('click', function () {
      var nuevo = document.documentElement.dataset.tema === 'oscuro' ? 'claro' : 'oscuro';
      document.documentElement.dataset.tema = nuevo;
      try { localStorage.setItem('nexodatos-tema', nuevo); } catch (e) { /* sin almacenamiento */ }
      actualizarEtiqueta();
    });
    actualizarEtiqueta();
  });

  /* ---------- Servicio elegido desde el test ----------
     paginas/test.html enlaza a index.html?servicio=...#contacto:
     se marca ese servicio en el desplegable del formulario de contacto. */
  var servicioPedido = new URLSearchParams(location.search).get('servicio');
  var desplegable = document.getElementById('servicio');
  if (servicioPedido && desplegable) {
    [].forEach.call(desplegable.options, function (o) {
      if (o.text === servicioPedido || o.value === servicioPedido) desplegable.value = o.value;
    });
  }

  /* ---------- 1. Cabecera ---------- */
  var cabecera = document.querySelector('.cabecera');
  function actualizarCabecera() {
    cabecera.classList.toggle('cabecera--scroll', window.scrollY > 10);
  }
  window.addEventListener('scroll', actualizarCabecera, { passive: true });
  actualizarCabecera();

  /* ---------- 2. Menú ---------- */
  var menuToggle = document.getElementById('menu-toggle');
  var enlacesNav = document.querySelectorAll('.nav a');

  // En móvil, el menú se cierra al pulsar un enlace
  enlacesNav.forEach(function (a) {
    a.addEventListener('click', function () { menuToggle.checked = false; });
  });

  // Marca en el menú la sección que se está viendo (solo en la página principal,
  // en las páginas interiores el enlace activo ya viene marcado en el HTML)
  if (soportaObserver && document.querySelector('.nav a[href^="#"]')) {
    var observadorSecciones = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        enlacesNav.forEach(function (a) {
          a.classList.toggle('activo', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    document.querySelectorAll('main section[id]').forEach(function (s) {
      observadorSecciones.observe(s);
    });
  }

  /* ---------- 3. Aparición al hacer scroll + contadores ---------- */
  var selectores = '.seccion__cabecera, .servicio, .ventajas__intro, .ventajas__lista li, ' +
                   '.paso, .miembro, .ubicacion__datos, .hueco, .planos > h3, .planos > p, ' +
                   '.contacto__texto, .formulario, .cifra, .beneficio, .candidatura';
  var elementos = document.querySelectorAll(selectores);
  var proceso = document.querySelector('.proceso');

  // Separador de miles también en números de 4 cifras: 2.500 en español, 2,500 en inglés
  function formatear(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, EN ? ',' : '.');
  }

  function contar(el) {
    var hasta = parseInt(el.dataset.hasta, 10);
    if (reducirMovimiento || hasta === 0) {
      el.textContent = formatear(hasta);
      return;
    }
    var inicio = null;
    var duracion = 1600;
    function paso(t) {
      if (!inicio) inicio = t;
      var p = Math.min((t - inicio) / duracion, 1);
      var suavizado = 1 - Math.pow(1 - p, 3);
      el.textContent = formatear(Math.round(hasta * suavizado));
      if (p < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }

  if (!soportaObserver || reducirMovimiento) {
    document.querySelectorAll('.contador').forEach(contar);
    if (proceso) proceso.classList.add('visible');
  } else {
    // Retraso escalonado entre tarjetas hermanas
    elementos.forEach(function (el) {
      el.classList.add('revelar');
      var hermanos = Array.prototype.filter.call(el.parentElement.children, function (h) {
        return h.matches(selectores);
      });
      el.style.transitionDelay = (hermanos.indexOf(el) * 0.12) + 's';
    });

    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add('visible');
        el.querySelectorAll('.contador').forEach(contar);

        // Al terminar de aparecer se quitan las clases para que los hover respondan rápido
        if (el.classList.contains('revelar')) {
          el.addEventListener('transitionend', function fin(ev) {
            if (ev.target !== el) return;
            el.removeEventListener('transitionend', fin);
            el.classList.remove('revelar', 'visible');
            el.style.transitionDelay = '';
          });
        }
        observador.unobserve(el);
      });
    }, { threshold: 0.15 });

    elementos.forEach(function (el) { observador.observe(el); });
    if (proceso) observador.observe(proceso);
  }

  /* ---------- 4. Ficha ampliada del equipo ---------- */
  var ficha = document.getElementById('ficha');

  if (ficha && typeof ficha.showModal === 'function') {
    var fichaImg = ficha.querySelector('.ficha__img');
    var fichaNombre = ficha.querySelector('#ficha-nombre');
    var fichaRol = ficha.querySelector('.ficha__rol');
    var fichaDesc = ficha.querySelector('.ficha__desc');
    var fichaRedes = ficha.querySelector('.ficha__redes');

    document.querySelectorAll('[data-ficha]').forEach(function (boton) {
      boton.addEventListener('click', function () {
        var miembro = boton.closest('.miembro');
        var img = miembro.querySelector('img');

        fichaNombre.textContent = miembro.querySelector('h3').textContent;
        fichaRol.textContent = miembro.querySelector('.miembro__rol').textContent;
        fichaDesc.textContent = miembro.querySelector('.miembro__desc').textContent;
        fichaRedes.innerHTML = miembro.querySelector('.miembro__redes').innerHTML;

        if (img) {
          fichaImg.src = img.src;
          fichaImg.alt = img.alt;
          fichaImg.hidden = false;
        } else {
          fichaImg.hidden = true;
        }

        ficha.showModal();
      });
    });

    ficha.querySelector('.ficha__cerrar').addEventListener('click', function () { ficha.close(); });

    // Cerrar al pulsar fuera de la ficha
    ficha.addEventListener('click', function (e) {
      if (e.target === ficha) ficha.close();
    });
  }

  /* ---------- 4b. Visor de imágenes emergente ----------
     Cualquier enlace con data-ampliar abre su imagen en un pop-up
     dentro de la página. Se cierra con la ×, con Esc o pulsando fuera. */
  var visor = document.getElementById('visor-imagen');

  if (visor && typeof visor.showModal === 'function') {
    var visorImg = visor.querySelector('.visor-imagen__img');
    var visorTitulo = visor.querySelector('.visor-imagen__titulo');

    document.querySelectorAll('[data-ampliar]').forEach(function (enlace) {
      enlace.addEventListener('click', function (e) {
        e.preventDefault();
        var miniatura = enlace.querySelector('img');
        var pie = enlace.closest('figure') && enlace.closest('figure').querySelector('figcaption');
        // Las fotos no se estiran más de 1,6 veces su tamaño real para que no se vean borrosas;
        // las imágenes vectoriales (SVG, como el plano) pueden ocupar todo el ancho.
        var esVectorial = /\.svg$/i.test(enlace.getAttribute('href'));
        visorImg.style.maxWidth = '';
        visorImg.onload = function () {
          if (!esVectorial && visorImg.naturalWidth) visorImg.style.maxWidth = Math.round(visorImg.naturalWidth * 1.6) + 'px';
        };
        visorImg.src = enlace.getAttribute('href');
        visorImg.alt = miniatura ? miniatura.alt : '';
        visorTitulo.textContent = pie ? pie.textContent : '';
        visor.showModal();
        document.documentElement.classList.add('visor-abierto');   // evita que la página se desplace detrás
      });
    });

    visor.querySelector('.visor-imagen__cerrar').addEventListener('click', function () { visor.close(); });

    // Cerrar al pulsar fuera de la imagen (en el fondo oscuro)
    visor.addEventListener('click', function (e) {
      if (e.target === visor || e.target.classList.contains('visor-imagen__contenido')) visor.close();
    });

    visor.addEventListener('close', function () {
      document.documentElement.classList.remove('visor-abierto');
    });
  }

  /* ---------- 5. Formulario de contacto ----------
     Nota: la web no tiene servidor, así que el formulario solo valida y muestra
     un mensaje. Para recibir los mensajes de verdad hay que conectarlo a un
     backend o a un servicio como Formspree. */
  var formulario = document.querySelector('.formulario');

  if (formulario) {
    var estado = formulario.querySelector('.formulario__estado');
    var emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function marcarError(campo, mensaje) {
      var contenedor = campo.closest('.campo');
      contenedor.classList.add('campo--error');
      var aviso = contenedor.querySelector('.campo__aviso');
      if (!aviso) {
        aviso = document.createElement('span');
        aviso.className = 'campo__aviso';
        contenedor.appendChild(aviso);
      }
      aviso.textContent = mensaje;
    }

    function limpiarError(campo) {
      var contenedor = campo.closest('.campo');
      contenedor.classList.remove('campo--error');
      var aviso = contenedor.querySelector('.campo__aviso');
      if (aviso) aviso.remove();
    }

    formulario.querySelectorAll('input, textarea').forEach(function (campo) {
      campo.addEventListener('input', function () { limpiarError(campo); });
    });

    formulario.addEventListener('submit', function (e) {
      e.preventDefault();
      var nombre = formulario.nombre;
      var email = formulario.email;
      var ok = true;

      if (!nombre.value.trim()) {
        marcarError(nombre, M.nombre);
        ok = false;
      }
      if (!emailValido.test(email.value.trim())) {
        marcarError(email, M.email);
        ok = false;
      }

      if (!ok) {
        estado.textContent = '';
        formulario.querySelector('.campo--error input').focus();
        return;
      }

      var boton = formulario.querySelector('button[type="submit"]');
      boton.disabled = true;
      boton.textContent = M.enviando;

      setTimeout(function () {
        estado.textContent = M.graciasContacto(nombre.value.trim());
        estado.classList.add('formulario__estado--ok');
        formulario.reset();
        boton.disabled = false;
        boton.textContent = M.enviarContacto;
      }, 900);
    });
  }

  /* ---------- 6. Año en el pie ---------- */
  var anio = document.getElementById('anio');
  if (anio) anio.textContent = new Date().getFullYear();

  /* ---------- 7. Trabaja con nosotros ----------
     Igual que el de contacto, es hipotético: valida todo y simula el envío. */
  var formEmpleo = document.getElementById('form-empleo');

  if (formEmpleo) {
    var MAX_MB = 5;
    var EXTENSIONES = ['pdf', 'doc', 'docx'];
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    var estadoEmpleo = formEmpleo.querySelector('.candidatura__estado');
    var avisoDep = formEmpleo.querySelector('.candidatura__aviso-dep');
    var inputCv = document.getElementById('cv-archivo');
    var zonaSubida = formEmpleo.querySelector('.subida');
    var textoSubida = zonaSubida.querySelector('.subida__texto');
    var ayudaSubida = zonaSubida.querySelector('.subida__ayuda');
    var textoSubidaInicial = textoSubida.innerHTML;
    var ayudaSubidaInicial = ayudaSubida.textContent;
    var carta = document.getElementById('cv-carta');
    var cuentaCarta = document.getElementById('cv-carta-cuenta');
    var consentimiento = formEmpleo.querySelector('.consentimiento');

    function error(campo, mensaje) {
      var cont = campo.closest('.campo');
      cont.classList.add('campo--error');
      var aviso = cont.querySelector('.campo__aviso');
      if (!aviso) {
        aviso = document.createElement('span');
        aviso.className = 'campo__aviso';
        cont.appendChild(aviso);
      }
      aviso.textContent = mensaje;
    }

    function quitarError(campo) {
      var cont = campo.closest('.campo');
      if (!cont) return;
      cont.classList.remove('campo--error');
      var aviso = cont.querySelector('.campo__aviso');
      if (aviso) aviso.remove();
    }

    function tamanoLegible(bytes) {
      return bytes < 1024 * 1024
        ? Math.max(1, Math.round(bytes / 1024)) + ' KB'
        : (bytes / 1024 / 1024).toFixed(1).replace('.', ',') + ' MB';
    }

    // Comprueba el archivo y actualiza la zona de subida
    function revisarCv() {
      var archivo = inputCv.files[0];
      zonaSubida.classList.remove('subida--lista');
      quitarError(inputCv);

      if (!archivo) {
        textoSubida.innerHTML = textoSubidaInicial;
        ayudaSubida.textContent = ayudaSubidaInicial;
        return false;
      }

      var extension = archivo.name.split('.').pop().toLowerCase();
      if (EXTENSIONES.indexOf(extension) === -1) {
        error(inputCv, M.formatoCv);
        return false;
      }
      if (archivo.size > MAX_MB * 1024 * 1024) {
        error(inputCv, M.pesoCv(tamanoLegible(archivo.size), MAX_MB));
        return false;
      }

      zonaSubida.classList.add('subida--lista');
      textoSubida.textContent = '';
      var nombre = document.createElement('strong');
      nombre.textContent = archivo.name;
      textoSubida.appendChild(nombre);
      ayudaSubida.textContent = tamanoLegible(archivo.size) + M.cambiarCv;
      return true;
    }

    inputCv.addEventListener('change', revisarCv);

    // Arrastrar y soltar el CV
    ['dragenter', 'dragover'].forEach(function (tipo) {
      zonaSubida.addEventListener(tipo, function (e) {
        e.preventDefault();
        zonaSubida.classList.add('subida--arrastrando');
      });
    });
    ['dragleave', 'drop'].forEach(function (tipo) {
      zonaSubida.addEventListener(tipo, function (e) {
        e.preventDefault();
        zonaSubida.classList.remove('subida--arrastrando');
      });
    });
    zonaSubida.addEventListener('drop', function (e) {
      if (e.dataTransfer.files.length) {
        inputCv.files = e.dataTransfer.files;
        revisarCv();
      }
    });

    // Contador de caracteres de la carta
    carta.addEventListener('input', function () {
      cuentaCarta.textContent = carta.value.length;
    });

    // Quitar avisos en cuanto se corrige
    formEmpleo.querySelectorAll('.campo input:not([type=file]), .campo textarea').forEach(function (c) {
      c.addEventListener('input', function () { quitarError(c); });
    });
    formEmpleo.querySelectorAll('input[name=departamento]').forEach(function (r) {
      r.addEventListener('change', function () { avisoDep.hidden = true; });
    });
    formEmpleo.privacidad.addEventListener('change', function () {
      consentimiento.classList.remove('consentimiento--error');
    });

    formEmpleo.addEventListener('submit', function (e) {
      e.preventDefault();
      var primerError = null;
      function fallo(el) { if (!primerError) primerError = el; }

      var dep = formEmpleo.querySelector('input[name=departamento]:checked');
      if (!dep) {
        avisoDep.hidden = false;
        fallo(formEmpleo.querySelector('input[name=departamento]'));
      }

      var nombre = formEmpleo.nombre;
      if (nombre.value.trim().length < 3) {
        error(nombre, M.nombreCompleto);
        fallo(nombre);
      }

      var email = formEmpleo.email;
      if (!emailOk.test(email.value.trim())) {
        error(email, M.email);
        fallo(email);
      }

      var telefono = formEmpleo.telefono;
      if (telefono.value.trim() && !/^[+\d][\d\s]{8,14}$/.test(telefono.value.trim())) {
        error(telefono, M.telefono);
        fallo(telefono);
      }

      var perfil = formEmpleo.perfil;
      if (perfil.value.trim() && !/^https?:\/\/\S+\.\S+/.test(perfil.value.trim())) {
        error(perfil, M.perfil);
        fallo(perfil);
      }

      if (!inputCv.files.length) {
        error(inputCv, M.faltaCv);
        fallo(inputCv);
      } else if (!revisarCv()) {
        fallo(inputCv);
      }

      if (!formEmpleo.privacidad.checked) {
        consentimiento.classList.add('consentimiento--error');
        fallo(formEmpleo.privacidad);
      }

      if (primerError) {
        estadoEmpleo.textContent = M.revisa;
        estadoEmpleo.className = 'candidatura__estado candidatura__estado--error';
        primerError.closest('fieldset').scrollIntoView({ behavior: reducirMovimiento ? 'auto' : 'smooth', block: 'start' });
        primerError.focus({ preventScroll: true });
        return;
      }

      var boton = formEmpleo.querySelector('button[type=submit]');
      boton.disabled = true;
      boton.textContent = M.enviando;
      estadoEmpleo.textContent = '';

      // Simulación del envío (aquí iría la llamada a un servidor)
      setTimeout(function () {
        estadoEmpleo.textContent = M.graciasEmpleo(nombre.value.trim().split(' ')[0], dep.value, email.value.trim());
        estadoEmpleo.className = 'candidatura__estado candidatura__estado--ok';
        formEmpleo.reset();
        revisarCv();
        cuentaCarta.textContent = '0';
        boton.disabled = false;
        boton.textContent = M.enviarEmpleo;
      }, 1200);
    });
  }
})();
