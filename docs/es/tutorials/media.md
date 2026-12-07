---
source: 2d797229a185
---

# Video y audio

## Video

### Desde una URL

1. Abre **Insertar** en la barra de herramientas y, en **Multimedia**, haz clic en **Video desde URL…** (o en **Subir video…** para un archivo).
2. Pega la URL de un video (MP4, WebM u Ogg).
3. El video aparece en la diapositiva con controles de reproducción.

### Subiendo un archivo

1. Haz clic en la flecha de subida junto al botón de Video.
2. Selecciona un archivo de video de tu computadora.
3. El archivo se sube al servidor y se inserta en la diapositiva.

### Propiedades del video

Selecciona el video para configurarlo en el panel derecho:

- **Controles**: muestra u oculta los controles de reproducción
- **Reproducción automática**: inicia la reproducción cuando la diapositiva se vuelve activa
- **Repetir**: vuelve a empezar al terminar
- **Silenciado**: empieza con el audio silenciado (necesario para la reproducción automática en la mayoría de los navegadores)
- **Ajuste**: `contain` o `cover`
- **Portada**: una imagen en miniatura que se muestra antes de iniciar la reproducción

::: tip
Para que la reproducción automática funcione en la mayoría de los navegadores, también debes activar **Silenciado**. Los navegadores bloquean la reproducción automática con sonido para evitar audio no deseado.
:::

## Audio

1. Abre **Insertar** en la barra de herramientas y, en **Multimedia**, haz clic en **Subir audio…**.
2. Escribe la URL de un archivo de audio o sube un archivo.
3. Aparece un reproductor de audio en la diapositiva.

El audio admite las mismas opciones que el video: controles, reproducción automática, repetir y silenciado.

## Modelos 3D

Muestra una pieza o un ensamblaje que tú y tu público pueden girar.

1. Abre **Insertar** en la barra de herramientas y, en **Multimedia**, elige **Modelo 3D…**.
2. Elige un archivo **STL** o **GLB**. La mayoría de los programas CAD pueden exportar uno de estos formatos (SolidWorks, Fusion, Onshape, FreeCAD, Blender).
3. El modelo aparece en la diapositiva, encuadrado para que quepa.

Arrastra para girarlo, desplázate para hacer zoom y arrastra con el botón derecho para moverlo. Esto funciona al presentar y, en el editor, cuando el modelo está seleccionado.

### Propiedades del modelo

Selecciona el modelo para configurarlo en el panel derecho:

- **Vista**: el ángulo desde el que empieza (isométrica, frontal, superior o derecha)
- **Eje vertical**: qué dirección es hacia arriba. **Auto** usa Z para archivos STL, lo habitual en CAD, e Y para archivos GLB, como lo define glTF. Cámbialo si el modelo aparece acostado.
- **Color (STL)**: el color de un archivo STL que no tiene color propio. Los archivos GLB conservan sus propios materiales.
- **Fondo**: transparente de forma predeterminada, para que se vea la diapositiva
- **Girar solo**: gira lentamente y se detiene mientras alguien lo arrastra
- **Mostrar aristas**: resalta las aristas vivas, como en los programas CAD
- **Reemplazar archivo STL / GLB**: cambia a una nueva exportación y conserva la configuración

::: tip
Exporta los archivos GLB sin compresión Draco ni meshopt; el visor todavía no puede leerlos. Para archivos STEP o IGES, primero exporta un STL o GLB desde tu programa CAD.
:::
