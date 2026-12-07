---
source: 023d2b9821ca
---

# Acceso para IA

**Acceso para IA**, en el menú de tu avatar en el panel, es donde ves y controlas los agentes de IA que trabajan en toda tu cuenta. Un agente con este acceso puede listar tus presentaciones, crear otras nuevas a partir de una plantilla o un tema, y cambiar las que puedes editar mientras lo ves. El acceso para IA forma parte de la versión en la nube de Parallax.

La mayoría de los agentes inician sesión con tu cuenta de Parallax: Claude con el plugin de Parallax, en claude.ai, la app de escritorio, Cowork o Claude Code, y ChatGPT u otra app MCP a través del servidor MCP de tu cuenta. El tutorial [Agentes de IA](./ai-agents.md) explica cada caso paso a paso. Para un script, o un agente que no puede iniciar sesión, en su lugar creas un token de acceso para IA.

Para compartir una sola presentación con una app de chat de IA como claude.ai o ChatGPT, usa un [enlace de colaborador de IA](./ai-collaborators.md).

## Apps conectadas

Cada app desde la que inicias sesión aparece en **Apps conectadas**, dentro de **Acceso para IA**, con su nombre, su sitio y la última vez que se usó. Una app conectada puede crear y cambiar presentaciones, igual que un token con **Puede crear y cambiar presentaciones**.

Haz clic en el ícono de encendido junto a una app para desactivarla: pierde el acceso de inmediato, aunque vuelva a iniciar sesión. **Permitir de nuevo** le devuelve el acceso.

## Qué puede hacer la IA

Con sesión iniciada o con un token, una IA tiene todas las herramientas de un enlace de colaborador de IA, en cualquier presentación que puedas abrir, y seis más:

| Herramienta | Qué hace |
|------|--------------|
| `list_decks` | Lista tus presentaciones, las que se compartieron contigo y las de tus equipos, con sus id |
| `create_deck` | Crea una presentación, en blanco con un tema o a partir de una plantilla |
| `list_templates` | Lista las plantillas desde las que puede empezar |
| `list_themes` | Lista los temas, con el aspecto de cada uno |
| `save_theme` | Guarda el aspecto de una presentación en tu biblioteca de temas, o en la de tu equipo, para tus otras presentaciones |
| `submit_plugin` | Envía a revisión un plugin de la comunidad desde su repositorio de GitHub e indica el estado de sus versiones |

Cada una de las demás herramientas identifica su presentación por id o por su título exacto. La IA puede ver lo que tú puedes ver y cambiar lo que tú puedes editar: una presentación que solo puedes ver, o una que supera el límite de tu plan, la puede leer pero no cambiar.

Sus cambios aparecen en el editor a medida que los hace, con el nombre de la app o del token en los avatares, y se guarda una versión antes de cada sesión en una presentación, así que puedes deshacerlos desde **Historial**.

Una presentación nueva cuenta para tu plan como cualquier otra. Cuando llegas al límite de tu plan, la IA recibe un rechazo en lugar de crear una presentación que dejaría tu presentación más antigua en solo lectura.

## Tokens de acceso para IA

### Crear un token

1. En tu panel, haz clic en tu avatar arriba a la derecha y elige **Acceso para IA**.
2. Ponle un nombre al token, como "Scripts del laboratorio", y elige cuánto dura: 30 días, 90 días o un año.
3. Deja activada la opción **Puede crear y cambiar presentaciones**, o desactívala para un token que solo lee.
4. Haz clic en **Crear token** y luego en **Copiar**.

El token se muestra una sola vez. Si lo pierdes, crea uno nuevo y revoca el anterior.

### Usar un token

Envía el token al servidor MCP de tu cuenta, `https://parallax-presentations.com/mcp`, en el encabezado `Authorization: Bearer plx_pat_…`. En Claude Code, por ejemplo:

```bash
claude mcp add --transport http parallax https://parallax-presentations.com/mcp \
  --header "Authorization: Bearer plx_pat_…"
```

Cualquier otro cliente MCP que pueda enviar un encabezado funciona de la misma manera.

### Revocar un token

Vuelve a abrir **Acceso para IA** y haz clic en el ícono de papelera junto al token. El agente que lo usa pierde el acceso de inmediato y desaparece de los avatares.
