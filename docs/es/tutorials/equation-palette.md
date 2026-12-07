---
source: c00e86215957
---

# Paleta de ecuaciones

La paleta de ecuaciones es un selector visual de símbolos integrado en el editor de LaTeX. Te permite insertar símbolos matemáticos, letras griegas y estructuras de ecuaciones con un clic, sin tener que memorizar comandos de LaTeX.

## Abrir la paleta de ecuaciones

1. Agrega un elemento **LaTeX** a tu diapositiva (desde el menú desplegable Texto de la barra de herramientas).
2. Haz doble clic en el elemento LaTeX para abrir el editor.
3. La paleta de ecuaciones aparece como una barra con pestañas en la parte inferior del panel izquierdo del editor, debajo del área de texto.

## Usar la paleta

1. Coloca el cursor en el área de texto de LaTeX donde quieras insertar un símbolo.
2. Haz clic en una **pestaña de categoría** (Griego, Operadores, Relaciones, etc.).
3. Haz clic en un **botón de símbolo** para insertar su comando de LaTeX en la posición del cursor.
4. El panel de vista previa de la derecha se actualiza al instante.

Pasa el puntero sobre cualquier botón para ver su comando de LaTeX en un cuadro de información.

## Categorías

| Categoría | Contenido | Ejemplos |
|---|---|---|
| **Griego** | Letras griegas minúsculas y mayúsculas | α β γ δ Σ Ω |
| **Operadores** | Operadores aritméticos, de cálculo y de conjuntos | × ÷ ± ∇ ∂ ∞ |
| **Relaciones** | Relaciones de igualdad, desigualdad y de conjuntos | ≠ ≤ ≥ ≈ ∝ ∈ ⊂ |
| **Flechas** | Flechas direccionales | → ← ⇒ ⇔ ↦ |
| **Funciones** | Funciones matemáticas estándar | sin cos tan log lim |
| **Acentos** | Decoraciones sobre variables | x̂ x̄ x⃗ ẋ x̃ |
| **Estructuras** | Fracciones, raíces, matrices, integrales | frac, sqrt, sum, int, matrix, cases |
| **Varios** | Símbolos de física, lógica y otros | ℏ ℓ ⟨⟩ ∀ ∃ ∅ |

## Plantillas de estructuras

La categoría **Estructuras** contiene plantillas que insertan construcciones de LaTeX de varias partes:

- **Fracción**: `\frac{a}{b}` — reemplaza `a` y `b` por tu contenido
- **Raíz cuadrada**: `\sqrt{x}`
- **Raíz n-ésima**: `\sqrt[n]{x}`
- **Sumatoria**: `\sum_{i=1}^{n}` — con límites inferior y superior
- **Integral**: `\int_{a}^{b}`
- **Matriz**: `\begin{pmatrix} a & b \\ c & d \end{pmatrix}` — plantilla de matriz de 2x2
- **Casos**: `\begin{cases} a & \text{if } x > 0 \\ b & \text{otherwise} \end{cases}`

Después de insertar una estructura, edita los valores de ejemplo directamente en el área de texto.

::: tip
Puedes combinar los clics en la paleta con la escritura manual. Por ejemplo, haz clic en el botón de fracción para insertar `\frac{a}{b}`, luego selecciona `a` y escribe tu numerador. La paleta inserta en la posición del cursor, así que puedes armar expresiones complejas paso a paso.
:::

## Usar con matemáticas en línea

La paleta de ecuaciones también es útil para editar nodos de matemáticas en línea en elementos de texto. Aunque la paleta solo está disponible en la ventana completa del editor de LaTeX, puedes:

1. Crear un elemento LaTeX con tu ecuación.
2. Copiar el código fuente de LaTeX.
3. Pegarlo en un nodo de matemáticas en línea con el editor de matemáticas del panel de propiedades.
