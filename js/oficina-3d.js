/* =========================================================
   NexoDatos — Oficina en 3D (paginas/oficina-3d.html)

   Modelo orientativo de la oficina de la calle Comedias hecho con
   three.js. Usa las mismas coordenadas que el plano
   imagenes/plano-local.svg (unidades del plano → metros), así que
   si cambias el plano puedes trasladar los cambios aquí.

   Índice:
   1. Escena, cámara, luces y controles
   2. Utilidades (cajas, texturas, conversión plano → metros)
   3. Suelo, calle y paredes
   4. Mobiliario de cada zona
   5. Etiquetas
   6. Vistas, opciones y bucle de animación
   ========================================================= */
(function () {
  'use strict';

  var contenedor = document.getElementById('visor3d');
  var estado = document.getElementById('visor3d-estado');
  if (!contenedor) return;

  // Textos del visor en español e inglés (versión /en/)
  var L = document.documentElement.lang === 'en' ? {
    error: 'The 3D viewer could not be loaded. Check your internet connection and reload the page.',
    zonas: ['Work area', 'Meeting room', 'Lounge', 'Kitchenette', 'Toilets', 'Entrance', 'Calle Comedias'],
    modelo: '3D model of the office. Use the mouse or the arrow keys to move around.',
    ampliada: 'Enlarged 3D office', cerrar: 'Close the enlarged view', cerrarCorto: 'Close (Esc)',
    volver: 'Back to normal size', ampliar: 'Enlarge the 3D model', reducirCorto: 'Reduce', ampliarCorto: 'Enlarge'
  } : {
    error: 'No se ha podido cargar el visor 3D. Comprueba tu conexión a internet y recarga la página.',
    zonas: ['Zona de trabajo', 'Sala de reuniones', 'Descanso', 'Office', 'Aseos', 'Entrada', 'Calle Comedias'],
    modelo: 'Modelo 3D de la oficina. Usa el ratón o las flechas para moverte.',
    ampliada: 'Oficina en 3D ampliada', cerrar: 'Cerrar la vista ampliada', cerrarCorto: 'Cerrar (Esc)',
    volver: 'Volver al tamaño normal', ampliar: 'Ampliar el modelo 3D', reducirCorto: 'Reducir', ampliarCorto: 'Ampliar'
  };

  if (typeof THREE === 'undefined' || !THREE.OrbitControls) {
    estado.textContent = L.error;
    return;
  }

  /* ---------- Medidas: el plano mide 920 x 490 unidades = 9,8 x 5,2 m (≈ 51 m²) ---------- */
  var S = 9.8 / 920;              // metros por unidad del plano
  var ALTO = 2.7;                 // altura de las paredes
  var GROSOR_EXT = 0.14;
  var GROSOR_INT = 0.09;
  function X(x) { return (x - 40) * S; }
  function Z(y) { return (y - 90) * S; }
  var ANCHO = X(960), FONDO = Z(580);
  var CENTRO = new THREE.Vector3(ANCHO / 2, 0, FONDO / 2);

  /* =========================================================
     1. Escena, cámara, luces y controles
     ========================================================= */
  var escena = new THREE.Scene();
  escena.background = new THREE.Color(0xf5f5f4);

  var camara = new THREE.PerspectiveCamera(45, 1, 0.1, 100);

  var render = new THREE.WebGLRenderer({ antialias: true });
  render.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  render.shadowMap.enabled = true;
  render.shadowMap.type = THREE.PCFSoftShadowMap;
  render.outputEncoding = THREE.sRGBEncoding;
  contenedor.appendChild(render.domElement);

  var renderEtiquetas = new THREE.CSS2DRenderer();
  renderEtiquetas.domElement.className = 'visor3d__etiquetas';
  contenedor.appendChild(renderEtiquetas.domElement);

  var controles = new THREE.OrbitControls(camara, renderEtiquetas.domElement);
  controles.enableDamping = true;
  controles.dampingFactor = 0.08;
  controles.maxPolarAngle = Math.PI / 2 - 0.04;   // no bajar del suelo
  controles.minDistance = 1.2;
  controles.maxDistance = 22;
  controles.autoRotateSpeed = 0.8;

  escena.add(new THREE.HemisphereLight(0xffffff, 0xd6d3d1, 0.75));
  escena.add(new THREE.AmbientLight(0xffffff, 0.25));

  var sol = new THREE.DirectionalLight(0xfff4e0, 0.85);   // entra desde la calle
  sol.position.set(ANCHO / 2 - 3, 9, -5);
  sol.target.position.copy(CENTRO);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.camera.left = -8; sol.shadow.camera.right = 8;
  sol.shadow.camera.top = 8; sol.shadow.camera.bottom = -8;
  sol.shadow.bias = -0.0005;
  escena.add(sol, sol.target);

  /* =========================================================
     2. Utilidades
     ========================================================= */
  var cacheMat = {};
  function mat(color, extra) {
    var clave = color + JSON.stringify(extra || {});
    if (!cacheMat[clave]) {
      cacheMat[clave] = new THREE.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.8, metalness: 0.05 }, extra || {}));
    }
    return cacheMat[clave];
  }

  // Caja con la base en y0, centrada en (cx, cz) en metros
  function caja(padre, ancho, alto, fondo, material, cx, y0, cz, sombras) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, fondo), material);
    m.position.set(cx, y0 + alto / 2, cz);
    if (sombras !== false) { m.castShadow = true; m.receiveShadow = true; }
    padre.add(m);
    return m;
  }

  // Caja a partir de un rectángulo del plano (x1, y1, x2, y2)
  function cajaPlano(padre, x1, y1, x2, y2, alto, material, y0) {
    return caja(padre, (x2 - x1) * S, alto, (y2 - y1) * S, material, X((x1 + x2) / 2), y0 || 0, Z((y1 + y2) / 2));
  }

  function cilindro(padre, rArriba, rAbajo, alto, material, cx, y0, cz, lados) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rArriba, rAbajo, alto, lados || 24), material);
    m.position.set(cx, y0 + alto / 2, cz);
    m.castShadow = true; m.receiveShadow = true;
    padre.add(m);
    return m;
  }

  function texturaCanvas(ancho, alto, dibujar, repetirX, repetirY) {
    var c = document.createElement('canvas');
    c.width = ancho; c.height = alto;
    dibujar(c.getContext('2d'), ancho, alto);
    var t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    if (repetirX) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repetirX, repetirY || 1); }
    return t;
  }

  var TEX_LISTONES = texturaCanvas(64, 64, function (g) {
    g.fillStyle = '#c8a165'; g.fillRect(0, 0, 64, 64);
    g.fillStyle = '#7a5a32';
    for (var i = 0; i < 64; i += 16) g.fillRect(i, 0, 6, 64);
  }, 2, 1);

  var TEX_AZULEJO = texturaCanvas(64, 64, function (g) {
    g.fillStyle = '#eef2f6'; g.fillRect(0, 0, 64, 64);
    g.strokeStyle = '#cfd8e2'; g.lineWidth = 2; g.strokeRect(0, 0, 64, 64);
  }, 6, 6);

  var TEX_PIZARRA = texturaCanvas(2048, 512, function (g, w, h) {
    g.fillStyle = '#1f2321'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.fillStyle = 'rgba(255,255,255,0.88)';
    g.font = 'italic 92px "Segoe Print", "Comic Sans MS", cursive';
    g.fillText('Hacemos florecer tus datos', 120, 190);
    g.font = '54px "Segoe Print", "Comic Sans MS", cursive';
    g.fillText('SELECT * FROM clientes WHERE felices = 1;', 140, 300);
    // gráfica de crecimiento
    g.lineWidth = 5;
    g.beginPath(); g.moveTo(1520, 420); g.lineTo(1520, 120); g.moveTo(1520, 420); g.lineTo(1900, 420); g.stroke();
    g.strokeStyle = '#facc15';
    g.beginPath(); g.moveTo(1530, 400); g.bezierCurveTo(1650, 390, 1750, 300, 1880, 150); g.stroke();
    // notas adhesivas
    var notas = [[1180, 110], [1260, 150], [1220, 250], [1330, 90]];
    notas.forEach(function (n, i) { g.fillStyle = i % 2 ? '#fde047' : '#bef264'; g.fillRect(n[0], n[1], 60, 60); });
  });

  /* =========================================================
     3. Suelo, calle y paredes
     ========================================================= */
  var paredes = new THREE.Group();   // se pueden bajar con la opción "Paredes bajas"
  escena.add(paredes);

  // Suelo general (vinilo claro) y suelos de zona
  var suelo = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO, FONDO), mat(0xe9e6e1));
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.set(ANCHO / 2, 0, FONDO / 2);
  suelo.receiveShadow = true;
  escena.add(suelo);

  function sueloZona(x1, y1, x2, y2, material) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry((x2 - x1) * S, (y2 - y1) * S), material);
    m.rotation.x = -Math.PI / 2;
    m.position.set(X((x1 + x2) / 2), 0.002, Z((y1 + y2) / 2));
    m.receiveShadow = true;
    escena.add(m);
  }
  sueloZona(820, 435, 955, 575, new THREE.MeshStandardMaterial({ map: TEX_AZULEJO, roughness: 0.5 }));   // aseos
  sueloZona(640, 420, 810, 570, mat(0x6b7280));   // alfombra del descanso

  // Acera y calzada de la calle Comedias (delante de la fachada)
  var acera = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO + 4, 1.8), mat(0xd6d3d1));
  acera.rotation.x = -Math.PI / 2; acera.position.set(ANCHO / 2, -0.01, -0.9 - GROSOR_EXT / 2); acera.receiveShadow = true;
  escena.add(acera);
  var calzada = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO + 4, 3), mat(0xbdb6ae));
  calzada.rotation.x = -Math.PI / 2; calzada.position.set(ANCHO / 2, -0.02, -3.3); calzada.receiveShadow = true;
  escena.add(calzada);

  var matPared = mat(0xf4f4f5);
  var matCanto = mat(0x27272a);
  var matCristal = new THREE.MeshPhysicalMaterial({ color: 0x9fd3f0, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0 });
  var matMarco = mat(0x3f3f46);

  /* Pared recta del plano. eje 'h' = horizontal en el plano (a lo largo de x), 'v' = vertical (a lo largo de y).
     huecos: [{ a: desde, b: hasta, tipo: 'ventana' | 'puerta' | 'paso' }] en unidades del plano. */
  function pared(eje, fijo, desde, hasta, grosor, huecos) {
    huecos = (huecos || []).slice().sort(function (p, q) { return p.a - q.a; });
    function tramo(a, b, y0, y1, material, conCanto) {
      if (b - a <= 0.5 || y1 - y0 <= 0) return;
      var largo = (b - a) * S, mitad = (a + b) / 2;
      var w = eje === 'h' ? largo : grosor, d = eje === 'h' ? grosor : largo;
      var cx = eje === 'h' ? X(mitad) : X(fijo), cz = eje === 'h' ? Z(fijo) : Z(mitad);
      caja(paredes, w, y1 - y0, d, material || matPared, cx, y0, cz, material !== matCristal);   // el cristal deja pasar la luz
      if (conCanto) caja(paredes, w + 0.002, 0.02, d + 0.002, matCanto, cx, y1, cz, false);   // canto oscuro, como en el plano
    }
    var cursor = desde;
    huecos.forEach(function (h) {
      tramo(cursor, h.a, 0, ALTO, null, true);
      if (h.tipo === 'ventana') {
        tramo(h.a, h.b, 0, 0.9, null, false);
        tramo(h.a, h.b, 2.2, ALTO, null, true);
        tramo(h.a, h.b, 0.9, 2.2, matCristal, false);
        tramo(h.a, h.b, 0.88, 0.92, matMarco, false);
        tramo(h.a, h.b, 2.18, 2.22, matMarco, false);
      } else if (h.tipo === 'puerta') {
        tramo(h.a, h.b, 2.1, ALTO, null, true);
      }
      cursor = h.b;
    });
    tramo(cursor, hasta, 0, ALTO, null, true);
  }

  // Muros exteriores
  pared('h', 90, 33, 967, GROSOR_EXT, [            // fachada a la calle Comedias
    { a: 80, b: 210, tipo: 'ventana' }, { a: 270, b: 410, tipo: 'ventana' },
    { a: 470, b: 590, tipo: 'ventana' }, { a: 720, b: 860, tipo: 'ventana' }
  ]);
  pared('v', 40, 97, 573, GROSOR_EXT, [            // fondo de la zona de trabajo
    { a: 140, b: 300, tipo: 'ventana' }, { a: 340, b: 440, tipo: 'ventana' }
  ]);
  pared('v', 960, 97, 573, GROSOR_EXT, [{ a: 332, b: 390, tipo: 'puerta' }]);   // entrada
  pared('h', 580, 33, 967, GROSOR_EXT);

  // Tabiques interiores
  pared('v', 620, 97, 310, GROSOR_INT, [{ a: 200, b: 262, tipo: 'puerta' }]);  // sala de reuniones
  pared('h', 310, 620, 953, GROSOR_INT);
  pared('v', 820, 310, 573, GROSOR_INT, [{ a: 355, b: 415, tipo: 'paso' }]);   // descanso / office
  pared('h', 435, 820, 953, GROSOR_INT, [{ a: 836, b: 886, tipo: 'puerta' }, { a: 904, b: 954, tipo: 'puerta' }]);
  pared('v', 888, 435, 573, GROSOR_INT);                                       // entre aseos

  // Pared de pizarra (cara interior del muro inferior de la zona de trabajo)
  var pizarra = new THREE.Mesh(new THREE.PlaneGeometry(X(618) - X(47), 2.3),
    new THREE.MeshStandardMaterial({ map: TEX_PIZARRA, roughness: 0.95 }));
  pizarra.position.set(X((47 + 618) / 2), 0.1 + 1.15, Z(580) - GROSOR_EXT / 2 - 0.005);
  pizarra.rotation.y = Math.PI;
  paredes.add(pizarra);

  // Columnas forradas de listones de madera (llegan al techo)
  [226, 426].forEach(function (x) {
    caja(paredes, 34 * S, ALTO, 34 * S, new THREE.MeshStandardMaterial({ map: TEX_LISTONES, roughness: 0.7 }), X(x + 17), 0, Z(98 + 17));
  });

  // Puertas (hojas abiertas)
  var matPuerta = mat(0xfafafa);
  function puerta(bisagraX, bisagraY, haciaX, haciaY) {
    var x0 = X(bisagraX), z0 = Z(bisagraY), x1 = X(haciaX), z1 = Z(haciaY);
    var largo = Math.hypot(x1 - x0, z1 - z0);
    var hoja = caja(paredes, largo, 2.05, 0.04, matPuerta, (x0 + x1) / 2, 0, (z0 + z1) / 2);
    hoja.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
    var tirador = caja(paredes, 0.03, 0.03, 0.12, mat(0x71717a, { metalness: 0.8, roughness: 0.3 }), x1 - (x1 - x0) * 0.08, 1.0, z1 - (z1 - z0) * 0.08, false);
    tirador.rotation.y = hoja.rotation.y;
  }
  puerta(620, 200, 682, 200);   // sala de reuniones
  puerta(955, 332, 895, 332);   // entrada
  puerta(836, 435, 836, 485);   // WC 1
  puerta(904, 435, 904, 485);   // WC 2

  /* =========================================================
     4. Mobiliario
     ========================================================= */
  var muebles = new THREE.Group();
  escena.add(muebles);

  var MADERA = mat(0xe3cba3, { roughness: 0.6 });
  var NEGRO = mat(0x18181b, { roughness: 0.5, metalness: 0.4 });
  var GRAFITO = mat(0x3f3f46);
  var BLANCO = mat(0xfafafa, { roughness: 0.4 });
  var AMARILLO_LUZ = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 0.9 });

  function mesa(x1, y1, x2, y2, tablero) {
    cajaPlano(muebles, x1, y1, x2, y2, 0.04, tablero || MADERA, 0.72);
    var w = (x2 - x1) * S, d = (y2 - y1) * S, cx = X((x1 + x2) / 2), cz = Z((y1 + y2) / 2);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) {
      caja(muebles, 0.04, 0.72, 0.04, NEGRO, cx + p[0] * (w / 2 - 0.05), 0, cz + p[1] * (d / 2 - 0.05));
    });
  }

  // Silla de oficina: mira hacia +z con giro 0
  function silla(px, py, giro, color) {
    var g = new THREE.Group();
    var tapizado = mat(color || 0x27272a);
    caja(g, 0.46, 0.07, 0.46, tapizado, 0, 0.44, 0);
    caja(g, 0.44, 0.5, 0.05, tapizado, 0, 0.55, -0.22);
    cilindro(g, 0.025, 0.025, 0.4, NEGRO, 0, 0.05, 0);
    cilindro(g, 0.26, 0.26, 0.04, NEGRO, 0, 0.03, 0, 5);
    g.position.set(X(px), 0, Z(py));
    g.rotation.y = giro || 0;
    muebles.add(g);
  }

  // Monitor: la pantalla mira hacia +z con giro 0
  function monitor(px, py, giro) {
    var g = new THREE.Group();
    caja(g, 0.56, 0.34, 0.03, NEGRO, 0, 0.9, 0);
    var pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x1e3a5f, emissive: 0x1d4ed8, emissiveIntensity: 0.35 }));
    pantalla.position.set(0, 1.07, 0.017);
    g.add(pantalla);
    caja(g, 0.04, 0.15, 0.04, NEGRO, 0, 0.76, -0.03);
    caja(g, 0.22, 0.015, 0.16, NEGRO, 0, 0.76, -0.03);
    g.position.set(X(px), 0, Z(py));
    g.rotation.y = giro || 0;
    muebles.add(g);
  }

  function planta(px, py, alto) {
    var g = new THREE.Group();
    cilindro(g, 0.15, 0.11, 0.32, BLANCO, 0, 0, 0);
    var hoja = mat(0x2f7d3a, { roughness: 0.9 });
    for (var i = 0; i < 7; i++) {
      var c = new THREE.Mesh(new THREE.ConeGeometry(0.06, (alto || 0.9) * (0.7 + (i % 3) * 0.15), 6), hoja);
      var a = i / 7 * Math.PI * 2;
      c.position.set(Math.cos(a) * 0.06, 0.32 + (alto || 0.9) * 0.4, Math.sin(a) * 0.06);
      c.rotation.set(Math.sin(a) * 0.35, 0, Math.cos(a) * 0.35);
      c.castShadow = true;
      g.add(c);
    }
    g.position.set(X(px), 0, Z(py));
    muebles.add(g);
  }

  /* --- Zona de trabajo --- */
  // Encimera corrida bajo las ventanas del fondo
  cajaPlano(muebles, 50, 130, 90, 460, 0.04, mat(0x52525b), 0.72);
  cajaPlano(muebles, 50, 130, 90, 135, 0.72, GRAFITO);
  cajaPlano(muebles, 50, 455, 90, 460, 0.72, GRAFITO);

  // Mesa de los dos socios con doble monitor cada uno
  mesa(210, 250, 430, 360);
  monitor(262, 300, Math.PI); monitor(318, 300, Math.PI);   // puesto 1 (sentado arriba)
  monitor(328, 312, 0);       monitor(384, 312, 0);         // puesto 2 (sentado abajo)
  silla(290, 228, 0);
  silla(356, 382, Math.PI);

  // Mesa auxiliar
  mesa(470, 200, 580, 270);
  silla(525, 182, 0);

  // Armario rack con luces
  cajaPlano(muebles, 555, 495, 610, 565, 1.25, mat(0x27272a, { metalness: 0.5, roughness: 0.4 }));
  for (var r = 0; r < 5; r++) {
    caja(muebles, 0.4, 0.025, 0.01, AMARILLO_LUZ, X(582.5), 0.3 + r * 0.18, Z(495) - 0.006, false);
  }

  planta(590, 128, 1.1);
  planta(60, 520, 0.8);

  /* --- Sala de reuniones --- */
  mesa(720, 150, 870, 230, BLANCO);
  silla(755, 132, 0, 0x7c4a2d); silla(835, 132, 0, 0x7c4a2d);
  silla(755, 248, Math.PI, 0x7c4a2d); silla(835, 248, Math.PI, 0x7c4a2d);
  cajaPlano(muebles, 930, 110, 950, 180, 1.0, BLANCO);   // estantería
  caja(muebles, 0.8, 0.28, 0.22, BLANCO, X(800), 2.25, Z(95) + 0.12);   // aire acondicionado
  planta(935, 285, 0.7);

  /* --- Zona de descanso --- */
  // Estantería de cubos que separa de la zona de trabajo
  (function () {
    var x1 = 604, x2 = 638, y1 = 330, y2 = 480, alto = 1.45, filas = 4, cols = 4;
    var tabla = 0.03, w = (x2 - x1) * S, cx = X((x1 + x2) / 2);
    for (var f = 0; f <= filas; f++) cajaPlano(muebles, x1, y1, x2, y2, tabla, GRAFITO, f * (alto - tabla) / filas);
    for (var c = 0; c <= cols; c++) caja(muebles, w, alto, tabla, GRAFITO, cx, 0, Z(y1) + c * ((y2 - y1) * S - tabla) / cols + tabla / 2);
    var cesta = mat(0xc8a165, { roughness: 1 });
    [[0, 0], [1, 2], [2, 1], [3, 3], [0, 3]].forEach(function (p) {
      var celda = (y2 - y1) * S / cols;
      caja(muebles, w * 0.8, alto / filas * 0.7, celda * 0.75, cesta, cx, p[0] * (alto / filas) + tabla, Z(y1) + celda * (p[1] + 0.5));
    });
  })();

  // Sofá
  var tela = mat(0x374151, { roughness: 1 });
  cajaPlano(muebles, 650, 520, 800, 565, 0.42, tela);
  cajaPlano(muebles, 650, 552, 800, 568, 0.82, tela);
  cajaPlano(muebles, 650, 520, 662, 568, 0.6, tela);
  cajaPlano(muebles, 788, 520, 800, 568, 0.6, tela);
  caja(muebles, 0.32, 0.3, 0.1, mat(0xf59e0b), X(690), 0.45, Z(545));   // cojín
  caja(muebles, 0.32, 0.3, 0.1, mat(0x84cc16), X(765), 0.45, Z(545));

  // Mesita redonda y sillas "acapulco"
  cilindro(muebles, 0.2, 0.2, 0.04, MADERA, X(725), 0.42, Z(490));
  cilindro(muebles, 0.03, 0.03, 0.42, NEGRO, X(725), 0, Z(490));
  [[672, 440, 0.6], [778, 440, -0.6]].forEach(function (s) {
    var aro = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 10, 40), NEGRO);
    aro.position.set(X(s[0]), 0.62, Z(s[1]));
    aro.rotation.set(-1.1, s[2], 0);
    aro.castShadow = true;
    muebles.add(aro);
    var asiento = new THREE.Mesh(new THREE.CircleGeometry(0.3, 32), mat(0x27272a, { side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
    asiento.position.copy(aro.position); asiento.rotation.copy(aro.rotation);
    muebles.add(asiento);
    [0, 2.1, 4.2].forEach(function (a) {
      cilindro(muebles, 0.012, 0.012, 0.5, NEGRO, X(s[0]) + Math.cos(a) * 0.2, 0, Z(s[1]) + Math.sin(a) * 0.2, 6);
    });
  });
  caja(muebles, 0.8, 0.28, 0.22, BLANCO, X(720), 2.25, Z(310) + 0.16);   // aire acondicionado
  planta(648, 345, 1.0);

  /* --- Office --- */
  cajaPlano(muebles, 828, 395, 898, 427, 0.9, mat(0x52525b));
  cajaPlano(muebles, 830, 402, 856, 422, 0.26, NEGRO, 0.9);            // microondas
  cajaPlano(muebles, 904, 392, 944, 430, 1.8, mat(0xa1a1aa, { metalness: 0.6, roughness: 0.35 }));   // nevera

  /* --- Aseos --- */
  [[855, 552], [923, 552]].forEach(function (p) {
    cilindro(muebles, 0.19, 0.16, 0.4, BLANCO, X(p[0]), 0, Z(p[1]));
    caja(muebles, 0.36, 0.38, 0.16, BLANCO, X(p[0]), 0.4, Z(p[1]) + 0.2);
    caja(muebles, 0.4, 0.12, 0.3, BLANCO, X(p[0]), 0.78, Z(445) + 0.18);   // lavabo
  });

  /* =========================================================
     5. Etiquetas de cada zona
     ========================================================= */
  var etiquetas = [];
  function etiqueta(texto, px, py, clase) {
    var div = document.createElement('div');
    div.className = 'etiqueta3d' + (clase ? ' ' + clase : '');
    div.textContent = texto;
    var obj = new THREE.CSS2DObject(div);
    obj.position.set(X(px), ALTO + 0.35, Z(py));
    escena.add(obj);
    etiquetas.push(obj);
  }
  etiqueta(L.zonas[0], 330, 420, 'etiqueta3d--trabajo');
  etiqueta(L.zonas[1], 795, 200, 'etiqueta3d--reuniones');
  etiqueta(L.zonas[2], 720, 440, 'etiqueta3d--descanso');
  etiqueta(L.zonas[3], 868, 380, 'etiqueta3d--office');
  etiqueta(L.zonas[4], 888, 515, 'etiqueta3d--office');
  etiqueta(L.zonas[5], 990, 361, 'etiqueta3d--entrada');
  etiqueta(L.zonas[6], 330, -120, 'etiqueta3d--calle');

  /* =========================================================
     6. Vistas, opciones y animación
     ========================================================= */
  var VISTAS = {
    general:   { pos: [ANCHO / 2 + 2, 8.5, FONDO + 5],      mira: [ANCHO / 2, 0, FONDO / 2 - 0.3] },
    trabajo:   { pos: [X(600), 2.0, Z(545)],                 mira: [X(170), 0.7, Z(210)] },
    reuniones: { pos: [X(945), 2.5, Z(298)],                 mira: [X(760), 0.5, Z(170)] },
    descanso:  { pos: [X(808), 2.3, Z(322)],                 mira: [X(690), 0.3, Z(515)] },
    planta:    { pos: [ANCHO / 2, 12.5, FONDO / 2 + 0.01],   mira: [ANCHO / 2, 0, FONDO / 2] }
  };

  var animacion = null;
  function irA(nombre, inmediato) {
    var v = VISTAS[nombre];
    var destinoPos = new THREE.Vector3().fromArray(v.pos);
    var destinoMira = new THREE.Vector3().fromArray(v.mira);
    if (inmediato) {
      camara.position.copy(destinoPos); controles.target.copy(destinoMira); controles.update();
      return;
    }
    animacion = { desdePos: camara.position.clone(), desdeMira: controles.target.clone(), aPos: destinoPos, aMira: destinoMira, inicio: performance.now(), duracion: 1100 };
  }

  document.querySelectorAll('.visor3d__vista').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.visor3d__vista').forEach(function (o) { o.classList.toggle('activa', o === b); });
      irA(b.dataset.vista);
    });
  });

  var opParedes = document.getElementById('op-paredes');
  var opEtiquetas = document.getElementById('op-etiquetas');
  var opGirar = document.getElementById('op-girar');
  function aplicarParedes() {
    var escala = opParedes.checked ? 0.4 : 1;
    paredes.scale.y = escala;
    etiquetas.forEach(function (e) { e.position.y = ALTO * escala + 0.45; });   // las etiquetas bajan con las paredes
  }
  opParedes.addEventListener('change', aplicarParedes);
  aplicarParedes();   // empieza en modo maqueta para ver el interior desde fuera
  opEtiquetas.addEventListener('change', function () { etiquetas.forEach(function (e) { e.visible = opEtiquetas.checked; }); });
  opGirar.addEventListener('change', function () { controles.autoRotate = opGirar.checked; });

  // Si el usuario toca los controles, se cancela la animación de cámara
  controles.addEventListener('start', function () { animacion = null; });

  function ajustarTamano() {
    var w = contenedor.clientWidth, h = contenedor.clientHeight;
    if (!w || !h) return;
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    render.setSize(w, h);
    renderEtiquetas.setSize(w, h);
  }
  new ResizeObserver(ajustarTamano).observe(contenedor);
  ajustarTamano();

  /* ---------- Modo ampliado: el visor se abre en una ventana emergente ----------
     Se mueve el visor completo (barra, lienzo y ayuda) dentro de un <dialog>.
     Al cerrarlo (×, Esc o clic fuera) vuelve a su sitio en la página. */
  var visor = contenedor.closest('.visor3d');
  var botonAmpliar = document.getElementById('visor3d-ampliar');

  // El lienzo puede recibir el foco: con él activo, las flechas del teclado mueven la vista
  contenedor.tabIndex = 0;
  contenedor.setAttribute('aria-label', L.modelo);
  if (controles.listenToKeyEvents) controles.listenToKeyEvents(contenedor);

  if (visor && botonAmpliar && typeof HTMLDialogElement === 'function') {
    var modal = document.createElement('dialog');
    modal.className = 'visor3d-modal';
    modal.setAttribute('aria-label', L.ampliada);
    modal.innerHTML = '<div class="visor3d-modal__cuerpo"></div>';
    document.body.appendChild(modal);

    // La × se coloca dentro de la barra de vistas para no gastar altura en otra barra
    var botonCerrar = document.createElement('button');
    botonCerrar.type = 'button';
    botonCerrar.className = 'visor3d-modal__cerrar';
    botonCerrar.setAttribute('aria-label', L.cerrar);
    botonCerrar.title = L.cerrarCorto;
    botonCerrar.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    botonCerrar.addEventListener('click', function () { cerrarAmpliado(); });
    var barra = visor.querySelector('.visor3d__barra');

    var cuerpo = modal.querySelector('.visor3d-modal__cuerpo');
    var huecoOriginal = document.createComment('posicion original del visor 3D');
    // El botón solo lleva icono: "ampliar" (flechas hacia fuera) o "reducir" (flechas hacia dentro)
    var ICONO_AMPLIAR = botonAmpliar.innerHTML;
    var ICONO_REDUCIR = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>';
    function iconoBoton(ampliado) {
      botonAmpliar.innerHTML = ampliado ? ICONO_REDUCIR : ICONO_AMPLIAR;
      botonAmpliar.setAttribute('aria-label', ampliado ? L.volver : L.ampliar);
      botonAmpliar.title = ampliado ? L.reducirCorto : L.ampliarCorto;
    }

    function abrirAmpliado() {
      visor.parentNode.insertBefore(huecoOriginal, visor);
      cuerpo.appendChild(visor);
      barra.appendChild(botonCerrar);
      visor.classList.add('visor3d--ampliado');
      iconoBoton(true);
      modal.showModal();
      document.documentElement.classList.add('visor-abierto');
      contenedor.focus({ preventScroll: true });   // el foco pasa al modelo 3D
    }

    // Devuelve el visor a su sitio. Es seguro llamarla varias veces.
    function alCerrar() {
      if (!huecoOriginal.parentNode) return;   // ya estaba en su sitio
      huecoOriginal.parentNode.insertBefore(visor, huecoOriginal);
      huecoOriginal.remove();
      botonCerrar.remove();
      visor.classList.remove('visor3d--ampliado');
      iconoBoton(false);
      document.documentElement.classList.remove('visor-abierto');
      botonAmpliar.focus({ preventScroll: true });
    }

    // Cierra la ventana y recoloca el visor en el momento, sin esperar al evento "close"
    function cerrarAmpliado() {
      if (modal.open) modal.close();
      alCerrar();
    }

    botonAmpliar.addEventListener('click', function () {
      if (modal.open) cerrarAmpliado(); else abrirAmpliado();
    });
    modal.addEventListener('click', function (e) { if (e.target === modal) cerrarAmpliado(); });   // clic en el fondo
    modal.addEventListener('cancel', function (e) { e.preventDefault(); cerrarAmpliado(); });       // tecla Esc
    modal.addEventListener('close', alCerrar);   // por si el navegador la cierra por otra vía
  } else if (botonAmpliar) {
    botonAmpliar.hidden = true;   // navegador sin soporte de <dialog>
  }

  function suavizar(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function bucle(ahora) {
    requestAnimationFrame(bucle);
    if (animacion) {
      var t = Math.min((ahora - animacion.inicio) / animacion.duracion, 1), k = suavizar(t);
      camara.position.lerpVectors(animacion.desdePos, animacion.aPos, k);
      controles.target.lerpVectors(animacion.desdeMira, animacion.aMira, k);
      if (t === 1) animacion = null;
    }
    controles.update();
    render.render(escena, camara);
    renderEtiquetas.render(escena, camara);
  }

  irA('general', true);
  estado.remove();
  requestAnimationFrame(bucle);
})();
