# NexoDatos · Web corporativa (Supuesto para asignatura IPE)

*Hacemos florecer tus datos.*

Web de NexoDatos, empresa de Málaga especializada en migración, desarrollo y mantenimiento de bases de datos para PYMES.
Proyecto de empresa de **Pablo León Cabezas** y **Andrés Rosado Peinado**.

> [!NOTE]
> **Uso de inteligencia artificial.** La idea de la empresa y de esta web es original nuestra, pero la web se ha desarrollado en gran medida con ayuda de herramientas de IA:
>
> | Parte | Autoría |
> |---|---|
> | **HTML** | Hecho a mano |
> | **CSS** | Parcialmente con IA |
> | **JavaScript** | Prácticamente íntegro con IA |
>
> NexoDatos es una empresa ficticia creada como proyecto académico de 2º DAM.

## Estructura del proyecto

```
├── index.html              Página principal (punto de entrada)
├── 404.html                Página de error (GitHub Pages la muestra si una dirección no existe)
│
├── paginas/                Resto de páginas de la web
│   ├── empleo.html         Trabaja con nosotros (envío de CV)
│   ├── test.html           Test "¿Qué necesita tu empresa?" (basado en nuestro Google Form)
│   ├── privacidad.html     Política de privacidad
│   ├── aviso-legal.html    Aviso legal
│   └── oficina-3d.html     Recorrido 3D interactivo de la oficina (three.js, necesita internet)
│
├── en/                     Versión en inglés: la misma estructura (index.html + paginas/)
│
├── css/
│   ├── general.css         Común a TODAS las páginas: colores (:root), modo oscuro, cabecera, menú, pie…
│   ├── chatbot.css         Asistente virtual "Biz" (también en todas las páginas)
│   ├── inicio.css          Solo index.html
│   ├── empleo.css          Solo paginas/empleo.html
│   ├── test.css            Solo paginas/test.html
│   ├── legal.css           paginas/privacidad.html y paginas/aviso-legal.html
│   ├── oficina-3d.css      paginas/oficina-3d.html
│   └── error404.css        404.html
│
├── js/                     (todos detectan el idioma de la página y muestran sus textos en español o inglés)
│   ├── main.js             Modo oscuro, animaciones, menú, ficha del equipo, visor de imágenes y formularios
│   ├── test.js             Preguntas, puntuación y resultado del test
│   ├── cookies.js          Banner y gestión de cookies (bloquea lo externo hasta dar permiso)
│   ├── chatbot.js          Asistente virtual "Biz"
│   └── oficina-3d.js       Modelo 3D de la oficina (mismas coordenadas que imagenes/plano-local.svg)
│
├── imagenes/               Fotos, logotipos y planos
│   ├── logotipo.jpg            Símbolo de la biznaga (2000×2000): icono en móviles
│   ├── logotipo-completo.jpg   Símbolo + nombre + eslogan (3000×1000): vista previa al compartir
│   ├── pablo.jpg
│   └── andres.jpg
│
└── README.md               Este archivo
```

## Cómo verla

Abre `index.html` con doble clic en el navegador. No necesita instalar nada.

## Publicarla en GitHub Pages

Dirección final: **https://pablolca.github.io/nexodatos/**

1. Entra en <https://github.com/new>, pon como nombre del repositorio **`nexodatos`**, márcalo como **Public** y pulsa **Create repository**.
2. En el repositorio vacío, pulsa **uploading an existing file**.
3. Arrastra a la ventana **todo el contenido** de la carpeta `PaginaWebIPE` (no la carpeta en sí): `index.html`, `.nojekyll`, `README.md` y las carpetas `css`, `js`, `imagenes` y `paginas`. La carpeta `documentacion` no hace falta.
   > El archivo `.nojekyll` está oculto en Windows: actívalo en el Explorador con *Vista → Mostrar → Elementos ocultos*.
4. Pulsa **Commit changes**.
5. Ve a **Settings → Pages**, en *Branch* elige **main** y la carpeta **/(root)**, y pulsa **Save**.
6. En uno o dos minutos la web estará en la dirección de arriba, con HTTPS. Para actualizarla, vuelve a subir los archivos cambiados.

Si usas otro nombre de repositorio, cambia también `pablolca.github.io/nexodatos` en las etiquetas `og:url` y `og:image` de cada página.

## Cambios habituales

| Quiero cambiar…                    | Dónde                                                                 |
| ---------------------------------- | --------------------------------------------------------------------- |
| Los colores                        | `css/general.css`, variables de `:root`                               |
| Los colores del modo oscuro        | `css/general.css`, bloque `:root[data-tema="oscuro"]`                 |
| Las preguntas o la puntuación del test | `js/test.js`, `PREGUNTAS` y `SERVICIOS` (en español e inglés)     |
| Un texto en inglés                 | La misma página dentro de `en/` (los textos de los scripts están en cada `.js`) |
| Una página nueva                   | Crearla en `paginas/` y su traducción en `en/paginas/`, con el botón de idioma apuntando a la otra |
| La cabecera, el menú o el pie      | `css/general.css`                                                     |
| El aspecto de una página concreta  | Su CSS propio: `inicio.css`, `empleo.css` o `legal.css`               |
| El aspecto del chatbot             | `css/chatbot.css`                                                     |
| La dirección del local             | `index.html`, sección `UBICACIÓN`, y los datos de las páginas legales |
| El mapa                            | `index.html`, pegar el `<iframe>` de Google Maps en el hueco del mapa |
| Los planos del local               | Guardarlos en `imagenes/` y seguir el comentario de `PLANOS DEL LOCAL` |
| Teléfono y email                   | `index.html` (ubicación) y páginas legales                            |
| Departamentos de empleo abiertos   | `paginas/empleo.html`, clase `departamento__estado--abierto`          |
| Lo que sabe el chatbot             | `js/chatbot.js`, `INFO_EMPRESA` y `RESPUESTAS_LOCALES`                |
| Añadir algo que use cookies (analítica, vídeos…) | Seguir los pasos del comentario inicial de `js/cookies.js` y añadirlo a la tabla de la política de privacidad |

## Activar la IA del chatbot

El asistente funciona con respuestas preparadas. Para que use IA (Pollinations.ai, gratis):

1. Crea una cuenta en <https://enter.pollinations.ai>.
2. Crea una clave **publicable** (empieza por `pk_`).
3. Pégala en `API_KEY`, al principio de `js/chatbot.js`.

## Pendiente

- [ ] Dirección, NIF y teléfono de la empresa
- [x] Dirección y mapa del local (calle Comedias, 29008 Málaga)
- [x] Plano orientativo del local (`imagenes/plano-local.svg`, recreado a partir de las fotos del anuncio)
- [ ] Conectar los formularios a un servicio de envío (por ejemplo, Formspree)
- [ ] Revisar los textos legales antes de publicar
