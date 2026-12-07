---
source: 39bff68efd5d
---

# Diapositivas con desplazamiento

Normalmente una diapositiva ocupa una pantalla. Si le das un lienzo más alto o más ancho, se convierte en una diapositiva con desplazamiento: el público ve una pantalla a la vez y tú te desplazas por el resto antes de pasar a la siguiente, hacia abajo o hacia los lados. El desplazamiento hacia abajo sirve para todo lo que no cabe en una pantalla y no conviene dividir en varias diapositivas, como una deducción, una figura alta o el recorrido por un código. El desplazamiento lateral sirve para una línea de tiempo, un panorama amplio o un proceso que se lee de izquierda a derecha.

## Hacer que una diapositiva se desplace

1. Haz clic en una parte vacía del lienzo para que no haya ningún elemento seleccionado.
2. En el inspector de la derecha, abre la pestaña **Diapositiva**, luego **Avanzado** y luego **Desplazamiento**.
3. Elige **↓ Abajo** o **→ Lateral**.
4. Elige el largo del lienzo: **1.5×**, **2×** o **3×** la pantalla, o escribe una altura (o un ancho) en píxeles y presiona `Enter` (hasta 8 pantallas).

El lienzo crece al nuevo tamaño y se aleja para que quepa. Una línea discontinua marca dónde termina cada pantalla, con las etiquetas **pantalla 2**, **pantalla 3**, etc., y la diapositiva muestra una insignia **SCROLL ↓ 2×** o **SCROLL → 2×** en el lienzo y **⇕ 2×** o **↔ 2×** en su miniatura. Coloca los elementos en cualquier parte del lienzo.

Una diapositiva se desplaza en una sola dirección a la vez. Al cambiar entre **Abajo** y **Lateral** se conserva el número de pantallas, pero los elementos se quedan donde están, así que los que estén en una pantalla posterior quedan fuera del lienzo hasta que los muevas o vuelvas a cambiar.

Elige **No** para volver a una sola pantalla. Los elementos que están más allá de la primera pantalla conservan su lugar, así que no se pierde nada; solo quedan fuera de la vista hasta que el lienzo vuelva a ser largo, y la sección **Desplazamiento** indica cuántos hay.

Un fondo degradado o de imagen cubre todo el lienzo y se desplaza con él, tal como se ve en el editor. El pie de página y el número de página se quedan en la parte inferior de la pantalla.

## Fijar un elemento

Un elemento fijado se queda en la pantalla mientras todo lo demás se desplaza, como un título que no se mueve o una figura a la que hace referencia una columna de texto.

1. Selecciona el elemento.
2. En el panel **Propiedades**, marca **Fijar al desplazar**. Esta opción solo aparece en una diapositiva con desplazamiento.

Un elemento fijado se coloca respecto a la pantalla y no al lienzo, así que queda dentro de la primera pantalla, y muestra la etiqueta **FIJADO** en el editor.

## Presentar

Una diapositiva con desplazamiento se desplaza con la rueda del mouse, el trackpad o un dedo. Las teclas no la desplazan: `→`, `Space` y `Page Down` pasan a la siguiente diapositiva (o muestran el siguiente fragmento), y `←` y `Page Up` regresan, como en cualquier diapositiva, así que un control remoto siempre cambia de diapositiva.

| Entrada | En una diapositiva que se desplaza hacia abajo | En una diapositiva que se desplaza hacia los lados |
|-------|------------------------------|----------------------------------|
| Rueda del mouse, trackpad | Desplaza la diapositiva, incluso sobre contenido HTML y p5 insertado, salvo que ese contenido use la rueda (por ejemplo, un gráfico con zoom) | Desplaza la diapositiva hacia los lados: también funciona una rueda normal de arriba abajo |
| Táctil | Arrastrar hacia arriba y hacia abajo desplaza la diapositiva; deslizar hacia los lados cambia de diapositiva | Deslizar hacia los lados desplaza la diapositiva; si deslizas desde el final, pasas a la siguiente diapositiva, y si lo haces desde el inicio, regresas |
| Teclas | Cambian de diapositiva y muestran fragmentos, como en cualquier diapositiva | Cambian de diapositiva y muestran fragmentos, como en cualquier diapositiva |

Al llegar a una diapositiva con desplazamiento desde la anterior, empieza desde el principio. Al regresar a ella desde la siguiente, aparece desplazada donde la dejaste. Una barra delgada en el borde derecho (o en el borde inferior, en una diapositiva lateral) muestra cuánto has avanzado.

Los **fragmentos** aparecen de uno en uno con las teclas, como en cualquier diapositiva. Si un fragmento aparece fuera de la pantalla, la diapositiva se desplaza para mostrarlo.

**Dibujar en la diapositiva** mientras presentas deja la tinta en el lienzo, así que se desplaza junto con lo que marcaste. Con el lápiz activo, la rueda del mouse sigue desplazando la diapositiva y, una vez que hayas dibujado con un lápiz óptico, arrastrar un dedo en la dirección del desplazamiento también la desplaza.

Los enlaces para compartir, el visor en vivo y los archivos HTML exportados se desplazan de la misma forma. En una sesión en vivo, cada espectador se desplaza por su cuenta; tu posición de desplazamiento no se les envía.

## Exportar

- **PDF** genera una página por pantalla, con todos los fragmentos de la diapositiva visibles, los elementos fijados en cada página y el mismo número de página en todas.
- **PowerPoint** genera una diapositiva por pantalla de la misma forma, con las notas del orador en la primera.
