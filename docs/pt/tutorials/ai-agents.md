---
source: e8f725945a2a
---

# Agentes de IA: Claude e MCP

Um agente de IA pode montar uma palestra no Parallax enquanto você acompanha: ele planeja a palestra com você, adiciona os slides com diagramas, matemática e notas do apresentador, e confere cada slide que alterou. O agente roda no seu próprio app de IA, na sua própria assinatura; o Parallax dá a ele as ferramentas para ler e alterar apresentações, por meio de um servidor MCP. Os agentes de IA fazem parte da versão em nuvem do Parallax.

Há quatro formas de conectar um agente:

| Você usa | Conecte com | O agente trabalha em |
|---------|--------------|--------------------|
| Claude: claude.ai, o app para desktop, Cowork ou Claude Code | O plugin do Parallax, fazendo login | Toda a sua conta |
| ChatGPT ou outro app MCP | O servidor MCP da sua conta, `/mcp`, fazendo login | Toda a sua conta |
| Um script, ou um agente que não consegue fazer login | `/mcp` e um token de acesso de IA | Toda a sua conta |
| Claude ou ChatGPT, para uma apresentação | Um [link de colaborador de IA](./ai-collaborators.md) | Uma apresentação |

Este tutorial configura a primeira e depois mostra as outras. Qualquer que seja a opção, o agente aparece nos avatares da apresentação, as alterações dele surgem à medida que ele as faz, e uma versão é salva antes de ele começar, para que você possa desfazer o trabalho dele em **Histórico**.

## 1. Adicione o plugin

O plugin conecta o Claude à sua conta e ensina a ele como uma palestra é montada. Você faz login com sua conta do Parallax: não há token para criar nem colar.

### No claude.ai, no app para desktop ou no Cowork

1. Abra **Customize › Plugins › Add › Add marketplace**, digite `jbirky/parallax-agent` e adicione o plugin **parallax**.
2. Na aba **Connectors** do plugin, clique em **Connect**. O login do Parallax abre: faça login e permita que o Claude use sua conta.
3. As skills precisam de execução de código, que fica em **Settings › Capabilities**.

Um plugin adicionado no claude.ai também aparece no Claude Code.

### No Claude Code

Adicione o marketplace do plugin e instale o plugin:

```text
/plugin marketplace add jbirky/parallax-agent
/plugin install parallax@parallax-agent
```

Em seguida, execute `/mcp`, escolha `plugin:parallax:parallax` e selecione **Authenticate**. O login do Parallax abre no seu navegador: faça login e permita que o Claude Code use sua conta. Verifique a conexão:

```text
/parallax:connect
```

O Claude informa quantas apresentações consegue ver, ou o que está errado e como corrigir.

## 2. Monte uma palestra

Peça uma palestra informando o tema, a duração e o público. No Claude Code e no Cowork há um comando para isso:

```text
/parallax:new-talk an introduction to RC filters for second-year students, 15 minutes
```

No claude.ai, peça com suas palavras: "Faça uma introdução de 15 minutos sobre filtros RC para alunos do segundo ano."

O Claude trabalha como um palestrante cuidadoso:

1. Ele pergunta o que precisa saber e você não disse, como o público ou a duração.
2. Ele propõe um roteiro: títulos de slides organizados em seções, cada um com seus minutos, somando a duração da palestra. Depois para e espera por você.
3. Quando você aprova ou altera o roteiro, ele cria a apresentação com um tema adequado ao assunto e envia um link para abri-la no editor.
4. Ele adiciona os slides pelos layouts, com notas de roteiro, minutos, seções e notas do apresentador, e monta diagramas, gráficos e equações como elementos do Parallax, não como imagens.
5. Ele renderiza cada slide que termina e corrige o que transborda, se sobrepõe ou está pequeno demais para ler.

Abra o link para ver os slides chegando. Você pode continuar editando enquanto o Claude trabalha: uma caixa de texto em que você está digitando continua sendo sua até você terminar.

## 3. Transforme um artigo em palestra

Informe um id ou link do arXiv, ou o caminho de um PDF ou de uma pasta com o código-fonte LaTeX, junto com a duração:

```text
/parallax:from-paper 2305.16790 12 minutes, for my group meeting
```

No Claude Code e no Cowork, um agente `paper-reader` lê o artigo por conta própria, para que o texto longo fique fora da sua conversa, e converte em arquivos PNG as figuras que a palestra provavelmente vai usar; no claude.ai, o Claude lê o artigo no chat. Em seguida, o Claude mostra a tese e os principais resultados do artigo, com o roteiro que propõe. Depois que você aprova, o Claude monta a palestra com as próprias figuras do artigo enviadas para os slides e com os devidos créditos, além das equações principais. Ele revisa a apresentação pronta, corrige o que precisa ser corrigido e informa quais figuras podem precisar de corte e o que ficou de fora.

::: warning
As figuras pertencem aos autores do artigo. Antes de compartilhar uma palestra publicamente, verifique a licença do artigo: o arXiv a mostra na página do resumo. O Claude informa a licença quando a encontra, e quais figuras o artigo diz terem sido reproduzidas com permissão de uma editora.
:::

## 4. Revise uma apresentação

```text
/parallax:review my thesis defense, focus on the figures
```

O Claude encontra a apresentação pelo título (ou pega a que você alterou por último), verifica cada slide, olha a apresentação inteira em uma única imagem e devolve o que corrigir, em ordem de importância, com os números dos slides. Uma revisão nunca altera a apresentação. Peça ao Claude para fazer as correções com as quais você concorda.

## Pedindo com suas próprias palavras

Os comandos são atalhos. Você também pode simplesmente pedir, e o Claude usa as skills do plugin quando elas se aplicam:

- "Transforme minhas notas em talk.md em uma palestra de conferência de 12 minutos."
- "Adicione um diagrama de Feynman do espalhamento Compton ao slide 4."
- "No slide 11, anote a equação, um termo por clique."
- "Plote results.csv no slide 6 como um gráfico."
- "Deixe minha aula com cara de apresentação Beamer."

## O que vem no plugin

| Parte | O que faz |
|------|--------------|
| `/parallax:new-talk` | Um briefing, um roteiro com minutos e depois os slides, verificados |
| `/parallax:from-paper` | Uma palestra a partir de um artigo do arXiv, um PDF ou código-fonte LaTeX, com as próprias figuras do artigo |
| `/parallax:review` | Revisa uma apresentação inteira e ordena o que corrigir |
| `/parallax:theme` | Cria um tema a partir de uma descrição, uma marca, uma imagem ou uma página web, testa nos seus slides e salva na sua biblioteca de temas |
| `/parallax:new-plugin` | Inicia um plugin da comunidade, um novo tipo de elemento de slide, a partir do modelo, e o envia para revisão quando você estiver pronto |
| `/parallax:connect` | Verifica a conexão e diz como corrigi-la |
| `building-a-talk` | O fluxo de trabalho: público, roteiro, layouts, notas do apresentador, verificações |
| `paper-to-talk`, `paper-reader` | Transforma um artigo em um briefing de palestra e coloca as figuras nos slides com crédito |
| `scientific-figures`, `figure-builder` | Transforma seus dados, script de plotagem ou figura do matplotlib (SVG ou PDF) em um gráfico dinâmico, ou em uma imagem quando não é possível |
| `diagrams` | Escolhe o elemento integrado para cada assunto: grafos, circuitos, Feynman, lógica, diagramas de corpo livre, Venn, diagramas de tempo, Gantt, diagramas de raios, notação musical, geometria, TikZ |
| `math-and-notation` | Matemática em linha, equações anotadas, deduções e química |
| `deck-themes`, `theme-designer` | Escolhe um tema para o assunto e o público, ajusta cores, fontes e a folha de estilos, cria um visual a partir de uma referência com o contraste verificado e o guarda na sua biblioteca de temas |
| `beamer-migration` | Leva uma palestra em LaTeX Beamer para o Parallax: importa, insere as figuras e corrige o que não foi transferido |
| `parallax-plugins`, `plugin-developer` | Cria um plugin da comunidade a partir do modelo, verifica se segue as regras do Parallax e o envia para revisão |
| `review-a-deck`, `deck-reviewer` | Verifica cada slide, olha a apresentação inteira, ordena as correções |

As skills funcionam em qualquer lugar. Os comandos `/parallax:`, os agentes (`paper-reader`, `figure-builder`, `deck-reviewer`, `theme-designer`, `plugin-developer`) e a verificação de renderização rodam no Claude Code e no Cowork; no claude.ai, o Claude faz o trabalho dos agentes no chat.

O plugin é de código aberto, sob a licença MIT: [github.com/jbirky/parallax-agent](https://github.com/jbirky/parallax-agent).

### A verificação de renderização

Quando o Claude encerra uma resposta depois de alterar slides sem tê-los visto desde então, o plugin o manda de volta uma vez para renderizar os slides que alterou. Para desativar isso, defina `PARALLAX_RENDER_GATE=off` no ambiente em que o Claude Code é iniciado.

## Sem o plugin: o servidor MCP

O servidor MCP da sua conta fica em `https://parallax-presentations.com/mcp`. Um app que permite fazer login em servidores MCP só precisa desse endereço: adicione-o como conector e faça login no Parallax quando o app pedir. O agente recebe as mesmas ferramentas que com o plugin, mas não as skills do plugin, então explique melhor o que você quer: primeiro um roteiro, uma ideia por slide, uma renderização de cada slide que ele alterar.

No ChatGPT, conectores que fazem alterações são para workspaces Business e Enterprise, adicionados por um administrador: um servidor MCP personalizado com esse endereço e OAuth como autenticação. No claude.ai, o plugin é o melhor caminho, mas o endereço sozinho também funciona como conector personalizado, em **Customize › Connectors › Add › Add custom connector**.

### Com um token de acesso de IA

Para um script, ou um agente que não consegue fazer login, crie um token de acesso de IA:

1. No seu painel, clique no seu avatar no canto superior direito e escolha **Acesso de IA**.
2. Dê um nome ao token e escolha quanto tempo ele dura: 30 dias, 90 dias ou um ano.
3. Deixe **Pode criar e alterar apresentações** ligado. Desligado, o token só lê.
4. Clique em **Criar token** e depois em **Copiar**. O token é mostrado uma única vez.

Envie-o no cabeçalho `Authorization: Bearer plx_pat_…`. No Claude Code, por exemplo:

```bash
claude mcp add --transport http parallax https://parallax-presentations.com/mcp \
  --header "Authorization: Bearer plx_pat_…"
```

[Acesso de IA](./ai-access.md) traz mais detalhes sobre tokens, como o que eles podem acessar e como revogar um.

O servidor descreve suas ferramentas para o agente. Entre elas:

| Ferramentas | O que fazem |
|-------|--------------|
| `list_decks`, `create_deck`, `list_templates`, `list_themes` | Encontram suas apresentações, ou criam uma a partir de um modelo ou com um tema |
| `get_deck`, `get_slide`, `get_theme` | Leem o roteiro, um slide completo ou o tema |
| `add_slide`, `update_slide`, `update_outline`, `apply_edits` | Adicionam e preenchem slides pelos layouts, planejam minutos e seções, fazem várias alterações de uma vez |
| `add_element`, `get_element_guide` | Adicionam gráficos, equações, tabelas, código, TikZ, incorporações HTML e diagramas |
| `request_upload`, `add_image`, `add_dataset` | Enviam imagens e arquivos de dados do computador do agente |
| `import_plot` | Transforma uma figura salva do matplotlib (SVG ou PDF) em um gráfico dinâmico dos seus dados, camada por camada |
| `check_deck`, `render_slide`, `render_deck` | Encontram problemas em cada slide e mostram os slides como são apresentados |
| `save_theme`, `submit_plugin` | Guardam o visual de uma apresentação na sua biblioteca de temas; enviam um plugin da comunidade para revisão |

## No Claude ou no ChatGPT: uma apresentação

Para trabalhar em uma apresentação em um app de chat, abra-a, clique em **Compartilhar**, escolha **Link de colaborador de IA…** e adicione o link ao app como conector. [Colaboradores de IA](./ai-collaborators.md) traz os passos para cada app. Um link dá acesso apenas àquela apresentação e não exige login.

## Mantendo o controle

- **Apps conectados:** cada app em que você faz login aparece em **Acesso de IA**, em **Apps conectados**, com a data do último uso. Um app conectado pode criar e alterar apresentações.
- **Desfazer:** uma versão é salva antes de cada sessão de alterações, com o nome do app ou do token, como "Antes das edições do Claude". Restaure-a em **Histórico**.
- **Somente leitura:** um token criado sem **Pode criar e alterar apresentações** pode ler suas apresentações, mas não alterá-las.
- **Limites do plano:** uma nova apresentação conta para o seu plano. No limite, o agente é recusado em vez de criar uma apresentação que deixaria a sua mais antiga somente leitura.
- **Desativar:** em **Acesso de IA**, clique no ícone de energia ao lado de um app conectado, ou no ícone de lixeira ao lado de um token. O agente perde o acesso na hora e sai dos avatares. **Permitir de novo** libera o acesso de um app outra vez.
- **O que ele ainda não consegue adicionar:** vídeo, moléculas e plugins. O agente deixa uma nota no slide para você adicioná-los no editor.

## Solução de problemas

| O que acontece | O que fazer |
|--------------|------------|
| As ferramentas do Parallax não aparecem no Claude Code, ou `/parallax:connect` pede para fazer login | Execute `/mcp`, escolha `plugin:parallax:parallax` e selecione **Authenticate** |
| O Claude no claude.ai não usa o Parallax | Abra a aba **Connectors** do plugin e verifique se o Parallax está conectado |
| Um app diz que o Parallax o desativou | Você o desativou em **Acesso de IA**. Clique em **Permitir de novo** ao lado dele lá |
| Um token não funciona | Ele expirou, foi revogado ou foi digitado errado. Crie um novo |
| Um token lê, mas não altera apresentações | Ele foi criado sem **Pode criar e alterar apresentações**. Crie um novo com essa opção ligada |
| Uma alteração é recusada porque alguém está digitando | Alguém está editando aquela caixa de texto. O agente tenta de novo mais tarde ou trabalha em outro slide |
| Uma nova apresentação é recusada | Você atingiu o limite do seu plano. Exclua uma de que não precisa mais, ou peça ao agente para trabalhar em uma existente |
