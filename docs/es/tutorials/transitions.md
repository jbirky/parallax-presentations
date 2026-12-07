---
source: 4980981207e9
---

# Transiciones

Controla cómo cambian las diapositivas durante tu presentación.

## Transiciones integradas

Define la transición de la presentación en su configuración (el botón **Configuración** arriba a la derecha), en **Transición**, y la de cada diapositiva en la pestaña **Animar** del inspector (o en **Diapositiva › Transición…**):

| Transición | Descripción |
|-----------|-------------|
| Ninguna | Cambio instantáneo |
| Fundido | Fundido cruzado entre diapositivas |
| Deslizar | Las diapositivas se mueven en horizontal |
| Convexa | Rotación convexa en 3D |
| Cóncava | Rotación cóncava en 3D |
| Zoom | Acercar/alejar |

También puedes definir una **transición por diapositiva** en la pestaña **Animar** del inspector, en **Transición**, que reemplaza la predeterminada global.

## Rotación diferencial

Una transición propia inspirada en la física, en la que franjas horizontales se desplazan a distintas velocidades —rápido en el centro (ecuador), lento en los bordes (polos)—, imitando cómo rotan las estrellas.

1. Define la transición como **Rotación diferencial** (de forma global o por diapositiva).
2. En el modo presentación, al avanzar a la siguiente diapositiva se activa la animación de cizallamiento.

### Cómo funciona

16 franjas horizontales cubren la pantalla y cada una sale a una velocidad constante proporcional a cos²(latitud). Unas líneas separadoras finas en los colores primarios de la Bauhaus (rojo, azul, amarillo) marcan los límites entre franjas. La animación dura unos 1,4 segundos para la franja más lenta.

### Ejemplo de resultado

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/dr-transition.html" style="width:100%;height:240px;border:none"></iframe>
</div>

## Velocidad de la transición

Para cualquier transición, define la velocidad en la pestaña **Animar** del inspector:

- **Rápida**: transiciones veloces para un ritmo ágil
- **Predeterminada**: tiempo estándar
- **Lenta**: transiciones pausadas y llamativas

## Animación automática

Para transiciones que transforman elementos entre diapositivas:

1. En la pestaña **Animar** del inspector, activa **Animación automática** en la diapositiva.
2. Duplica la diapositiva y reorganiza los elementos.
3. Los elementos con el mismo `data-id` (asignado automáticamente) se transforman con suavidad entre posiciones, tamaños y estilos.
