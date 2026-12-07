---
source: fdb8ac772423
---

# Usar plugins

Los plugins agregan elementos creados por otras personas: gráficos, simulaciones, diagramas. Cada uno viene de un repositorio público de GitHub, y un administrador revisa cada versión antes de publicarla. Puedes explorarlos en la [galería de plugins](https://parallax-presentations.com/plugins), donde cada uno funciona en vivo en su propia página, o desde el editor.

## Instalar un plugin

En el editor, abre **Insertar** en la barra de herramientas y, en **Plugins**, elige **Explorar plugins…** (o **Herramientas › Plugins › Explorar plugins…**). En **Explorar**, busca o desplázate y elige **Instalar**. En la página de un plugin en la galería, **Instalar en Parallax** hace lo mismo y, si hace falta, primero te pide iniciar sesión.

Los elementos de un plugin instalado aparecen en **Plugins**, dentro del menú **Insertar** de la barra de herramientas, en todas tus presentaciones. La instalación es solo para tu cuenta; no cambia el menú de nadie más.

## Usar el elemento de un plugin

Insértalo desde **Insertar › Plugins** y luego muévelo y cambia su tamaño como cualquier otro elemento. Para usarlo en el lienzo, primero selecciónalo: el elemento de un plugin solo responde a clics y al pasar el cursor mientras está seleccionado. La mayoría de los plugins tienen su configuración dentro del elemento, por ejemplo en un botón de configuración en una esquina.

Con el elemento seleccionado, el panel de propiedades muestra qué plugin es, su versión y un enlace a su página en la galería.

El elemento de un plugin se ve y funciona igual al presentar, al compartir un enlace o al exportar. Puede leer los conjuntos de datos de la presentación; consulta [Conjuntos de datos en vivo](./live-datasets.md#datasets-in-html-p5-and-plugin-elements).

## Versiones y actualizaciones

Un elemento conserva la versión del plugin con la que se insertó, así que una versión nueva nunca cambia una presentación que ya hiciste.

Cuando se publica una versión más reciente, el editor lo indica sobre el lienzo, y el panel de propiedades también la ofrece. **Actualizar a** pasa todos los elementos de ese plugin en la presentación a la nueva versión. Su configuración se mantiene, y **Deshacer** revierte el cambio. **Ahora no** oculta el aviso hasta que vuelvas a abrir la presentación.

Si se retira una versión, sus elementos muestran "Este plugin no está disponible", y el editor ofrece una versión que se puede usar en su lugar.

## Desinstalar

En **Explorar plugins…**, elige **Instalado** en el plugin. Desaparece de **Insertar › Plugins**. Sus elementos que ya están en presentaciones se siguen mostrando, para ti y para todos los que abran esas presentaciones: una presentación muestra sus plugins aunque quien la vea no los tenga instalados.

## A qué puede acceder un plugin

Un plugin se ejecuta en un entorno aislado. No puede ver tu cuenta, el resto de la presentación ni la página que lo rodea. Ve la configuración de su propio elemento y, cuando lo solicita, los conjuntos de datos de la presentación.

Solo puede acceder a los sitios web que su página en la galería indica en **Accede a**. La mayoría de los plugins no acceden a ninguno y funcionan sin conexión y en presentaciones exportadas.

## Publicar tus propios plugins

Consulta [Escribir plugins](./writing-plugins.md).
