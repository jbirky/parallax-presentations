---
source: f638497da314
---

# Diagramas de Gantt

Dibuja un cronograma a partir de unas pocas líneas de texto: tareas como barras sobre un eje de tiempo, agrupadas en secciones, con hitos, flechas de cada tarea a las que esperan por ella, avance y una línea para hoy. Se escribe con la sintaxis gantt de [Mermaid](https://mermaid.js.org/syntax/gantt.html), así que un diagrama de un README o de tus notas se pega tal cual. Mientras presentas, el diagrama puede crecer de a una tarea o de a una sección.

## Crear uno

1. Abre **Gráficos** en la barra de herramientas y haz clic en **Diagrama de Gantt**.
2. El editor se abre con un año de observación: una propuesta, dos campañas de observación, el análisis y un artículo. Edita el texto de la izquierda o elige otro diagrama en **Empezar desde…**: un proyecto financiado de tres años contado en meses, un cronograma de doctorado, el lanzamiento de un software, las fases de una misión espacial o un semestre por semanas.
3. Haz clic en **Insertar**.

El diagrama se vuelve a dibujar mientras escribes. Si una línea no se puede leer, el cuadro debajo del texto indica cuál y por qué.

Para cambiarlo después, haz doble clic en el diagrama o selecciónalo y haz clic en **Editar diagrama de Gantt…** en el panel derecho.

## Escribir tareas

Una tarea por línea: su nombre, dos puntos y luego cuándo ocurre:

```
title Survey plan
dateFormat YYYY-MM-DD
section Observing
Commissioning   :done, comm, 2027-01-04, 6w
Survey          :crit, survey, after comm, 20w
section Analysis
Pipeline        :pipe, 2027-02-01, 12w
First results   :milestone, after survey pipe, 0d
today 2027-03-01
```

Después de los dos puntos van, en este orden:

- **Etiquetas**, si hay: `done` (se dibuja más clara), `active` (con contorno), `crit` (en rojo, para la ruta crítica), `milestone` (un rombo).
- **Un id**, si otras tareas van a hacer referencia a esta.
- **Un inicio**: una fecha, `after id` (empieza cuando termina esa tarea; indica varios ids para esperar a la última de ellas) o nada, para empezar cuando termina la tarea de arriba.
- **Un fin**: una fecha, una duración (`3d`, `2w`, `4mo`, `1y`) o `until id` (termina cuando empieza esa tarea).
- **Avance**, si quieres: `40%` al final rellena esa parte de la barra.

| Escribes | Obtienes |
|---|---|
| `Task : 2027-01-04, 3w` | Empieza el 4 de enero y dura tres semanas |
| `Task : a1, 2027-01-04, 2027-02-01` | Se llama a1, del 4 de enero al 1 de febrero |
| `Task : after a1, 2w` | Dos semanas desde el fin de a1, con una flecha desde a1 |
| `Task : 2w` | Dos semanas desde el fin de la tarea de arriba |
| `Launch : milestone, after a1, 0d` | Un rombo donde termina a1 |

Como en Mermaid, un fin que es una fecha es el primer día *después* de la tarea: `2027-01-04, 2027-01-06` son dos días. Escribe `inclusiveEndDates` en una línea aparte para contar también el último día.

El nombre de una tarea puede llevar dos puntos (`Phase A: concept :a, 2024-01-01, 18mo`); los últimos dos puntos de la línea marcan el inicio de las fechas.

### Otras líneas

- `title Text` pone un título encima del diagrama.
- `section Name` empieza una sección. Cada sección tiene un color y una fila de encabezado.
- `dateFormat` indica cómo se escriben las fechas: `YYYY-MM-DD` (el predeterminado), `DD/MM/YYYY`, `MM/DD/YYYY`, `YYYY-MM`, etc. `2027-01-04` siempre se entiende.
- `today 2027-03-15` dibuja una línea discontinua con la etiqueta Hoy; `marker 2027-06-01 Proposal due` dibuja una con tu etiqueta. Hasta 12.
- La línea `gantt` de Mermaid, `axisFormat`, `excludes` y similares se omiten, así que los diagramas pegados siguen funcionando.

### Meses, trimestres y años sin fechas

Las propuestas de financiamiento y los planes de curso se cuentan en meses o semanas, no en fechas. Escribe `dateFormat number` y da a cada tarea un inicio y una duración en unidades contadas desde 0:

```
dateFormat number
units Month
group 12 Year
section Aim 1
Design and build :build, 0, 9
Commissioning    :after build, 4
```

`units Month` pone nombre al eje, y `group 12 Year` agrega una fila arriba que agrupa los meses en Year 1, Year 2, etc. El eje numera las unidades desde 1, así que una tarea en `0, 9` ocupa los meses 1 a 9.

## Apariencia

- **Colores**: para una diapositiva oscura o una clara. Un diagrama nuevo se adapta a la diapositiva en la que está.
- **Nombres de tareas**: en una columna a la izquierda o sobre las barras (dentro de la barra si cabe; si no, justo después), lo que deja más espacio para el tiempo.
- **Flechas**: de cada tarea a las que empiezan `after` ella. Desmárcalo para ocultarlas.

El eje elige su propia escala según cuánto dura el diagrama: días sobre meses, semanas sobre meses, meses sobre años, trimestres sobre años, o años.

## Mostrarlo paso a paso

En **Pasos** del editor, elige **Por tarea** o **Por sección**. Cada clic hace crecer la barra de la siguiente tarea (o la siguiente sección) desde su inicio, en el orden en que están escritas. Las flechas aparecen con la más tardía de las dos tareas que unen. Los marcadores se ven desde el principio. **Atenuar los pasos anteriores** oscurece lo que ya se mostró.

Haz clic en **Vista previa de la animación** para recorrerla tal como se verá al presentar (→ y ←). **Primer paso en el paso de la diapositiva**, en el panel derecho, ubica los pasos entre las demás animaciones de la diapositiva.

El lienzo siempre muestra todas las tareas. En un PDF, cada paso tiene su propia página.

## Copiarlo

- **Copiar Mermaid**, en el panel derecho o en el editor, copia el diagrama como un bloque de Mermaid para GitHub, GitLab u Obsidian. Deja fuera lo que Mermaid no lee: marcadores, avance, `units` y `group`. Un diagrama en unidades simples (`dateFormat number`) no se dibuja en Mermaid.
- **SVG**, en el editor, copia el dibujo como el texto de un archivo SVG.
- La exportación a **PowerPoint (.pptx)** pone el diagrama en su diapositiva como imagen.
