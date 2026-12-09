---
source: a51aa2de9640
---

# Historial de versiones

**Historial** (junto a Compartir) guarda versiones de una presentación a las que puedes volver y muestra qué cambió entre cada una y la actual.

## Guardar y restaurar versiones

1. Elige **Historial**.
2. Si quieres, escribe un nombre para la versión (es opcional) y haz clic en **Guardar**.
3. Para volver a una versión, haz clic en **Restaurar** junto a ella.

También se guarda una versión antes del primer cambio que hace un agente de IA después de un rato, así que sus cambios también se pueden deshacer desde aquí (consulta [Colaboradores de IA](./ai-collaborators.md)).

## Comparar versiones

Compara dos versiones cualesquiera para ver exactamente qué cambió: qué diapositivas se agregaron o se eliminaron, y qué elementos se movieron, cambiaron de tamaño o tuvieron cambios en su contenido.

## Abrir la comparación

Hay dos formas de comparar versiones:

### Desde las instantáneas

1. Abre tu presentación en el editor.
2. Elige **Historial**.
3. Junto a cada instantánea guardada, haz clic en **Comparar**.
4. Se abre el visor de diferencias, que compara esa instantánea con el estado actual de tu presentación.

### Desde el historial de git

1. Haz clic en **Sincronizar** en la esquina superior derecha del editor y elige **Historial de Git…**.
2. Junto a cada commit, haz clic en **Comparar**.
3. Se abre el visor de diferencias, que compara la presentación en ese commit con tu versión actual.

::: tip
Guarda una instantánea antes de hacer cambios grandes para tener siempre un punto de comparación. Las instantáneas son gratuitas e inmediatas.
:::

## Cómo leer el visor de diferencias

El visor de diferencias es una ventana dividida en dos paneles:

### Lista de diapositivas (panel izquierdo)

Cada diapositiva de tu presentación aparece con un punto de color que indica su estado:

| Color | Significado |
|-------|---------|
| Verde | La diapositiva se agregó (es nueva en la versión actual) |
| Rojo | La diapositiva se eliminó (solo existía en la versión anterior) |
| Ámbar | La diapositiva se modificó (cambiaron sus elementos o propiedades) |
| Gris | La diapositiva no cambió |

El encabezado muestra un resumen: el total de diapositivas agregadas, eliminadas y modificadas.

Haz clic en cualquier diapositiva de la lista para ver sus detalles en el panel derecho.

### Panel de detalles (derecha)

En las **diapositivas modificadas**, el panel muestra dos secciones:

**Propiedades de la diapositiva**: cambios en la propia diapositiva (color de fondo, notas del orador, transición, etiqueta de sección).

**Cambios en los elementos**: una lista de todos los elementos que se agregaron, eliminaron o modificaron. Cada entrada muestra:

- Un ícono que indica el tipo de cambio (movimiento, cambio de tamaño, edición del contenido, cambio de estilo)
- El tipo de elemento (texto, imagen, forma, etc.)
- Una etiqueta de estado

Haz clic en cualquier fila de cambio de un elemento para expandirla y ver las diferencias de cada propiedad, por ejemplo:

```
x: 100 → 250
y: 80 → 80
width: 400 → 600
content changed (45 → 120 chars)
```

## Categorías de cambios

El visor clasifica los cambios en los elementos en estas categorías:

| Estado | Significado | Ejemplo |
|--------|---------|---------|
| **added** | El elemento existe en la versión actual, pero no en la anterior | Se agregó una imagen nueva |
| **removed** | El elemento existía en la versión anterior, pero se eliminó | Se eliminó un cuadro de texto |
| **moved** | Cambió la posición (x, y) | Se arrastró un elemento a otro lugar |
| **resized** | Cambiaron las dimensiones (ancho, alto) | Se estiró una imagen a lo ancho |
| **content-changed** | Se editó el contenido del elemento | Se cambió el texto o el src de una imagen |
| **style-changed** | Cambiaron propiedades visuales | Opacidad, color de relleno, radio del borde |

Si un elemento se movió y además cambió de tamaño, aparece como "moved" (el cambio espacial más importante). Los cambios de contenido tienen prioridad sobre los cambios de estilo.

## Cómo se comparan

El visor relaciona diapositivas y elementos por sus ID internos, no por su posición ni su contenido. Esto significa que:

- **Reordenar diapositivas** no cuenta como un cambio: el visor reconoce que la diapositiva 3 pasó a la posición 1.
- **Reordenar elementos** (traer al frente / enviar al fondo) cambia el `zIndex`, lo que aparece como un cambio de estilo.
- **Duplicar una diapositiva** crea una diapositiva nueva con ID nuevos, así que aparece como "added" (no como una copia modificada de la original).

::: tip
Las diferencias mínimas de posición por decimales (menos de 0.5px) se ignoran para evitar ruido por el redondeo al arrastrar.
:::

## Consejos

- **Revisión rápida tras cambios grandes**: guarda una instantánea, haz tus cambios y luego compara para revisar todo antes de presentar.
- **Revisar los cambios de un compañero**: si alguien hace push a tu repositorio compartido de GitHub, trae el historial de git y compara su commit con tu versión local.
- **Encontrar regresiones**: si una presentación se ve distinta después de restaurarla desde una copia de seguridad, compara para ver qué elementos se desplazaron.
