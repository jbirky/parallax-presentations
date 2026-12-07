---
source: e8f725945a2a
---

# Agentes de IA: Claude y MCP

Un agente de IA puede crear una charla en Parallax mientras tú miras: la planifica contigo, agrega las diapositivas con diagramas, matemáticas y notas del orador, y revisa cada diapositiva que cambió. El agente se ejecuta en tu propia app de IA, con tu propia suscripción. Parallax le da las herramientas para leer y cambiar presentaciones a través de un servidor MCP. Los agentes de IA forman parte de la versión en la nube de Parallax.

Hay cuatro formas de conectar uno:

| Usas | Conecta con | El agente trabaja en |
|---------|--------------|--------------------|
| Claude: claude.ai, la app de escritorio, Cowork o Claude Code | El plugin de Parallax, iniciando sesión | Toda tu cuenta |
| ChatGPT u otra app MCP | El servidor MCP de tu cuenta, `/mcp`, iniciando sesión | Toda tu cuenta |
| Un script o un agente que no puede iniciar sesión | `/mcp` y un token de acceso de IA | Toda tu cuenta |
| Claude o ChatGPT, para una sola presentación | Un [enlace de colaborador de IA](./ai-collaborators.md) | Una presentación |

Este tutorial configura la primera y luego muestra las demás. Uses la que uses, el agente aparece entre los avatares de la presentación, sus cambios se ven a medida que los hace y se guarda una versión antes de que empiece, así que puedes deshacer su trabajo desde **Historial**.

## 1. Agrega el plugin

El plugin conecta Claude con tu cuenta y le enseña cómo se arma una charla. Inicias sesión con tu cuenta de Parallax: no hay ningún token que crear ni pegar.

### En claude.ai, la app de escritorio o Cowork

1. Abre **Customize › Plugins › Add › Add marketplace**, escribe `jbirky/parallax-agent` y luego agrega el plugin **parallax**.
2. En la pestaña **Connectors** del plugin, haz clic en **Connect**. Se abre el inicio de sesión de Parallax: inicia sesión y luego permite que Claude use tu cuenta.
3. Las skills necesitan ejecución de código, que está en **Settings › Capabilities**.

Un plugin que agregas en claude.ai también aparece en Claude Code.

### En Claude Code

Agrega el marketplace del plugin e instala el plugin:

```text
/plugin marketplace add jbirky/parallax-agent
/plugin install parallax@parallax-agent
```

Luego ejecuta `/mcp`, elige `plugin:parallax:parallax` y selecciona **Authenticate**. El inicio de sesión de Parallax se abre en tu navegador: inicia sesión y luego permite que Claude Code use tu cuenta. Comprueba la conexión:

```text
/parallax:connect
```

Claude te dice cuántas presentaciones puede ver, o qué falla y cómo solucionarlo.

## 2. Crea una charla

Pide una charla indicando el tema, la duración y el público. En Claude Code y Cowork hay un comando para eso:

```text
/parallax:new-talk an introduction to RC filters for second-year students, 15 minutes
```

En claude.ai, pídelo con palabras: "Haz una introducción de 15 minutos a los filtros RC para estudiantes de segundo año".

Claude trabaja como lo haría un orador cuidadoso:

1. Pregunta lo que necesita y no le dijiste, como el público o la duración.
2. Propone un esquema: títulos de diapositivas agrupados en secciones, cada una con sus minutos, que suman la duración de la charla. Luego se detiene y te espera.
3. Cuando apruebas o cambias el esquema, crea la presentación con un tema adecuado para el asunto y te da un enlace para abrirla en el editor.
4. Agrega las diapositivas mediante sus diseños, con notas del esquema, minutos, secciones y notas del orador, y construye diagramas, gráficos y ecuaciones como elementos de Parallax, no como imágenes.
5. Renderiza cada diapositiva que termina y corrige lo que se desborda, se superpone o es demasiado pequeño para leerse.

Abre el enlace para ver llegar las diapositivas. Puedes seguir editando mientras Claude trabaja: un cuadro de texto en el que estás escribiendo sigue siendo tuyo hasta que termines.

## 3. Convierte un artículo en una charla

Indica un id o enlace de arXiv, o la ruta de un PDF o de una carpeta con el código fuente en LaTeX, junto con la duración:

```text
/parallax:from-paper 2305.16790 12 minutes, for my group meeting
```

En Claude Code y Cowork, un agente `paper-reader` lee el artículo por su cuenta, para que el texto largo no ocupe tu conversación, y convierte a archivos PNG las figuras que probablemente use la charla. En claude.ai, Claude lo lee en el chat. Después, Claude te muestra la tesis del artículo y sus resultados principales, junto con el esquema que propone. Cuando lo apruebas, Claude crea la charla con las propias figuras del artículo subidas a las diapositivas y con sus créditos, además de sus ecuaciones clave. Revisa la presentación terminada, corrige lo que hay que corregir y te dice qué figuras quizá necesiten recortarse y qué dejó fuera.

::: warning
Las figuras pertenecen a los autores del artículo. Antes de compartir una charla públicamente, revisa la licencia del artículo: arXiv la muestra en la página del resumen. Claude te indica la licencia cuando la encuentra, y qué figuras, según el artículo, se reprodujeron con permiso de una editorial.
:::

## 4. Revisa una presentación

```text
/parallax:review my thesis defense, focus on the figures
```

Claude encuentra la presentación por su título (o toma la última que cambiaste), revisa cada diapositiva, mira la presentación completa en una sola imagen y te devuelve lo que hay que corregir, ordenado por importancia y con los números de diapositiva. Una revisión nunca cambia la presentación. Pídele a Claude que haga las correcciones con las que estés de acuerdo.

## Pedir con tus propias palabras

Los comandos son atajos. También puedes simplemente pedirlo, y Claude usa las skills del plugin cuando corresponden:

- "Convierte mis notas de talk.md en una charla de congreso de 12 minutos."
- "Agrega un diagrama de Feynman de la dispersión Compton a la diapositiva 4."
- "En la diapositiva 11, anota la ecuación, un término por clic."
- "Grafica results.csv en la diapositiva 6."
- "Haz que mi clase se vea como una presentación de Beamer."

## Qué incluye el plugin

| Parte | Qué hace |
|------|--------------|
| `/parallax:new-talk` | Un planteamiento, un esquema con minutos y luego las diapositivas, revisadas |
| `/parallax:from-paper` | Una charla a partir de un artículo de arXiv, un PDF o código fuente en LaTeX, con las propias figuras del artículo |
| `/parallax:review` | Revisa una presentación completa y ordena lo que hay que corregir |
| `/parallax:theme` | Diseña un tema a partir de una descripción, una marca, una imagen o una página web, lo prueba en tus diapositivas y lo guarda en tu biblioteca de temas |
| `/parallax:new-plugin` | Inicia un plugin de la comunidad, un nuevo tipo de elemento de diapositiva, a partir de la plantilla, y lo envía a revisión cuando esté listo |
| `/parallax:connect` | Comprueba la conexión e indica cómo solucionarla |
| `building-a-talk` | El flujo de trabajo: público, esquema, diseños, notas del orador, revisiones |
| `paper-to-talk`, `paper-reader` | Lee un artículo y lo convierte en el planteamiento de una charla, y pone sus figuras en las diapositivas con sus créditos |
| `scientific-figures`, `figure-builder` | Convierte tus datos, tu script de gráficos o tu figura de matplotlib (SVG o PDF) en un gráfico interactivo, o en una imagen cuando no se puede |
| `diagrams` | Elige el elemento integrado adecuado para cada tema: gráficos, circuitos, Feynman, lógica, cuerpo libre, Venn, diagramas de tiempos, Gantt, trazado de rayos, notación musical, geometría, TikZ |
| `math-and-notation` | Matemáticas en línea, ecuaciones anotadas, deducciones y química |
| `deck-themes`, `theme-designer` | Elige un tema según el asunto y el público, ajusta colores, fuentes y la hoja de estilos, diseña un estilo a partir de una referencia con el contraste comprobado y lo guarda en tu biblioteca de temas |
| `beamer-migration` | Pasa una charla de LaTeX Beamer a Parallax: la importa, coloca sus figuras y corrige lo que no se trasladó |
| `parallax-plugins`, `plugin-developer` | Crea un plugin de la comunidad a partir de la plantilla, lo comprueba según las reglas de Parallax y lo envía a revisión |
| `review-a-deck`, `deck-reviewer` | Revisa cada diapositiva, mira la presentación completa y ordena las correcciones |

Las skills funcionan en todas partes. Los comandos `/parallax:`, los agentes (`paper-reader`, `figure-builder`, `deck-reviewer`, `theme-designer`, `plugin-developer`) y el control de renderizado funcionan en Claude Code y Cowork. En claude.ai, Claude hace el trabajo de los agentes en el chat.

El plugin es de código abierto, con licencia MIT: [github.com/jbirky/parallax-agent](https://github.com/jbirky/parallax-agent).

### El control de renderizado

Cuando Claude termina un turno después de cambiar diapositivas sin haberlas mirado desde entonces, el plugin lo hace volver una vez para renderizar las diapositivas que cambió. Para desactivarlo, define `PARALLAX_RENDER_GATE=off` en el entorno en el que se inicia Claude Code.

## Sin el plugin: el servidor MCP

El servidor MCP de tu cuenta está en `https://parallax-presentations.com/mcp`. Una app que admite iniciar sesión en servidores MCP solo necesita esa dirección: agrégala como conector e inicia sesión en Parallax cuando la app te lo pida. El agente obtiene las mismas herramientas que con el plugin, pero no las skills del plugin, así que explícale mejor lo que quieres: primero un esquema, una idea por diapositiva y un renderizado de cada diapositiva que cambie.

En ChatGPT, los conectores que hacen cambios son para espacios de trabajo Business y Enterprise, y los agrega un administrador: un servidor MCP personalizado con esa dirección y OAuth como método de autenticación. En claude.ai, el plugin es la mejor opción, pero la dirección sola también funciona como conector personalizado, en **Customize › Connectors › Add › Add custom connector**.

### Con un token de acceso de IA

Para un script o un agente que no puede iniciar sesión, crea un token de acceso de IA:

1. En tu panel, haz clic en tu avatar, arriba a la derecha, y elige **Acceso de IA**.
2. Ponle nombre al token y elige cuánto dura: 30 días, 90 días o un año.
3. Deja activada la opción **Puede crear y cambiar presentaciones**. Si la desactivas, el token solo puede leer.
4. Haz clic en **Crear token** y luego en **Copiar**. El token se muestra una sola vez.

Envíalo en el encabezado `Authorization: Bearer plx_pat_…`. En Claude Code, por ejemplo:

```bash
claude mcp add --transport http parallax https://parallax-presentations.com/mcp \
  --header "Authorization: Bearer plx_pat_…"
```

En [Acceso de IA](./ai-access.md) encontrarás más información sobre los tokens, como a qué pueden acceder y cómo revocar uno.

El servidor le describe sus herramientas al agente. Entre ellas:

| Herramientas | Qué hacen |
|-------|--------------|
| `list_decks`, `create_deck`, `list_templates`, `list_themes` | Buscan tus presentaciones o crean una a partir de una plantilla o con un tema |
| `get_deck`, `get_slide`, `get_theme` | Leen el esquema, una diapositiva completa o el tema |
| `add_slide`, `update_slide`, `update_outline`, `apply_edits` | Agregan y rellenan diapositivas mediante sus diseños, planifican minutos y secciones, y hacen varios cambios a la vez |
| `add_element`, `get_element_guide` | Agregan gráficos, ecuaciones, tablas, código, TikZ, contenido HTML insertado y diagramas |
| `request_upload`, `add_image`, `add_dataset` | Envían imágenes y archivos de datos desde la computadora del agente |
| `import_plot` | Convierten una figura guardada desde matplotlib (SVG o PDF) en un gráfico interactivo de sus datos, capa por capa |
| `check_deck`, `render_slide`, `render_deck` | Detectan problemas en cada diapositiva y muestran las diapositivas como se presentan |
| `save_theme`, `submit_plugin` | Guardan el estilo de una presentación en tu biblioteca de temas y envían un plugin de la comunidad a revisión |

## En Claude o ChatGPT: una presentación

Para trabajar en una sola presentación desde una app de chat, ábrela, haz clic en **Compartir**, elige **Enlace de colaborador de IA…** y agrega el enlace a la app como conector. En [Colaboradores de IA](./ai-collaborators.md) están los pasos para cada app. Un enlace solo da acceso a esa presentación y no requiere iniciar sesión.

## Mantener el control

- **Apps conectadas:** cada app desde la que inicias sesión aparece en **Acceso de IA**, en **Apps conectadas**, con la fecha de su último uso. Una app conectada puede crear y cambiar presentaciones.
- **Deshacer:** antes de cada sesión de cambios se guarda una versión con el nombre de la app o del token, como "Antes de las ediciones de Claude". Restáurala desde **Historial**.
- **Solo lectura:** un token creado sin **Puede crear y cambiar presentaciones** puede leer tus presentaciones, pero no cambiarlas.
- **Límites del plan:** cada presentación nueva cuenta para tu plan. Al llegar al límite, se rechaza la solicitud del agente en lugar de crear una presentación que dejaría la más antigua en modo de solo lectura.
- **Desactivar:** en **Acceso de IA**, haz clic en el ícono de encendido junto a una app conectada, o en el ícono de la papelera junto a un token. El agente pierde el acceso de inmediato y desaparece de los avatares. **Permitir de nuevo** vuelve a darle acceso a una app.
- **Lo que aún no puede agregar:** videos, moléculas y plugins. El agente deja una nota en la diapositiva para que los agregues en el editor.

## Solución de problemas

| Qué pasa | Qué hacer |
|--------------|------------|
| Las herramientas de Parallax no aparecen en Claude Code, o `/parallax:connect` te pide iniciar sesión | Ejecuta `/mcp`, elige `plugin:parallax:parallax` y selecciona **Authenticate** |
| Claude en claude.ai no usa Parallax | Abre la pestaña **Connectors** del plugin y comprueba que Parallax esté conectado |
| Una app dice que Parallax la desactivó | La desactivaste en **Acceso de IA**. Haz clic en **Permitir de nuevo** junto a ella |
| Un token no funciona | Venció, se revocó o se escribió mal. Crea uno nuevo |
| Un token puede leer pero no cambiar presentaciones | Se creó sin **Puede crear y cambiar presentaciones**. Crea uno nuevo con esa opción activada |
| Se rechaza un cambio porque alguien está escribiendo | Alguien está editando ese cuadro de texto. El agente lo intenta más tarde o trabaja en otra diapositiva |
| Se rechaza una presentación nueva | Llegaste al límite de tu plan. Elimina una que ya no necesites o pídele al agente que trabaje en una existente |
