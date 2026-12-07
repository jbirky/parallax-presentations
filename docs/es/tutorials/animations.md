---
source: 64c951c08098
---

# Animaciones y fragmentos

## Animaciones de entrada

Haz que los elementos aparezcan con una animación cuando una diapositiva se activa.

1. Selecciona un elemento.
2. En el inspector de la derecha, abre la pestaña **Animar** y busca **Animación de entrada, al abrir la diapositiva**.
3. Elige un ajuste predefinido:

| Animación | Descripción |
|-----------|-------------|
| Fade In | Aparición gradual simple con opacidad |
| Fade Up/Down/Left/Right | Aparición gradual + desplazamiento en una dirección |
| Zoom In / Zoom Out | Escala desde un tamaño menor o mayor |
| Slide Up/Down/Left/Right | Desplazamiento completo desde fuera de la pantalla |
| Flip X / Flip Y | Giro con rotación 3D |

4. Define la **Duración** (ms) y el **Retraso** (ms).

### Ejemplo de resultado

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/animations.html" style="width:100%;height:200px;border:none"></iframe>
</div>

## Línea de tiempo de animaciones

Para controlar con precisión el orden de las animaciones:

1. Elige **Ver › Línea de tiempo de animaciones**.
2. Se abre un panel con una línea de tiempo en la parte inferior que muestra todos los elementos animados.
3. Arrastra los elementos para cambiar su orden.
4. Ajusta los retrasos para escalonar los momentos de entrada.

## Fragmentos

Los fragmentos te permiten mostrar elementos paso a paso dentro de una misma diapositiva (avanzando con las teclas de flecha o con clics).

1. Selecciona un elemento.
2. En la pestaña **Animar** del inspector, marca **Aparecer al hacer clic** (un fragmento de reveal.js).
3. Elige la animación del fragmento: fade-in, fade-up, highlight, etc.
4. Define el **índice del fragmento** para controlar el orden de aparición (los números más bajos aparecen primero).

En el modo de presentación, cada clic o cada vez que presionas una flecha se muestra el siguiente fragmento antes de pasar a la siguiente diapositiva.

::: tip
Combina fragmentos con animaciones de entrada para lograr el máximo impacto: el fragmento controla *cuándo* aparece el elemento y la animación de entrada controla *cómo* aparece.
:::
