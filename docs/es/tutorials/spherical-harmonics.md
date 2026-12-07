---
source: f59558649e51
---

# Armónicos esféricos

Pon armónicos esféricos Yₗᵐ, y sumas de ellos, en una diapositiva: como lóbulos, como una esfera coloreada, como una superficie que vibra, como un mapa del cielo o como la tabla completa de ℓ y m. Arrastra uno para girarlo mientras presentas, haz que gire solo o que se mueva como una onda, y avanza por imágenes que se transforman de una a la siguiente.

## Agregar uno

Abre **Diagramas** en la barra de herramientas y haz clic en **Armónicos esféricos**. Se agrega a la diapositiva un Y₂¹ complejo, dibujado como lóbulos coloreados por fase, con colores adecuados al fondo de la diapositiva. Todo lo demás se configura en el panel derecho. **Empezar desde** ofrece imágenes listas: los cinco orbitales d como pasos, las tablas real y compleja hasta ℓ = 3, líneas nodales sobre una esfera, una estrella que vibra, un híbrido sp³ construido término a término, un casquete polar con su límite de banda aumentado paso a paso y un mapa aleatorio del cielo.

Con el elemento seleccionado, **arrástralo en el lienzo para girarlo**, con el eje z siempre vertical. **Mantener esta vista** guarda ese ángulo como el inicial; **Restablecer vista** vuelve al predeterminado. Para mover el elemento, arrástralo antes de seleccionarlo o usa las teclas de flecha.

## La función

| Función | Qué es |
|---|---|
| **Uno** | Un solo armónico: elige ℓ y m, y el **Tipo**. **Complejo** es Yₗᵐ; **Real** da los armónicos reales que los químicos dibujan como orbitales, llamados s, p_x, d_xy, f_xyz… hasta ℓ = 3. |
| **Suma** | Una suma que escribes, como `(s + p_x + p_y + p_z)/2` o `Y(2,1) - i Y(2,-1)`. |
| **Casquete** | Un disco sobre la esfera (1 adentro, 0 afuera) en (θ₀, φ₀) con radio α, limitado a ℓ ≤ ℓmax. Su borde oscila (el fenómeno de Gibbs), con oscilaciones más finas a medida que crece ℓmax. |
| **Cielo aleatorio** | Un campo aleatorio con espectro de potencia Cℓ ∝ ℓ⁻ⁿ hasta ℓmax, como un mapa del fondo cósmico de microondas. **Nuevo sorteo** genera otro. Aumentar ℓmax agrega detalle sin mover los rasgos grandes. |

En una suma escrita:

- `Y(2,1)` es complejo o real, según el interruptor **Tipo**; `Y_2^1` y `Y_{2}^{-1}` son siempre complejos; `Y_{2,-1}` es siempre real.
- Los nombres de orbitales son reales: `s`, `p_x`, `p_y`, `p_z`, `d_xy`, `d_yz`, `d_z2` (o `d_{z^2}`), `d_xz`, `d_x2-y2`, y los orbitales f como `f_xyz` y `f_z3`.
- Los coeficientes pueden ser decimales, fracciones, `i`, `sqrt(2)` y `pi`, y pueden multiplicar un paréntesis: `(s + p_z)/sqrt(2)`.

La línea bajo el cuadro muestra cómo se interpretó la suma. No se permite un producto de dos armónicos, porque no es una suma de armónicos sin coeficientes de Clebsch–Gordan, ni tampoco un número solo.

## Mostrarlo

**Mostrar** elige qué se dibuja: el valor **f** mismo (con signo si es real, coloreado por fase si es complejo), su parte real o imaginaria, |f| o |f|².

| Vista | Qué dibuja |
|---|---|
| **Lóbulos** | r = \|f(θ, φ)\|, la imagen de los libros de texto, coloreada por signo, o por fase cuando f es complejo. |
| **Esfera** | La esfera unitaria coloreada por f, con sus líneas nodales. |
| **Forma** | r = 1 + εf: una estrella, gota o núcleo que vibra. **Amplitud** fija ε. |
| **Mapa** | Un mapa de Mollweide o equirrectangular (plate carrée). Marca **La longitud crece hacia la izquierda** para un mapa del cielo. |
| **Tabla** | Todos los armónicos hasta ℓ = 1 a 5, una fila por cada ℓ, como lóbulos o esferas. |

Los colores dependen del tipo de valor. Los valores reales son naranjas donde son positivos y azules donde son negativos, pasando por el gris en las vistas de esfera, forma y mapa, para que los nodos se lean como cero. Los valores complejos se colorean por fase en un círculo de tonos, que empieza con el mismo naranja en la fase 0 y llega al azul en π; en la esfera y el mapa, los colores se oscurecen hacia |f| = 0. La **Leyenda de colores** en la esquina muestra qué esquema se usa.

**Movimiento** lo pone **Girando** alrededor del eje z, o moviéndose como una **Onda**, multiplicado por e^(−iωt): un Yₗᵐ complejo viaja alrededor del eje y uno real queda estacionario. Con el movimiento reducido activado en la configuración del sistema, se queda quieto.

**Etiqueta** muestra el nombre arriba a la izquierda, o el nombre y su fórmula exacta. **Líneas nodales**, **Ejes** y **Leyenda de colores** se pueden desactivar.

## La fórmula

Debajo de la configuración, el panel muestra la forma cerrada exacta de un solo armónico según las convenciones actuales, como

Y₂¹(θ, φ) = −½ √(15/2π) sin θ cos θ e^(iφ)

Un armónico real muestra también su forma cartesiana, como d_xy = ½ √(15/π) xy/r², y la cantidad de sus nodos. **Copiar TeX** copia la fórmula. **Copiar Python** copia un script que dibuja la misma imagen con NumPy, SciPy y Matplotlib.

## Convenciones

θ es el ángulo polar desde +z y φ el azimut desde +x, como en los textos de física y en `sph_harm_y` de SciPy. En **Convenciones**:

- **Fase de Condon–Shortley** (activada de forma predeterminada) es el factor (−1)ᵐ en Yₗᵐ para m > 0. Desactívala para que Yₗ⁻ᵐ sea el conjugado complejo de Yₗᵐ, como en geodesia y en algunos textos de química.
- **Normalización**: ortonormal (∫|Y|² dΩ = 1, como en mecánica cuántica), 4π (geodesia), seminormalizada de Schmidt (4π/(2ℓ + 1), geomagnetismo) o sin normalizar (Pₗᵐ(cos θ) e^(imφ)).

Los armónicos reales son √2 (−1)ᵐ Re Yₗᵐ para m > 0 y √2 (−1)ᵐ Im Yₗ^|m| para m < 0, así que el lóbulo positivo de p_x está en +x con cualquier convención de fase. Un solo armónico siempre se dibuja escalado para que quepa; las convenciones cambian su fórmula y los pesos de los términos en una suma.

## Pasos

Cada paso es una imagen completa: su función, su vista, lo que muestra, su movimiento y su ángulo, con un pie de imagen debajo. La tira de pasos del panel elige cuál se edita con la configuración, y el lienzo lo muestra.

- **Agregar un paso** pone una copia de la imagen actual después de ella, para modificarla. **↑** y **↓** reordenan los pasos, y **Quitar** elimina uno.
- **Construir paso a paso** crea una secuencia completa a partir de la imagen actual: cada m de su ℓ; ℓ = 0, 1, … hasta el suyo; límites de banda 1, 2, 4, … para un casquete o un cielo; o una suma término a término, normalizada a medida que crece.
- **Primer paso en el paso de la diapositiva** ubica los pasos entre las demás animaciones de la diapositiva.

Al pasar a un paso, la imagen se transforma en la siguiente. Entre un mapa y una vista 3D, o hacia una tabla o desde ella, hace un fundido en su lugar.

## Impresión y exportación

- **PDF**: la imagen tal como se abre y en cada paso, quieta, al doble de la resolución de la pantalla.
- **HTML sin conexión**: funciona igual que al presentar, sin necesidad de internet.
- **PowerPoint (.pptx)**: una imagen de cómo se abre, con su nombre como texto simple.

Se dibuja con WebGL 2, que tienen los navegadores actuales. Donde está desactivado, el elemento lo indica. Arrastrarlo lo gira, así que no puede tener una acción de clic propia; el clic o el paso del cursor sobre otro elemento sí pueden mostrarlo u ocultarlo.
