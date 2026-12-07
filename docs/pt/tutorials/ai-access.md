---
source: 023d2b9821ca
---

# Acesso de IA

O **Acesso de IA**, no menu do seu avatar no painel, é onde você vê e controla os agentes de IA que trabalham em toda a sua conta. Um agente ali pode listar suas apresentações, criar novas a partir de um modelo ou de um tema e alterar as que você pode editar enquanto você acompanha. O Acesso de IA faz parte da versão em nuvem do Parallax.

A maioria dos agentes entra com a sua conta Parallax: o Claude com o plugin do Parallax, no claude.ai, no app para desktop, no Cowork ou no Claude Code, e o ChatGPT ou outro app MCP pelo servidor MCP da sua conta. O tutorial [Agentes de IA](./ai-agents.md) explica cada um. Para um script, ou um agente que não consegue entrar, você cria um token de acesso de IA.

Para compartilhar uma única apresentação com um app de chat de IA como o claude.ai ou o ChatGPT, use um [link de colaborador de IA](./ai-collaborators.md).

## Apps conectados

Cada app pelo qual você entra aparece em **Apps conectados** no **Acesso de IA**, com o nome, o site e quando foi usado pela última vez. Um app conectado pode criar e alterar apresentações, como um token com **Pode criar e alterar apresentações**.

Clique no ícone de energia ao lado de um app para desativá-lo: ele perde o acesso na hora, mesmo que entre de novo. **Permitir de novo** devolve o acesso.

## O que a IA pode fazer

Conectada ou com um token, a IA tem todas as ferramentas de um link de colaborador de IA, em qualquer apresentação que você possa abrir, e mais seis:

| Ferramenta | O que faz |
|------|--------------|
| `list_decks` | Lista suas apresentações, as compartilhadas com você e as das suas equipes, com seus ids |
| `create_deck` | Cria uma apresentação, em branco com um tema ou a partir de um modelo |
| `list_templates` | Lista os modelos a partir dos quais ela pode começar |
| `list_themes` | Lista os temas, com a aparência de cada um |
| `save_theme` | Salva o visual de uma apresentação na sua biblioteca de temas, ou na da sua equipe, para suas outras apresentações |
| `submit_plugin` | Envia um plugin da comunidade a partir do repositório no GitHub para revisão e informa a situação de suas versões |

Cada uma das outras ferramentas identifica a apresentação pelo id ou pelo título exato. A IA pode ver o que você pode ver e alterar o que você pode editar: uma apresentação que você só visualiza, ou que passou do limite do seu plano, ela pode ler, mas não alterar.

As alterações aparecem no editor à medida que são feitas, com o nome do app ou do token nos avatares, e uma versão é salva antes de cada sessão em uma apresentação, para que você possa desfazê-las pelo **Histórico**.

Uma nova apresentação conta para o seu plano como qualquer outra. Quando você está no limite do plano, a IA é recusada em vez de criar uma apresentação que deixaria a sua mais antiga somente leitura.

## Tokens de acesso de IA

### Criar um token

1. No painel, clique no seu avatar no canto superior direito e escolha **Acesso de IA**.
2. Dê um nome ao token, como "Scripts do laboratório", e escolha quanto tempo ele dura: 30 dias, 90 dias ou um ano.
3. Deixe **Pode criar e alterar apresentações** ligado, ou desligue para um token que só lê.
4. Clique em **Criar token** e depois em **Copiar**.

O token é exibido só uma vez. Se você o perder, crie um novo e revogue o antigo.

### Usar um token

Envie o token ao servidor MCP da sua conta, `https://parallax-presentations.com/mcp`, no cabeçalho `Authorization: Bearer plx_pat_…`. No Claude Code, por exemplo:

```bash
claude mcp add --transport http parallax https://parallax-presentations.com/mcp \
  --header "Authorization: Bearer plx_pat_…"
```

Qualquer outro cliente MCP que consiga enviar um cabeçalho funciona da mesma forma.

### Revogar um token

Abra o **Acesso de IA** de novo e clique no ícone de lixeira ao lado do token. O agente que o usa perde o acesso na hora e sai dos avatares.
