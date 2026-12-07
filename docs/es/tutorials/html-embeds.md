---
source: 3eb440adbca5
---

# Inserciones HTML y p5.js

Inserta contenido interactivo propio directamente en tus diapositivas: visualizaciones de D3, animaciones en canvas, cualquier HTML o bocetos de p5.js.

## Inserción HTML / D3

1. Abre **Insertar** en la barra de herramientas y, en **Incrustar**, haz clic en **D3** (o en **HTML** para una página vacía).
2. Se abre un editor de código con un diagrama de dispersión de D3 para empezar.
3. Escribe cualquier HTML válido: el contenido se muestra dentro de un iframe aislado.
4. Haz clic en **Aplicar** para insertarlo. El elemento se muestra en vivo en la diapositiva.

El HTML insertado es completamente autónomo. Funciona en el modo de presentación, en los archivos exportados y en los enlaces compartidos. Puedes cargar scripts externos (D3, Three.js, etc.) desde una CDN.

### Ejemplo de resultado

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/d3-scatter.html" style="width:100%;height:220px;border:none"></iframe>
</div>

### Contenido editable

Una inserción puede guardar sus textos y números en un bloque de JSON en lugar de en su script. Parallax muestra entonces ese bloque como un formulario, para que cualquiera pueda cambiar el texto sin leer el código. Las inserciones de la plantilla Revisión de diseño funcionan así.

```html
<script type="application/json" data-parallax-content>
{
  "caption": "Parts list",
  "parts": [
    { "item": 1, "description": "Payload fairing" },
    { "item": 2, "description": "Upper stage" }
  ]
}
</script>
<table id="parts"><caption></caption><tbody></tbody></table>
<script>
  const content = JSON.parse(document.querySelector('[data-parallax-content]').textContent)
  document.querySelector('#parts caption').textContent = content.caption
  for (const p of content.parts) {
    const row = document.querySelector('#parts tbody').insertRow()
    row.insertCell().textContent = p.item
    row.insertCell().textContent = p.description
  }
</script>
```

Haz doble clic en una inserción con un bloque de contenido, o haz clic en **Editar contenido…** en el panel derecho, para abrir el formulario junto a una vista previa de la inserción. La pestaña **Código** sigue teniendo la página completa. El formulario muestra:

- cada palabra o frase como un cuadro de texto, cada número como un cuadro numérico y cada valor verdadero o falso como una casilla de verificación;
- una lista de palabras o números como un elemento por línea;
- una lista de registros, como `parts` arriba, como una tabla: una columna por campo, con botones para agregar, mover y quitar filas;
- un grupo de campos, `{ … }`, como sus campos, con sangría.

Dos claves opcionales ajustan el formulario. Las claves que empiezan con `$` no se muestran como campos:

- `"$labels": { "dv": "Δv (km/s)" }` le pone nombre a un campo. Sin etiqueta, `altitudeKm` se muestra como "Altitude km".
- `"$choices": { "status": ["Open", "In work", "Closed"] }` convierte un campo en un menú en todos los lugares donde aparece.

Asigna el texto con `textContent`, no con `innerHTML`, para que un `<` escrito en el formulario se muestre tal cual.

### Construirla clic a clic

Una inserción puede ir armándose a medida que avanzas por su diapositiva con clics, como lo hacen los diagramas propios de Parallax. En el panel derecho, establece en **Pasos** la cantidad de clics que necesita, y en **Primer paso en el paso de la diapositiva** si otros elementos de la diapositiva aparecen antes. Su script recibe los clics a través de `parallax`:

```html
<script>
  parallax.onStep((step, from) => {
    // 0 before the first click, up to the number of steps
    document.querySelector('#tangent').style.opacity = step >= 1 ? 1 : 0
  })
  parallax.onShow(() => startMoving())   // its slide came up
  parallax.onHide(() => stopMoving())    // its slide was left
</script>
```

- Dibuja cómo se ve cada paso, sin importar qué paso vino antes: al retroceder a una diapositiva se salta directamente a su último paso.
- Una presentación carga las inserciones de todas las diapositivas al abrirse, así que inicia una animación en `onShow`, no cuando se carga la página.
- En el editor, la inserción se muestra en su último paso.
- `parallax.step`, `parallax.steps` y `parallax.shown` indican dónde está en este momento.

## Bocetos de p5.js

1. Abre **Insertar** en la barra de herramientas y, en **Incrustar**, haz clic en **p5.js**.
2. Se abre un editor de código con la biblioteca p5.js ya cargada.
3. Escribe tu boceto de p5.js con `setup()` y `draw()`.
4. Haz clic en **Aplicar**. El boceto se muestra en vivo en la diapositiva.

### Ejemplo de resultado

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/p5-stars.html" style="width:100%;height:220px;border:none"></iframe>
</div>

## Consejos

- Las inserciones HTML reciben `EMBED_WIDTH` y `EMBED_HEIGHT` como variables globales de JavaScript: úsalas para que el tamaño de tu canvas se adapte.
- Presiona el botón **Vista previa de la diapositiva** en el panel derecho para probar tu inserción en el modo de presentación sin recorrer toda la presentación.
- Las inserciones admiten interacción con el mouse en el modo de presentación: los efectos al pasar el cursor, los clics y el desplazamiento funcionan dentro del iframe.
- Una inserción en blanco suele indicar que su script falló. La consola de tu navegador muestra el motivo, y `render_slide` de un agente de IA enumera los errores, con sus líneas, y cualquier biblioteca que no se cargó.
- Las inserciones HTML y los bocetos de p5 pueden leer los conjuntos de datos de la presentación con `parallax.datasets.query("name")`, en el editor y al presentar. Consulta [Conjuntos de datos en vivo](./live-datasets.md#datasets-in-html-p5-and-plugin-elements).
