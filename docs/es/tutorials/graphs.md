---
source: 37e038de3b53
---

# Gráficas

Grafica funciones, curvas, puntos y regiones sombreadas en una diapositiva, escribiéndolos como en Desmos. Los deslizadores cambian la gráfica en vivo y, durante la presentación, tú y tu audiencia pueden moverla, hacer zoom y leer valores sobre una curva.

## Crear una gráfica

1. Abre **Gráficos** en la barra de herramientas y haz clic en **Gráfica 2D**.
2. Escribe expresiones en la lista de la izquierda, una por línea. La vista previa de la derecha muestra la gráfica tal como se verá en la diapositiva.
3. Haz clic en **Insertar**.

Para cambiarla después, haz doble clic en la gráfica o selecciónala y haz clic en **Editar gráfica…** en el panel derecho.

En la lista de expresiones, **Enter** agrega una línea, **Backspace** en una línea vacía la quita y las flechas mueven entre líneas. **Agregar un ejemplo…**, al final, inserta una expresión de cada tipo.

## Qué puedes escribir

| Tipo | Ejemplo |
| --- | --- |
| Función | `y = x^2 - 2`, o solo `x^2 - 2` |
| Función de lado | `x = sin y` |
| Ecuación | `x^2 + y^2 = 9` |
| Región sombreada | `y < 2x + 1`, `x^2 + y^2 <= 4`, `-1 < y < x` |
| Curva paramétrica | `(3cos t, 2sin t)` |
| Curva polar | `r = 2 + 2cos θ` |
| Punto | `(2, 3)` |
| Por partes | `y = {x < 0: -x, x^2}` |
| Dominio restringido | `y = √x {0 < x < 4}` |
| Tu propia función | `f(x) = e^(-x^2)`, y luego `y = f(x - 1)` |
| Deslizador | `a = 2` |
| Campo vectorial | `F(x, y) = (-y, x)` |
| Sistema de ecuaciones | `x' = y` y `y' = -sin x` |
| Campo de pendientes | `dy/dx = x - y` |
| Superficie (en 3D) | `z = sin x cos y` |
| Valor en el espacio, como color (en 3D) | `w = x y z` |

Los campos vectoriales, los sistemas y los campos de pendientes tienen su propia sección más abajo, igual que las gráficas 3D.

La multiplicación no necesita signo: `2x`, `3(x + 1)`, `ab`. Las funciones se escriben con o sin paréntesis: `sin 2x`, `sin^2 x`, `sin^-1 x`. Puedes usar `π` o `pi`, `θ` o `theta`, `e`, `√` o `sqrt`, `|x|` para el valor absoluto y subíndices como `a_1`.

Funciones: `sin`, `cos`, `tan`, `sec`, `csc`, `cot`, `arcsin`, `arccos`, `arctan`, `sinh`, `cosh`, `tanh`, `sqrt`, `cbrt`, `exp`, `ln`, `log` (base 10), `abs`, `floor`, `ceil`, `round`, `sign`, `min`, `max`, `mod`.

Para probabilidad y estadística:

| Función | Qué es |
| --- | --- |
| `erf(x)`, `erfc(x)` | La función de error, y 1 − erf(x), precisa hasta muy lejos en la cola |
| `normcdf(x)`, `normcdf(x, μ, σ)` | La probabilidad acumulada de la distribución normal; μ = 0 y σ = 1 si se omiten |
| `normpdf(x)`, `normpdf(x, μ, σ)` | La densidad normal, de la misma forma |
| `gamma(x)`, `lgamma(x)` | Γ(x), exacta en los enteros (`gamma(5)` es 24), y log Γ(x), para argumentos demasiado grandes para Γ |
| `beta(a, b)` | B(a, b) = Γ(a)Γ(b)/Γ(a + b) |
| `nCr(n, k)` | Combinaciones de n en k, exactas en los enteros; entre ellos sigue a Γ, una curva suave que pasa por ellos |

Así, una densidad Beta con deslizadores `a` y `b` es `y = x^(a-1)(1-x)^(b-1)/beta(a, b)`, una cola normal más allá de un deslizador `z` es `0 <= y <= normpdf(x) {x >= z}` y las probabilidades binomiales son `y = nCr(n, x) p^x (1-p)^(n-x)`, que pasa por los puntos en los enteros.

`beta(…)` y `gamma(…)` son funciones solo si se escriben con letras y van seguidas de paréntesis. Las letras griegas `β` y `γ`, y `beta` o `gamma` sin paréntesis después, siguen siendo deslizadores.

::: tip
Una potencia abarca solo lo que va justo después de `^`, así que `e^2x` es e² · x. Para un exponente más largo usa paréntesis o llaves: `e^(2x)` o `e^{2x}`.
:::

## Deslizadores

Cualquier letra que no sea `x`, `y`, `t`, `θ` o `r` es un deslizador, igual que las letras griegas como `α`, `λ` y `μ`. Si usas una que todavía no existe, la línea ofrece **agregar deslizador**. Una línea de deslizador como `a = 2` muestra su rango debajo. En sus opciones (el ícono de deslizadores) puedes definir su paso y su velocidad, y hacer que se **reproduzca al abrir la diapositiva**.

Los deslizadores aparecen en la diapositiva, abajo a la izquierda, donde el botón ▶ los reproduce. Oculta un deslizador (el ojo) para que no aparezca en la diapositiva. Desactiva **Deslizadores en la diapositiva** para ocultarlos todos.

Un punto formado por deslizadores, como `(p, q)`, se puede arrastrar durante la presentación, y sus deslizadores lo siguen.

## Paso a paso

En las opciones de una línea, **Aparece** define el paso en que se agrega y **Sale**, el paso en que desaparece. Así la gráfica se arma a medida que avanzas, paso a paso, junto con las demás animaciones de la diapositiva: primero los datos, luego un ajuste sobre ellos y después los datos desaparecen. En el editor se muestran todas las líneas, sean cuales sean sus pasos.

## Campos vectoriales y retratos de fase

Una gráfica puede dibujar campos vectoriales, sistemas de ecuaciones diferenciales y campos de pendientes, con las trayectorias que los siguen.

| Tipo | Ejemplo |
| --- | --- |
| Campo vectorial | `F(x, y) = (-y, x)`, o solo `(-y, x)` si usa tanto x como y |
| Gradiente | `f(x, y) = x^2 - y^2`, y luego `∇f` (o `grad f`) |
| Sistema | `x' = y` en una línea y `y' = -sin x - c y` en otra; o `dx/dt = …`; o `(x', y') = (y, -sin x)` en una sola línea |
| Sistema en coordenadas polares | `r' = μr - r^3` y `θ' = 1` |
| Campo de pendientes | `dy/dx = x - y`, o `y' = x - y` sin línea `x'` |
| Solución de un campo de pendientes | `y(0) = 1`, que pasa por (0, 1) |
| Trayectoria a lo largo de un campo o sistema | `(x, y)(0) = (1, 0)`, desde (1, 0) |

Una trayectoria sigue el campo o sistema que está arriba de ella en la lista, o el primero de abajo si no hay ninguno arriba. Su punto de partida puede estar hecho de deslizadores, como `(x, y)(0) = (p, q)`; entonces se puede arrastrar, igual que un punto formado por deslizadores. Un campo se puede restringir como una curva: `F(x, y) = (1, 0) {x^2 + y^2 > 1}` es el campo fuera del círculo unitario.

Los deslizadores de un campo funcionan como en cualquier otro lugar, así que al arrastrar uno se ve cómo cambia todo el retrato, por ejemplo una bifurcación cuando `μ` pasa por 0.

### Dibujar un campo

En las opciones de un campo (el ícono de deslizadores):

- **Dibujar como**: **Líneas de flujo** (líneas espaciadas de forma uniforme a lo largo del flujo, con puntas de flecha), **Flechas** (en una cuadrícula), **Marcas de pendiente** (para campos de pendientes), **Partículas en movimiento** a lo largo del flujo durante la presentación, o **Nada**, para mostrar solo lo que lo acompaña. **Densidad** define qué tan juntas están.
- **Color**: el color de la línea, o **más tenue donde es más débil**. Las flechas pueden tener todas el mismo largo, o ser más largas donde el campo es más fuerte.
- **Sombrear**, para un campo vectorial: su intensidad, divergencia o rotacional detrás, en naranja donde es positivo y en azul donde es negativo.

Un sistema dibuja líneas de flujo de forma predeterminada; un campo vectorial, flechas; y un campo de pendientes, marcas de pendiente.

### Equilibrios, separatrices y nulclinas

En un sistema, o en los ceros de un campo vectorial, la gráfica encuentra los equilibrios visibles y clasifica cada uno a partir de su jacobiano. Cada tipo tiene su propia forma, así que un retrato también se lee en escala de grises: un disco relleno es estable (un nodo o una espiral), un anillo vacío es inestable, un disco medio relleno dentro de un anillo es una silla, un punto dentro de un anillo es un centro y un rombo vacío es un punto degenerado. Apunta a uno para leer su tipo, junto a su forma, sus valores propios y la traza y el determinante de su jacobiano. Un centro se detecta a partir de la linealización, que no lo distingue de una espiral muy lenta.

También en las opciones:

- **Separatrices de las sillas**: las curvas que entran y salen de cada silla, dibujadas más gruesas: las estables, que entran, con línea continua, y las inestables, que salen, con guiones. Una curva que es ambas cosas, la salida de una silla y la entrada de otra, es una línea continua debajo de una de guiones.
- **Nulclinas**: líneas de guiones donde x′ = 0 y donde y′ = 0, con una leyenda.
- **Plano traza–determinante**: un pequeño gráfico, arriba a la derecha, que muestra dónde queda cada equilibrio entre sillas, nodos, espirales y centros, cada uno con su forma. Se mueve junto con los deslizadores.

Cada uno puede aparecer en su propio paso, así que un retrato se puede armar mientras presentas: el campo, luego los equilibrios y después las separatrices.

Las formas y las separatrices usan la tinta de la gráfica y el color de la línea. Un tema puede darles en cambio colores según la estabilidad: Separatrix dibuja lo que atrae en azul y lo que repele en bermellón, así que una silla es medio azul dentro de un anillo bermellón.

### Trayectorias durante la presentación

Haz clic en cualquier lugar de la gráfica para iniciar una trayectoria por ese punto, hacia adelante y hacia atrás en el tiempo (en un campo de pendientes, la solución que pasa por él). **Borrar trayectorias**, arriba a la derecha, las quita, y desaparecen cuando la diapositiva se vuelve a mostrar. Arrastrar sigue moviendo la vista. Desactívalo con **Un clic inicia una trayectoria por ese punto** en las opciones del campo.

Una línea de trayectoria puede avanzar hacia adelante, hacia atrás o en ambos sentidos, y un punto puede recorrerla al ritmo del propio sistema. Las trayectorias se detienen donde llegan al reposo, salen de la vista o vuelven a donde empezaron.

En un PDF, las partículas se dibujan como líneas de flujo fijas, los puntos quedan en reposo y las trayectorias creadas con clics se omiten.

## Gráficas 3D

Cambia una gráfica a **3D** en la parte superior de su editor, o elige **Gráfica 3D** en **Gráficos** de la barra de herramientas. La misma lista de expresiones dibuja entonces superficies, curvas y puntos en una caja, que puedes girar durante la presentación.

| Tipo | Ejemplo |
| --- | --- |
| Superficie | `z = sin x cos y`, o solo `sin x cos y` |
| Superficie a lo largo de otro eje | `x = y z`, `y = x^2 + z` |
| Coordenadas cilíndricas | `z = 8 - r^2/4`, con r y θ |
| Superficie restringida | `z = 8 - r^2/4 {r < 6}` |
| Superficie implícita | `x^2 + y^2 + z^2 = 36`, `r = 4` (un cilindro) |
| Superficie paramétrica | `((6 + 2cos v)cos u, (6 + 2cos v)sin u, 2sin v)`, en u y v |
| Curva | `(5cos t, 5sin t, t/2)`, en t |
| Punto | `(2, 3, 4)` |
| Tu propia función | `f(x, y) = x y / 10`, dibujada como z = f(x, y) |

En 3D, `x`, `y`, `z`, `t`, `u`, `v`, `r`, `θ` y `w` son variables, así que no pueden ser deslizadores; cualquier otra letra sí. Los rangos de u y v de una superficie paramétrica están debajo de la línea (de 0 a 2π y de 0 a π al principio), igual que el rango de t de una curva. Una superficie termina donde termina su restricción, justo en el borde.

Las regiones sombreadas, y los campos vectoriales y sistemas de arriba, son solo 2D.

En las opciones de una superficie:

- **Color**: el color de la línea, según la altura (el mapa de colores viridis, desde la base de la caja hasta su parte superior), o según una función (ver más abajo).
- **Líneas de malla**: la cuadrícula dibujada sobre una superficie, cada tantas unidades (o cada 1/16 de u y v).
- **Curvas de nivel**: donde z es un número redondo.
- **Detalle**: Fino la dibuja en una cuadrícula más fina.

### Una cuarta dimensión, como color

Un valor en cada punto del espacio, como una temperatura o una densidad, son tres dimensiones de lugar y una de color.

| Tipo | Ejemplo |
| --- | --- |
| Valor en el espacio | `w = sin x + sin y + sin z` |
| Como función | `f(x, y, z) = x^2 + y^2 - z^2` |
| Restringido | `w = x y z {x^2 + y^2 + z^2 < 64}` |

En sus opciones, **Dibujar como**:

- **Cortes**: planos en x, y y z, coloreados según el valor y sin iluminación para que los colores se lean fielmente. Cada uno empieza en el centro de la caja. Escribe un número para moverlo, o el nombre de un deslizador (como `c`) para moverlo con el deslizador; al reproducirlo durante la presentación, el corte recorre el volumen. **Curvas de nivel** agrega líneas donde el valor es un número redondo.
- **Superficies de nivel**: superficies translúcidas donde el valor es constante, espaciadas de forma uniforme dentro del rango de color, así que `x^2 + y^2 - z^2` muestra su cono entre los dos tipos de hiperboloide. Elige cuántas y qué tan translúcidas.
- **Puntos**: una cuadrícula de puntos, cada uno coloreado según el valor en ese lugar. Con **Tamaño según el valor**, los puntos son más grandes hacia el extremo superior del rango (o, con azul a naranja, hacia cualquiera de los dos extremos), para que resalten los lugares donde el valor es grande.

Cualquier superficie o curva también se puede colorear según una función: en sus opciones, elige **Color: Según una función…** y escríbela, como `x y z` sobre una esfera, o `t` a lo largo de una curva. La función de una superficie puede usar x, y y z (y r y θ); la de una superficie paramétrica, también u y v; la de una curva, t. Puede llamar a tu propia función, como `f(x, y, z)`; oculta el ojo en la línea de f para colorear según ella sin dibujarla también.

Los colores salen de uno de dos mapas:

- **Viridis**, de morado oscuro a amarillo, para valores que solo aumentan.
- **Azul a naranja**, gris en 0, para valores negativos y positivos.

**Auto** elige azul a naranja cuando los valores tienen ambos signos, y viridis en los demás casos. El rango va del valor mínimo al máximo, redondeado hacia afuera; define cualquiera de los extremos para fijarlo. Una barra de color a la derecha identifica cada línea que se muestra en color; desactívala con **Barras de color**.

### La vista

Debajo de la vista previa, define los rangos x, y y z de la caja. Arrastra la vista previa para girarla y desplázate para hacer zoom: el zoom escala los rangos de la caja, así que se ve más o menos de una superficie. La orientación de la vista previa es la orientación inicial en la diapositiva, y **Restablecer** vuelve a −10 a 10 en cada eje. La caja siempre se dibuja como un cubo, así que una superficie la llena sean cuales sean sus unidades.

Durante la presentación, arrastra para girarla, desplázate o pellizca para hacer zoom y haz doble clic para acercar; ⟲ vuelve a la vista inicial. **Girar al presentar** la hace girar despacio hasta que alguien la arrastra. **Bloquear giro y zoom** la deja tal como está.

Las gráficas 3D se dibujan con WebGL 2, que tienen los navegadores actuales. En un PDF se dibujan fijas en la vista inicial.

## Graficar datos

Una gráfica puede trazar las filas de un conjunto de datos junto a sus curvas. Primero vincula el conjunto de datos a la presentación (**Herramientas › Conjuntos de datos…**; consulta [Conjuntos de datos en vivo](./live-datasets.md)) y luego haz clic en **+ Datos** debajo de la lista de expresiones. La nueva línea grafica las dos primeras columnas numéricas del conjunto de datos; elige el conjunto de datos y las columnas para **x** y **y** en su fila. En una gráfica nueva, reemplaza al ejemplo, y la vista se ajusta a las filas cuando llegan.

| Opción | Qué hace |
| --- | --- |
| **Puntos**, **Línea** o **Barras** | Cómo se dibuja cada fila. Una línea une las filas en su orden. Las barras parten de 0, desde x hasta **Las barras terminan en** (la columna `_to` de un paso de histograma) o hasta la mitad de la distancia a sus vecinas. |
| **Color según** | Una columna de categorías da un color a cada una (las ocho más comunes; el resto, en gris), con una leyenda; una columna de números da una escala de color. |
| **Tamaño según** | Valores más grandes, puntos más grandes, por área. |
| **Etiqueta** | La columna que se muestra, con los valores de la fila, al apuntar a un punto. |
| **Errores en x**, **Errores en y** | Barras de error, ± el valor de la columna. |
| **Tamaño del punto**, **Opacidad**, **Aparece** | Como en cualquier línea. |

Debajo de cada línea de datos, la gráfica indica cuántas filas tiene, o por qué no tiene ninguna. Grafica hasta 200 000 filas de un conjunto de datos. Las filas son las de la presentación: una versión que la presentación fija, con los pasos del conjunto de datos aplicados. Los **Pasos** de un conjunto de datos son el lugar para filtrar filas o agruparlas en intervalos para un histograma.

Para una gráfica de exoplanetas, usa el conjunto de datos de [Conjuntos de datos en vivo](./live-datasets.md): `pl_orbper` en el eje horizontal, `pl_bmasse` en el vertical, ambas escalas en **Log**, con color según `discoverymethod` y etiqueta según `pl_name`. Luego agrega una curva como `y = 0.5 x^(2/3)` sobre los puntos.

Las gráficas muestran sus datos en todos los lugares adonde va la presentación: el editor, Presentar, los enlaces compartidos, las sesiones en vivo, los archivos HTML y PDF exportados, y las presentaciones publicadas en GitHub o Zenodo. La presentación lleva consigo las columnas que grafican sus gráficas, así que funciona sin conexión y nunca espera a una fuente (consulta [Conjuntos de datos en vivo](./live-datasets.md#data-in-presented-decks)).

## Importar una figura de matplotlib

Una figura que guardaste desde matplotlib puede entrar en una diapositiva con sus capas apareciendo y desapareciendo paso a paso: **Insertar › Gráficos › Gráfico desde SVG/PDF…** (o **Archivo › Importar › Gráfico desde una figura PDF o SVG…**). También puedes soltar el PDF o el SVG en la diapositiva: entra completo, como una sola imagen, y **Editar capas de la figura…** en su menú contextual la divide en sus capas, apiladas en el mismo lugar. (Un SVG que no es una figura de matplotlib entra como imagen, y un PDF que no lo es ofrece sus páginas). Parallax lee la figura en tu navegador y muestra junto a ella lo que encontró: los ejes, con sus escalas (lineal o logarítmica), rangos y etiquetas, y cada capa, con el nombre tomado de la leyenda. Cada capa se puede renombrar, omitir y recibir el paso en que aparece y el paso en que sale; **Una por paso** las hace entrar en el orden de la leyenda. Luego elige qué hacer con ella:

- **Conservar la figura tal cual**: la figura queda exactamente como la dibujó matplotlib. Se divide, en el orden en que la dibujó matplotlib, en imágenes apiladas en un grupo: un SVG en imágenes SVG, un PDF en imágenes PNG. Cada capa queda oculta hasta su paso, y de nuevo desde el paso en que sale, con un estado normal y pasos de estado. Donde matplotlib dibujó una capa parcialmente sobre otra (por ejemplo, una línea entre las barras de error y los marcadores de una serie) o la leyenda sobre los datos, las imágenes de esa capa conservan su lugar en la pila, así que con todas las capas visibles la diapositiva coincide con la figura. La entrada de leyenda de cada capa aparece y desaparece con ella, y el marco de la leyenda se muestra desde el paso en que aparece su primera entrada hasta que sale la última. Una capa omitida se quita de la figura, con su entrada de leyenda incluida (el marco conserva su tamaño). **Fondo transparente** omite el blanco detrás de la figura y de sus ejes, como hace `savefig(transparent=True)`, y dentro del recuadro de la leyenda, para que se vea la diapositiva (el recuadro conserva su contorno). **Ejes y texto: Oscuro** prepara la figura para una diapositiva oscura: el texto, los bordes y las marcas negros se vuelven blancos, y todos los demás grises se invierten también (un fondo blanco pasa a negro, el contorno gris claro de la leyenda a gris oscuro), mientras las capas conservan sus colores. Haz clic en el color de una capa para dibujarla con otro: cambian su línea o sus marcadores, sus barras de error y su entrada de leyenda, pero no su etiqueta, y ↺ restaura su color original. (Solo cambia el color principal de la capa: los bordes o barras de error que matplotlib dibujó con un color propio lo conservan). Una entrada de leyenda de toda la figura toma el nuevo color cuando todas las capas que nombra lo tienen. En **Títulos y etiquetas**, cambia el texto del título de un panel, sus etiquetas de ejes o el título de la figura (`fig.suptitle`): se vuelven a dibujar como matplotlib dibuja el texto, con sus propias fuentes DejaVu, con el mismo tamaño y ángulo, y centrados (o alineados a un extremo) donde estaba el texto anterior. Las matemáticas de una etiqueta (`$…$`) se dibujan como texto simple una vez cambiadas, así que escribe los símbolos como μ directamente. La vista previa muestra la figura tal como se verá. El archivo se guarda con las imágenes: para cambiar el nombre de las capas, cambiar sus pasos o colores, restaurar una, cambiar los títulos y las etiquetas, o cambiar el fondo o el tipo de diapositiva, haz clic derecho en la figura y elige **Editar capas de la figura…**.
- **Hacer una gráfica con sus datos** (un PDF o un SVG): los datos de las capas van a un conjunto de datos ("datos de *figura*") vinculado a la presentación, trazado por una gráfica de Parallax con los colores de la figura (o los que elegiste), en la que se puede apuntar a los puntos y que se puede reestilizar y modificar como cualquier gráfica. Los marcadores, las barras y las barras de error entran con exactitud; las líneas pasan por los puntos con que el archivo las dibuja (matplotlib omite puntos que no cambian la imagen; guarda con `plt.rcParams['path.simplify'] = False` para conservarlos todos).

Para anotar una figura conservada tal cual, usa **Anotaciones** en el mismo editor: **+ Flecha** y haz clic en un punto para agregar texto con una flecha que lo señale, **+ Anillo** para encerrar un punto en un círculo, o **+ Recuadro** y arrastra sobre un tramo de los datos. Un clic se ajusta al punto de datos más cercano, y el texto de una flecha empieza siendo su valor. Escribe el texto, elige los pasos en que aparece y sale (después de las capas, al principio) y arrástralo sobre la figura para moverlo. Cada anotación queda fijada a su lugar en los datos, en su panel, también en ejes logarítmicos. En la diapositiva es texto, flechas y formas comunes dentro del grupo de la figura, así que se puede reestilizar como cualquier otro elemento; al volver a abrirlo, el editor conserva ese estilo y la posición a la que se movió el texto, y vuelve a dibujar la flecha para que salga de él.

Una figura de varios paneles (`plt.subplots`, un recuadro insertado) conservada tal cual muestra cada panel con sus capas debajo. Un panel aparece y desaparece completo (sus ejes, etiquetas y título), y sus capas se muestran solo mientras él se muestra; **Una por paso** hace entrar el primer panel con la diapositiva, luego sus capas, luego el siguiente panel y sus capas. Los paneles se nombran según sus títulos, o según su posición (arriba a la izquierda, recuadro). Las capas se nombran según la leyenda de su panel, o si no, según una leyenda de toda la figura (`fig.legend`), cuyas entradas también aparecen y desaparecen: cada una desde el paso en que aparece la primera capa que nombra (en cualquier panel) hasta que sale la última, y su marco mientras se muestre alguna entrada. El título de la figura queda tal como se dibujó.

Una gráfica de sus datos tiene un solo par de ejes, con marcas numeradas. En una figura de varios paneles, elige cuál en **Hacer una gráfica de**: cualquier panel cuyos números se puedan leer (los ejes compartidos dejan algunos paneles sin ellos), empezando por el más grande; el conjunto de datos lleva el nombre de la figura y del panel. Un PNG o JPEG no tiene datos que leer. Las áreas rellenas como `fill_between` y las imágenes como las de `imshow` se omiten, y el cuadro de diálogo lo indica.

## Estilo

- **Color**: haz clic en el punto junto a una línea.
- **Línea**: continua, con guiones o punteada, y su grosor (en las opciones de la línea). Una desigualdad estricta (`<`, `>`) siempre tiene el borde con guiones.
- **Relleno** (para una región sombreada, en sus opciones): sólido, o rayado, con líneas diagonales del color de la línea sobre un tono más claro. Una cola o región rayada se sigue distinguiendo de una sólida cuando la diapositiva se imprime en gris.
- **Puntos**: una etiqueta, o sus coordenadas.
- **Colores para diapositiva clara u oscura**: ajusta la cuadrícula, los ejes y los números a la diapositiva.
- **Fondo**: transparente de forma predeterminada, para que se vea la diapositiva detrás de la gráfica.

## La vista

Define el rango de **x** debajo de la vista previa, o arrastra la vista previa para moverte y desplázate para hacer zoom. Lo que muestra la vista previa es lo que muestra la diapositiva al empezar. Con **Escalas iguales**, una unidad mide lo mismo en ambos ejes y el alto sigue al ancho. **Restablecer** vuelve a −10 ≤ x ≤ 10. **Ajustar a los datos** muestra todas las filas de las líneas de datos de la gráfica.

En **Escalas**, cada eje puede ser **Lineal** o **Log**. Un eje logarítmico espacia las potencias de diez de forma uniforme, así que solo muestra valores positivos, y sus números caen en 1, 10, 100, etc. (con 2 a 9 entre ellos al acercar). Las curvas siguen la escala: `y = x^2` es una recta en dos ejes logarítmicos.

También puedes activar o desactivar la cuadrícula, los ejes, los números y los deslizadores, y ponerles etiquetas a los ejes.

## Presentar

- Arrastra para moverte, desplázate o pellizca para hacer zoom y haz doble clic para acercar.
- Pasa el cursor sobre una curva para leer su valor, o sobre un punto de datos para leer su fila.
- El botón ⟲ vuelve a la vista inicial.

Activa **Bloquear desplazamiento y zoom** para que la vista quede fija. Los deslizadores y los puntos arrastrables siguen funcionando.

En un PDF, las gráficas se dibujan terminadas: todos los pasos visibles y los deslizadores en sus valores guardados.
