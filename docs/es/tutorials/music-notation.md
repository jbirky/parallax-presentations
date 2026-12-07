---
source: 6bac49c3fe58
---

# Notación musical

Pon una melodía, una escala, una progresión de acordes o una pieza para piano en una diapositiva, escrita en pentagramas. La escribes en [notación ABC](https://abcnotation.com/wiki/abc:standard:v2.1), el formato de texto plano que usan las colecciones de música folk, así que una melodía de ellas se pega tal cual. Mientras presentas, la partitura puede aparecer compás por compás o línea por línea, y un botón de reproducción la toca iluminando cada nota a medida que suena.

## Crear una

1. Abre **Diagramas** en la barra de herramientas y haz clic en **Notación musical**.
2. El editor se abre con una melodía con letra. Edita el texto de la izquierda o elige otra partitura en **Empezar con…**: una escala mayor, una progresión de acordes I–IV–V–I, un minueto en sistema de piano, figuras y silencios, dinámicas y articulaciones, o una melodía folk con repeticiones y casillas de primera y segunda vez.
3. Haz clic en **Reproducir** para escucharla y luego en **Insertar**.

La partitura se vuelve a dibujar mientras escribes. Si una línea no se puede leer, el cuadro bajo el texto indica qué línea y por qué.

Para cambiarla después, haz doble clic en la partitura o selecciónala y haz clic en **Editar partitura…** en el panel derecho.

## Escribir una partitura

Un encabezado, un campo por línea, que termina con la tonalidad, y luego la música:

```
T:Twinkle, Twinkle, Little Star
M:4/4
L:1/4
Q:1/4=100
K:C
C C G G | A A G2 | F F E E | D D C2 |
w: Twin-kle, twin-kle, lit-tle star, how I won-der what you are!
```

| Campo | Significa |
|---|---|
| `T:` | El título (un segundo `T:` es un subtítulo) |
| `C:` | El compositor, a la derecha |
| `M:` | La indicación de compás: `4/4`, `3/4`, `6/8`, `C` (compasillo), `C\|` (compás partido) |
| `L:` | Cuánto dura una nota sin indicación: `1/4` hace de `C` una negra, `1/8` una corchea |
| `Q:` | El tempo, que se muestra sobre la partitura y se usa al reproducir: `Q:1/4=120` o `Q:"Allegro" 1/4=120` |
| `K:` | La tonalidad, al final: `C`, `G`, `Bb`, `F#m`, `D dor` (también modos). Agrega `bass`, `alto`, `tenor` o `treble-8` para otra clave |

Cada línea de música se convierte en una línea de la partitura.

### Notas

| Escribes | Obtienes |
|---|---|
| `C D E F G A B` | La octava desde el do central hacia arriba |
| `c d e` · `c'` · `C,` | Una octava más arriba · dos más arriba · una más abajo |
| `^F` `_B` `=E` `^^F` | Sostenido, bemol, becuadro, doble sostenido |
| `A2` `A/` `A3/2` `A/4` | El doble de largo, la mitad, una vez y media, un cuarto |
| `A>B` · `A<B` | A con puntillo y B corta · al revés |
| `z` `z2` `Z` | Silencios; `Z` es un silencio de compás entero |
| `[CEG]2` | Un acorde |
| `A-A` | Una ligadura de prolongación |
| `(ABc)` | Una ligadura de expresión |
| `(3ABc` | Un tresillo (también `(5` y similares) |

Las notas escritas juntas sin espacio se agrupan con barra: `ABcd` es un grupo de cuatro corcheas, `AB cd` son dos pares. Las alteraciones se muestran tal como las escribes y valen hasta el final del compás, como en la música impresa. Los sostenidos y bemoles de la tonalidad se aplican automáticamente.

### Barras, repeticiones y casillas

`|` una barra de compás, `||` una doble barra, `|]` el final, `|:` y `:|` repeticiones (`::` ambas a la vez). Casillas: `|1 … :|2 … ||`.

### Cifrados, letra e indicaciones

- `"Am7"A` pone un cifrado de acorde sobre la nota; `"^rit."A` pone texto encima, `"_dolce"A` debajo.
- Antes de una nota: `.A` staccato, `!accent!A`, `!tenuto!A`, `!marcato!A`, `!fermata!A`, `!trill!A`, `!mordent!A`, `!upbow!A`, `!downbow!A`.
- Dinámicas: `!pp!`, `!p!`, `!mp!`, `!f!`, `!ff!`, `!sfz!` y similares, debajo del pentagrama.
- Reguladores: `!<(!` donde empieza un crescendo y `!<)!` donde termina; `!>(!` y `!>)!` para un diminuendo.
- `w:` debajo de una línea de música le da su letra, una sílaba por nota: los guiones dividen una palabra entre notas, `_` prolonga una sílaba sobre otra nota, `*` salta una nota y `|` pasa al siguiente compás.

### Más de un pentagrama

Nombra cada voz con `V:` y luego empieza cada una de sus líneas con `[V:nombre]`:

```
K:G
V:RH clef=treble
V:LH clef=bass
[V:RH] d2 GA Bc | d2 G2 G2 |
[V:LH] [G,,B,,D,]4 A,,2 | B,,6 |
```

Una voz en clave de sol sobre una voz en clave de fa se une con una llave como sistema de piano, con las barras de compás atravesando ambas. Otros grupos, como las cuatro voces de un coro, se unen con un corchete. `name="Soprano"` pone nombre a un pentagrama.

Una línea `K:` o `M:` entre líneas de música cambia la tonalidad o el compás desde ahí en adelante, y `K: bass` cambia la clave.

Las notas de adorno (`{g}`) y las superposiciones de voces (`&`) todavía no se dibujan.

## Apariencia

- **Colores**: para una diapositiva oscura o una clara. Una partitura nueva se adapta a la diapositiva en la que está.
- **Nombres de notas**: letras (C D E, con sostenidos y bemoles) o solfeo (do re mi) debajo de cada nota, para enseñar a leer música.

## Mostrarla paso a paso

En **Pasos** del editor, elige **Por compás** o **Por línea**. Cada clic muestra entonces el siguiente compás (o línea) en todos los pentagramas a la vez. **Atenuar los pasos anteriores** oscurece lo que ya se mostró.

Haz clic en **Previsualizar pasos** para recorrerlos como en la diapositiva presentada (→ y ←). **Primer paso en el paso de la diapositiva**, en el panel derecho, ubica los pasos entre las demás animaciones de la diapositiva.

El lienzo siempre muestra la partitura completa. En un PDF, cada paso tiene su propia página.

## Reproducirla

**Reproducir** en el editor toca la partitura a su tempo `Q:` (100 negras por minuto si no lo tiene), iluminando cada nota a medida que suena. Las repeticiones y las casillas de primera y segunda vez se tocan como están escritas, y las notas ligadas se sostienen.

Mientras presentas, hay un botón de reproducción redondo en la esquina superior derecha de la partitura. Haz clic para reproducir y otra vez para detener. Pasar a otra diapositiva también la detiene. Desmarca **Botón de reproducción al presentar** en el panel derecho para no mostrarlo. Las teclas siguen sirviendo solo para cambiar de diapositiva.

## Copiarla

- **Copiar ABC**, en el panel derecho o en el editor, copia el código fuente para MuseScore (mediante su importación ABC), EasyABC o abcjs.
- **SVG**, en el editor, copia el dibujo como el texto de un archivo SVG.
- La exportación a **PowerPoint (.pptx)** pone la partitura en su diapositiva como imagen.
