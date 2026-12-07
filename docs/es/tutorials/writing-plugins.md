---
source: 59fa89d5418e
---

# Cómo escribir plugins

Un plugin es una página web que dibuja un tipo de elemento de diapositiva. Parallax muestra la página en un marco aislado, le pasa la configuración del elemento y guarda la configuración que la página cambia. El plugin se guarda en un repositorio público de GitHub; Parallax importa una versión a partir de una etiqueta, y un administrador la revisa antes de que aparezca en la [galería](https://parallax-presentations.com/plugins).

Empieza con la [plantilla de plugin](https://github.com/jbirky/parallax-plugin-template): elige **Use this template**, y en el primer push tu nuevo repositorio le pone su propio nombre al plugin. Incluye un ejemplo que funciona, una compilación sin dependencias, pruebas y `npm run check`, que aplica las reglas de esta página. [Exoplanet plot](https://github.com/jbirky/parallax-exoplanets) es un plugin más grande hecho de la misma forma.

## El repositorio

En la etiqueta que publicas, el repositorio contiene:

```
parallax-plugin.json   el manifiesto
README.md              se muestra en la página del plugin en la galería
dist/
  sandbox.html         la página del elemento
  icon.svg             opcional: un .svg o .png
```

Haz commit de los archivos compilados en `dist/`. Parallax importa lo que hay en el repositorio en esa etiqueta, comprueba cada archivo con el commit y nunca compila ni ejecuta nada ahí. Una versión puede tener como máximo 40 archivos en `dist/`, 2 MB en total y 1 MB cada uno, y ningún enlace simbólico.

## El manifiesto

```json
{
  "id": "io.github.you.orbits",
  "name": "Orbits",
  "version": "1.0.0",
  "description": "Kepler orbits you can drag, with the areas swept out in equal times.",
  "license": "MIT",
  "author": { "name": "Your Name", "url": "https://github.com/you" },
  "homepage": "https://github.com/you/parallax-orbits",
  "sandbox": "./sandbox.html",
  "icon": "./icon.svg",
  "categories": ["physics", "astronomy"],
  "keywords": ["Kepler", "orbits"],
  "permissions": [],
  "contributes": {
    "elementTypes": [
      {
        "type": "kepler-orbits",
        "label": "Kepler orbits",
        "defaultSize": { "width": 640, "height": 420 },
        "defaultData": { "eccentricity": 0.5 }
      }
    ]
  }
}
```

| Campo | Regla |
| --- | --- |
| `id` | DNS inverso en minúsculas, como `io.github.you.orbits`. Las presentaciones encuentran un plugin por su id, así que no puede cambiar una vez que tu repositorio lo usó, y ningún otro repositorio puede tomarlo. Los ids que empiezan con `com.parallax.` están reservados para Parallax. |
| `version` | Semver, igual que la etiqueta: la etiqueta `v1.2.0` o `1.2.0` requiere `"version": "1.2.0"` |
| `name`, `description` | Obligatorios, como máximo 60 y 300 caracteres |
| `license` | Obligatorio: un id de SPDX, como `MIT` |
| `sandbox` | Obligatorio: la página, un archivo `.html` en `dist/` |
| `icon` | Opcional: un `.svg` o `.png` en `dist/`, que se muestra en la galería |
| `homepage`, `author` | Opcionales; los enlaces deben ser `https` |
| `categories` | Opcional, como máximo 3 de: math, physics, chemistry, biology, astronomy, data, computer science, teaching, other |
| `keywords` | Opcional, como máximo 10, cada una de 30 caracteres como máximo; la búsqueda de la galería las lee |
| `permissions` | Los hosts a los que la página puede acceder, cada uno como `network:<host>`, como `network:cdn.jsdelivr.net` o `network:*.example.org`. Como máximo 20. |
| `contributes.elementTypes` | De 1 a 10 tipos de elemento. `type` usa letras minúsculas, dígitos y guiones, como máximo 40, y no puede ser uno que ya use otro plugin. `label` es obligatorio, como máximo 60 caracteres. `defaultSize` va de 20 a 4,000 píxeles en cada dirección. `defaultData`, de 64 KB como máximo, es la configuración con la que empieza un elemento nuevo. |

Los plugins de la comunidad no pueden tener `main`, un script que se ejecutaría dentro del propio editor, ni las contribuciones que lo necesitan (`toolbarItems`, `propertyPanels`, `exportHooks`, `dataProcessors`). Una importación que los tenga se rechaza, indicando la regla que incumple.

## La página

`sandbox.html` es una sola página autónoma. Parallax la escribe directamente en el marco, así que los enlaces a otros archivos de `dist/` no llevan a ningún lado. Pon los scripts, estilos y datos en la página, o carga bibliotecas desde un host que incluya tu lista de `permissions`.

El marco tiene el tamaño del elemento, así que ajusta la página a `window.innerWidth` y `window.innerHeight` y vuelve a dibujar en `resize`. Deja el fondo de la página transparente para que se vea la diapositiva, u ofrece una opción para cambiarlo.

En el editor, el elemento recibe clics y el paso del cursor solo mientras está seleccionado. Al presentar la presentación, siempre los recibe.

## Comunicarse con Parallax

Parallax agrega `window.parallax` a la página antes de que se ejecuten los scripts de la propia página.

| Llamada | Qué hace |
| --- | --- |
| `parallax.data` | La configuración del elemento: una copia, que empieza a partir de `defaultData` |
| `parallax.onDataChanged(fn)` | Llama a `fn` con la configuración cuando cambia: cuando el editor la envía por primera vez, después de **Deshacer** o cuando alguien que edita contigo la cambia |
| `parallax.updateData(patch)` | Combina `patch` con la configuración. En el editor, el cambio se guarda y se puede deshacer. En una presentación en curso, dura lo que dura la charla. |
| `parallax.width`, `parallax.height`, `parallax.onResize(fn)` | El tamaño del elemento |
| `parallax.datasets` | Los conjuntos de datos de la presentación: `list()`, `schema(name)`, `query(name, { columns, limit, offset })` y `load(name)`, como se describe en [Conjuntos de datos en vivo](./live-datasets.md#datasets-in-html-p5-and-plugin-elements) |
| `parallax.fetch(url, options)` | `fetch`, para los hosts que incluye tu lista de `permissions` |
| `parallax.reportError(message)` | Escribe el mensaje en la consola del editor |

En el editor, `parallax.data` está vacío hasta que el editor envía la configuración, un momento después de que carga la página. Dibuja a partir de ella, y de nuevo cada vez que cambie:

```js
function draw(settings) {
  // …
}
draw(parallax.data)
parallax.onDataChanged(draw)
```

Una presentación en curso solo incluye los conjuntos de datos que nombran sus elementos. El nombre de un conjunto de datos en la configuración de un elemento cuenta, así que guarda en los datos del elemento el nombre que eligió la persona, ya que `parallax.datasets.query` lo necesita.

## A qué puede acceder la página

La página se ejecuta en un entorno aislado con un origen propio. No puede leer cookies ni el resto de Parallax, y `localStorage` genera un error, así que guarda lo que deba conservarse en la configuración del elemento.

Solo puede cargar y obtener recursos de los hosts que incluye su lista de `permissions`, por `https`. Los scripts y estilos en línea y las direcciones `data:` y `blob:` funcionan; todo lo demás se bloquea, incluidas las imágenes y fuentes de otros sitios. Un plugin que no incluye ningún host funciona sin conexión y en las presentaciones exportadas.

## Probarlo

Abre `dist/sandbox.html` por sí solo en un navegador. `window.parallax` no existe ahí, así que empieza con tus valores predeterminados cuando falte, como hace Exoplanet plot. Prueba lo que puedas como funciones simples; las pruebas de Exoplanet plot también comprueban `dist/` con sus fuentes y el manifiesto con estas reglas.

## Publicar

1. Etiqueta el commit con la versión, como `v1.0.0`, y haz push de la etiqueta.
2. En el editor, abre **Plugins › Explorar plugins… › Publicar**. Pega la dirección del repositorio, elige **Buscar**, selecciona la etiqueta y elige **Importar**. Si el plugin incumple una regla, la importación se rechaza y se listan todas las reglas que incumple.
3. Un administrador revisa la versión. Ve su commit, los hosts a los que puede acceder, sus archivos, los cambios desde su última versión aprobada y el plugin funcionando con su configuración predeterminada. **Tus importaciones**, en **Publicar**, muestra su estado y cualquier nota que te dejen.

Una vez que se aprueba una versión, el plugin aparece en la galería y en **Explorar**.

## Nuevas versiones

Cambia la versión en `parallax-plugin.json`, compila, haz commit, etiqueta y haz push de la etiqueta. Cada noche, Parallax busca nuevas etiquetas de versión en los repositorios de los plugins publicados y las importa para revisión; para que se revise una antes, impórtala tú mismo en **Publicar**.

Las presentaciones conservan la versión con la que se insertaron sus elementos. Cuando se aprueba una más reciente, el editor se la ofrece a quien abra una presentación que use el plugin, así que asegúrate de que la siguiente versión pueda leer la configuración de la anterior: agrega configuraciones nuevas con valores predeterminados en lugar de cambiar el nombre de las anteriores.
