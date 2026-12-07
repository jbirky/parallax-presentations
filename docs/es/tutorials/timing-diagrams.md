---
source: c24d63738436
---

# Diagramas de tiempos

Dibuja formas de onda de reloj, señales y buses a partir de unas pocas líneas de WaveJSON, el formato de [WaveDrom](https://wavedrom.com), que es el que usan las hojas de datos de hardware y los apuntes de los cursos. Mientras presentas, las formas de onda pueden aparecer ciclo a ciclo, con un cursor en el borde y una leyenda para cada paso. WaveDrom también dibuja los campos de bits de un registro.

## Crear uno

1. Abre **Diagramas** en la barra de herramientas y haz clic en **Diagrama de tiempos**.
2. El editor se abre con un reloj, un bus de datos y un protocolo de solicitud y confirmación. Edita el WaveJSON de la izquierda o elige otro diagrama en **Empezar desde…**: un byte SPI, I²C, una trama UART, un protocolo valid y ready al estilo AXI, un pipeline o los campos de una instrucción RISC-V.
3. Haz clic en **Insertar**.

El diagrama de la derecha se vuelve a dibujar mientras escribes. Si el WaveJSON no se puede leer, la línea de abajo indica por qué y en qué línea.

Para cambiarlo después, haz doble clic en el diagrama o selecciónalo y haz clic en **Editar diagrama de tiempos…** en el panel derecho.

## Escribir WaveJSON

Un diagrama es una lista de señales, cada una con un nombre y una onda, con un carácter por ciclo:

```js
{ signal: [
  { name: 'clk',  wave: 'p.....' },
  { name: 'data', wave: 'x.34.x', data: ['head', 'body'] },
  { name: 'req',  wave: '0.1..0' },
] }
```

| Carácter | Dibuja |
|---|---|
| `p` `n` | Un reloj que sube o baja al inicio de cada ciclo; `P` `N` agregan una flecha en el flanco |
| `0` `1` | Bajo o alto |
| `l` `h` | Bajo o alto con un flanco brusco, como el de un reloj |
| `x` | Desconocido |
| `z` | Alta impedancia |
| `=` y de `2` a `9` | Un valor en un bus, etiquetado en orden con la lista `data` de la señal; el dígito define su color |
| `.` | Lo mismo que en el ciclo anterior |
| `\|` | Un corte, para tiempo omitido |
| `u` `d` | Pull-up o pull-down |

Más cosas que puedes escribir:

- `{}` deja una fila vacía; `['Name', signal, signal]` agrupa señales con una etiqueta.
- `period: 2` alarga los ciclos de una señal; `phase: 0.5` la desplaza.
- `node: '..a...'` da nombre a eventos, y `edge: ['a~>b label']` dibuja una flecha entre ellos: `->` recta, `~>` curva, `-|>` en ángulo recto, `<->` en ambos sentidos.
- `head: { text: 'Title', tick: 0 }` agrega un título y numera los ciclos; `foot` pone texto debajo.
- `config: { hscale: 2 }` ensancha todos los ciclos.

Las claves no necesitan comillas, las cadenas pueden usar comillas simples y una lista puede terminar con una coma, como en el propio editor de WaveDrom. El [tutorial](https://wavedrom.com/tutorial.html) de WaveDrom explica todas las funciones.

### Registros

Una lista de campos en `reg` dibuja un registro, con los bits menos significativos a la derecha:

```js
{ reg: [
  { bits: 7,  name: 'opcode', attr: 'OP-IMM' },
  { bits: 5,  name: 'rd' },
  { bits: 3,  name: 'funct3' },
  { bits: 5,  name: 'rs1' },
  { bits: 12, name: 'imm[11:0]' },
], config: { bits: 32 } }
```

## Colores

**Para una diapositiva oscura** dibuja con el estilo oscuro de WaveDrom; **Para una diapositiva clara**, con el habitual. Un diagrama nuevo se adapta a la diapositiva en la que está. Cámbialo en el editor o en el panel derecho.

## Mostrarlo ciclo a ciclo

En **Pasos**, en el editor, cada paso muestra las formas de onda hasta un ciclo:

- **Agregar un paso** muestra un ciclo más que el paso anterior; escribe encima de su ciclo para cambiarlo. Un paso puede detenerse a mitad de un ciclo (2.5).
- **Un paso cada _n_ ciclos** crea un paso por cada _n_ ciclos hasta el final.
- **Antes del primero, mostrar** define cuánto se ve cuando se abre la diapositiva. Con 0, solo se ven los nombres de las señales.
- Ponle una **leyenda** a un paso y se mostrará debajo del diagrama desde ese paso, hasta que la leyenda de un paso posterior la reemplace.
- **Un cursor donde terminan las formas de onda** dibuja una línea discontinua en el borde de lo que se muestra.

Haz clic en **Vista previa de los pasos** para recorrerlos como se verán al presentar (→ y ←). **Primer paso en el paso de la diapositiva**, en el panel derecho, sitúa los pasos entre las demás animaciones de la diapositiva.

El lienzo siempre muestra todos los ciclos. En un PDF, cada paso tiene su propia página. Los registros no tienen pasos.

## Copiarlo fuera

- **Copiar WaveJSON**, en el panel derecho o en el editor, copia el código fuente, que también se abre en el [editor de WaveDrom](https://wavedrom.com/editor.html).
- **SVG**, en el editor, copia el dibujo como el texto de un archivo SVG, para un artículo o una hoja de datos.
- La exportación a **PowerPoint (.pptx)** pone el diagrama en su diapositiva como imagen.

WaveDrom es obra de Aliaksei Chapyzhenka y otros, bajo la licencia MIT.
