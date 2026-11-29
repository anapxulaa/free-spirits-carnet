# Carnet de Paciente — Free Spirits Wellness Center

Generador de carnets: subes tu foto, llenas tus datos, marcas tus fechas del tour y guardas el carnet como imagen en tu galería. Todo corre en el navegador; ninguna foto sale del teléfono.

Hecho por **Ana Pau Galindo** · [Instagram](https://www.instagram.com/anapxula) · [Twitter](https://twitter.com/p4uchix)

## Estructura

```
index.html            Marcado de la página
css/styles.css        Todos los estilos
js/main.js            Punto de entrada: conecta los módulos
build.py              Genera la versión de un solo archivo
js/utils.js           Utilidades ($, slugify, medir texto, cargar scripts)
js/ui.js              Toast y aviso de errores de la foto
js/photo-loader.js    Abre la foto: JPG/PNG/WebP, HEIC de iPhone, fotos enormes
js/photo-slot.js      Recuadro de la foto en el carnet (zoom y arrastre)
js/photo-upload.js    Zona de subida (toque, arrastrar y soltar, quitar)
js/fields.js          Nombre, edades, diagnóstico, peso, estatura + chips
js/folio.js           Folio aleatorio y código de barras
js/tour-data.js       ← Fechas del tour (edita aquí para agregar o corregir)
js/tour.js            Selector de fechas por país
js/render.js          Dibuja el carnet final en 1600 × 1000 px
js/save.js            Guardar en Fotos / menú de compartir
```

## Probarlo en tu compu

Doble clic en `index.html`. **Importante:** tiene que estar junto a sus carpetas `css/` y `js/`; si lo abres solo (o desde la vista previa del zip), la página sale sin diseño. Descomprime primero.

## Versión de un solo archivo

`carnet-de-paciente.html` trae todo adentro (estilos y código), así que funciona aunque lo muevas solo. Si editas algo en `css/` o `js/`, regénérala con:

```bash
python3 build.py
```

## Publicarlo en GitHub Pages

### Opción A · Sin terminal (desde el navegador)

1. Entra a <https://github.com/new>, ponle nombre al repositorio (p. ej. `carnet-free-spirits`), déjalo **Public** y crea el repositorio.
2. En el repositorio vacío, haz clic en **uploading an existing file**.
3. Arrastra **el contenido** de la carpeta (`index.html`, `README.md`, `.nojekyll` y las carpetas `css` y `js`), no la carpeta en sí. `index.html` tiene que quedar en la raíz.
   - Si tu sistema oculta `.nojekyll`, no pasa nada: es opcional.
4. Escribe un mensaje (p. ej. «Primera versión») y presiona **Commit changes**.
5. Ve a **Settings → Pages**. En *Build and deployment* elige **Source: Deploy from a branch**, rama **main**, carpeta **/ (root)**, y **Save**.
6. Espera 1–2 minutos y recarga esa página: aparece tu enlace, algo como `https://TU-USUARIO.github.io/carnet-free-spirits/`.

### Opción B · Con git

```bash
cd carnet
git init
git add .
git commit -m "Carnet de paciente: versión modular"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/carnet-free-spirits.git
git push -u origin main
```

Después activa Pages igual que en el paso 5 de la opción A.

### Actualizar después

- Desde el navegador: abre el archivo en GitHub → ícono de lápiz → edita → **Commit changes**. O **Add file → Upload files** para reemplazar varios.
- Con git: `git add . && git commit -m "cambio" && git push`.

GitHub Pages se actualiza solo en uno o dos minutos. Si no ves el cambio en el teléfono, recarga o abre en ventana privada (caché).

## Notas

- Necesita HTTPS para el botón de compartir/guardar en Fotos; GitHub Pages ya lo da.
- El conversor HEIC (`heic2any`) se descarga sólo si una foto de iPhone no se puede abrir de forma nativa.
