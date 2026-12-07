---
source: 379ea84bf506
---

# Conjuntos de datos en vivo

Un conjunto de datos en vivo viene de una dirección web o de una consulta TAP, no de un archivo que subes. Parallax lo descarga cuando lo creas y de nuevo según la frecuencia que elijas, así que una presentación que lo usa se mantiene al día con los datos. Cada vez que los datos cambian, Parallax guarda la nueva versión; se conservan las últimas cinco y las que una presentación tenga fijadas.

Los conjuntos de datos llegan a las diapositivas a través de las líneas de datos de un gráfico (consulta [Gráficos](./graphs.md#plotting-data)), de los elementos HTML, p5 y de plugins, con `parallax.datasets` (consulta [más abajo](#datasets-in-html-p5-and-plugin-elements)), y del propio código de los plugins, con `ctx.datasets.query("name")`. Ábrelos desde el botón **Datos** en la parte superior del editor.

## Crear uno

En la ventana Conjuntos de datos, elige **Agregar** y luego **Desde una URL** o **Desde una consulta TAP**.

| Origen | Qué indicar |
| --- | --- |
| **URL** | La dirección de un archivo CSV, TSV o JSON. Una hoja de Google funciona con su enlace CSV publicado. Para un JSON cuyas filas están dentro de otro campo, indica dónde: `data.items`. |
| **Consulta TAP** | Un servicio TAP y una consulta ADQL. NASA Exoplanet Archive, Gaia, IRSA, SIMBAD y VizieR ya vienen configurados; cualquier otro servicio TAP también funciona. |

Elige **Probar** para descargarlo una vez y ver sus columnas y primeras filas. Cuando el origen rechaza la solicitud, ves el motivo con sus propias palabras, como `ORA-00904: 'NOSUCHCOL': invalid identifier` de un servicio TAP.

Luego ponle un nombre y elige con qué frecuencia se actualiza: cada hora, cada día, cada semana o solo cuando presiones **Actualizar**. Una **columna clave**, como el nombre de un planeta, es opcional: si la hay, los datos que llegan en otro orden no se cuentan como un cambio.

Un origen que requiere una clave acepta un encabezado, escrito como `Name: value` (por ejemplo, `X-API-Key: abc123`). Se guarda cifrado y no se vuelve a mostrar.

### Un ejemplo: todos los exoplanetas con masa

Desde una consulta TAP, con NASA Exoplanet Archive:

```sql
select pl_name, pl_orbper, pl_bmasse, pl_bmassprov, discoverymethod, disc_year
from pscomppars
where pl_orbper is not null and pl_bmasse is not null
```

Usa `pscomppars`, que tiene una fila por planeta; `ps` tiene una por planeta y por artículo. Haz que `pl_name` sea la columna clave.

### Otro: las estrellas a menos de 50 pársecs

Desde una consulta TAP, con Gaia:

```sql
select round(parallax, 3) as parallax, round(phot_g_mean_mag, 3) as phot_g_mean_mag, round(bp_rp, 3) as bp_rp
from gaiadr3.gaia_source
where parallax > 20 and parallax_over_error > 10 and ruwe < 1.4
  and phot_bp_mean_flux_over_error > 20 and phot_rp_mean_flux_over_error > 20
  and phot_bp_rp_excess_factor > 1.0 + 0.015 * bp_rp * bp_rp
  and phot_bp_rp_excess_factor < 1.3 + 0.06 * bp_rp * bp_rp
order by source_id
```

Un paralaje mayor que 20 milisegundos de arco equivale a una distancia menor que 50 pársecs; las demás condiciones conservan las estrellas cuyo paralaje y color son confiables. Llegan unas 28 000 en pocos segundos. Sin columna clave, `order by source_id` mantiene una respuesta sin cambios en el mismo orden, así que una actualización que no encuentra nada nuevo no se cuenta como un cambio.

Para un diagrama HR, agrega dos columnas (consulta [Pasos](#steps-shaping-the-data)): `M_G = phot_g_mean_mag + 5 * log(parallax) - 10`, la magnitud absoluta, y luego `luminosity = 10^(0.4 * (4.67 - M_G))`, el brillo de la estrella en la banda G de Gaia en relación con el del Sol. Grafica `bp_rp` en el eje horizontal y `luminosity` en el vertical con escala logarítmica, para que las estrellas más brillantes queden más arriba.

## Actualización

Un conjunto de datos en vivo se actualiza según su frecuencia mientras alguna presentación lo use (está vinculado a la presentación). Los demás esperan hasta que presiones **Actualizar**, lo que puedes hacer una vez por minuto.

Cuando una descarga falla, el conjunto de datos conserva la versión que tenía, muestra el error y vuelve a intentarlo a los 15 minutos, luego a los 30, y así sucesivamente, nunca más tarde que su frecuencia. Tras 10 fallos seguidos, se detiene hasta que presiones **Actualizar**.

## Versiones y fijación

La pestaña **Versiones** muestra las versiones guardadas y las descargas recientes. **Fijar para esta presentación** mantiene la presentación en una versión, sin importar lo que traigan las descargas posteriores, algo útil para una charla que ya ensayaste. **Dejar de fijar** vuelve a seguir la más reciente. La fijación es por presentación: las demás presentaciones conservan la suya.

## Pasos: dar forma a los datos

La pestaña **Pasos** da forma a cualquier conjunto de datos, en vivo o subido, antes de que llegue a las diapositivas. Los pasos se aplican en orden en cada lectura, así que siguen a cada actualización y también se aplican a una versión fijada. La tabla de abajo muestra lo que reciben las diapositivas mientras editas.

| Paso | Qué hace |
| --- | --- |
| **Conservar filas** | Conserva las filas para las que una expresión es verdadera: `pl_bmasse > 10 and disc_year >= 2000` |
| **Agregar una columna** | Una nueva columna a partir de una expresión: `mass_mj = pl_bmasse / 317.83` |
| **Conservar columnas** | Solo las columnas que indiques, en ese orden |
| **Cambiar nombre de una columna** | Le da un nuevo nombre a una columna |
| **Ordenar** | Ordena las filas según una columna; los valores faltantes van al final |
| **Agrupar y contar** | Una fila por grupo, con `count`, `sum(…)`, `mean(…)`, `min(…)`, `max(…)` o `median(…)`; agrega `as name` para darle nombre al resultado |
| **Intervalos de histograma** | Cuenta valores en intervalos uniformes o logarítmicos, incluidos los vacíos |
| **Intervalos 2D** | Cuenta pares de valores en una cuadrícula de intervalos, para un gráfico de densidad de un conjunto de datos grande |
| **Unir otro conjunto de datos** | Agrega columnas de otro de tus conjuntos de datos donde una columna coincide |
| **Primeras filas** | Conserva solo las primeras filas |

Las expresiones usan las funciones y constantes de la herramienta Gráfico: `sqrt`, `exp`, `ln` (natural), `log` (base 10), `log2`, `sin`, `abs`, `round`, `min`, `max`, `mod`, `pi`, `e` y más, además de `if(condition, a, b)`, `isnull(x)` y `coalesce(x, y)`. El texto va entre comillas: `discoverymethod == "Transit"`.

A diferencia de un gráfico, aquí un nombre es un nombre de columna completo, así que escribe `*` entre dos nombres: `a * b`. Un número justo antes de un nombre igual lo multiplica, como en `2pi`. Pon entre acentos graves una columna cuyo nombre tenga espacios o símbolos: `` `mass (kg)` * 1000 ``. Un valor faltante sigue faltando: `pl_bmasse * 2` queda vacío donde `pl_bmasse` lo está.

Si una actualización elimina una columna que usa un paso, al leer el conjunto de datos se indica qué paso falló y por qué, y la última versión válida se mantiene.

## Datos en las presentaciones

Una presentación lleva consigo los datos que leen sus diapositivas: enlaces para compartir, sesiones en vivo, Presentar, archivos HTML exportados y presentaciones publicadas en GitHub o Zenodo. Funciona sin conexión y nunca espera al origen.

| Dónde | Qué datos |
| --- | --- |
| Enlaces para compartir y sesiones en vivo | La versión que fija la presentación, o la más reciente, cuando alguien abre la página |
| Archivos HTML exportados, GitHub y Zenodo | Los datos tal como estaban cuando exportaste o publicaste |
| PDF | Gráficos dibujados con los datos que tiene el editor |

Un gráfico lleva solo las columnas que grafica, hasta 200 000 filas de un conjunto de datos. Todas las personas que abren un enlace para compartir descargan los datos que contiene, así que reduce los conjuntos de datos grandes con **Pasos** (conserva las columnas y filas que necesita la diapositiva, o agrúpalas en intervalos) antes de compartir.

## Conjuntos de datos en elementos HTML, p5 y de plugins

Los HTML incrustados, los bocetos de p5 y los plugins leen los conjuntos de datos de una presentación con `parallax.datasets`. Cada llamada devuelve una promesa:

```js
parallax.datasets.query("exoplanets", { columns: ["pl_orbper", "pl_bmasse"], limit: 1000 })
  .then(({ columns, totalRows }) => {
    // columns.pl_orbper and columns.pl_bmasse are arrays, one value per row
  })
```

| Llamada | Qué devuelve |
| --- | --- |
| `list()` | Los conjuntos de datos de la presentación: de cada uno, su `name`, `columns`, `rowCount` y `asOf`, el momento en que sus datos se descargaron o subieron por última vez |
| `schema(name)` | Las columnas de un conjunto de datos |
| `query(name, { columns, limit, offset })` | `{ columns, totalRows }`: las columnas pedidas (todas, de forma predeterminada), a partir de la fila `offset` |
| `load(name)` | Se resuelve cuando el conjunto de datos se puede leer |

Un conjunto de datos se llama por el nombre con el que la presentación lo vincula. Escribe ese nombre entre comillas en el código del elemento, como arriba, o en la configuración de un plugin: una presentación lleva solo los conjuntos de datos que sus elementos nombran de esa forma, completos, hasta 200 000 filas cada uno y 2 millones de valores en total. Las llamadas responden igual en el editor que en una presentación, así que lo que funciona en el lienzo funciona en una charla. Un conjunto de datos que no está vinculado, o que no se nombra entre comillas, se rechaza con un mensaje que lo indica.

## Planes

| Plan | Conjuntos de datos en vivo | Actualización más frecuente |
| --- | --- | --- |
| Free | 1 | Diaria |
| Pro | 25 | Cada hora |

Cada versión conservada cuenta para tu almacenamiento. Una sola descarga puede ocupar hasta 100 MB.

## Alojamiento propio

Los conjuntos de datos en vivo están activados en Parallax con alojamiento propio y en la app de escritorio, donde se descargan desde tu propia computadora y solo mientras Parallax está abierto; se pone al día cuando se inicia. Estas opciones cambian lo que el servidor puede descargar:

| Opción | Qué hace |
| --- | --- |
| `PARALLAX_LIVE_DATASETS=off` | Desactiva los conjuntos de datos en vivo |
| `PARALLAX_FETCH_ALLOW_PRIVATE=1` | Permite que el servidor descargue desde tu propia red (direcciones privadas, cualquier puerto) |
| `PARALLAX_FETCH_HOSTS=example.org,caltech.edu` | Descarga solo desde estos hosts y sus subdominios |

Sin `PARALLAX_FETCH_ALLOW_PRIVATE`, el servidor rechaza las direcciones de su propia red, incluso después de una redirección, y solo acepta http y https en los puertos 80 y 443.
