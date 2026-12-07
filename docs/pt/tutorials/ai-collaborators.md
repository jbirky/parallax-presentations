---
source: 692eeb26904e
---

# Colaboradores de IA

Dê a um app de chat com IA, como o Claude ou o ChatGPT, um link para uma das suas apresentações, e a IA trabalha nela com você enquanto vocês conversam: "o que está faltando nesta palestra?", "transforme meu roteiro em slides", "enxugue o slide 4". Ela aparece na apresentação como mais um editor, e as alterações dela surgem à medida que são feitas. Os links de colaborador de IA fazem parte da versão em nuvem do Parallax.

## Criar um link

1. Abra a apresentação e clique em **Compartilhar**, ao lado de **Apresentar**, no canto superior direito.
2. Escolha **Link de colaborador de IA…**.
3. Dê um nome ao link, como "Claude", e escolha por quanto tempo ele vale: 7, 30 ou 90 dias, ou para sempre.
4. Clique em **Criar link** e depois em **Copiar**.

O link é mostrado uma única vez. Se você perdê-lo, crie um novo e revogue o antigo.

## Adicionar o link ao seu app de IA

| App | Onde o link entra |
|-----|---------------------|
| Claude (claude.ai e Claude Desktop) | **Customize › Connectors › Add › Add custom connector**. Cole o link e escolha **No sign-in**. |
| Claude Code | `claude mcp add --transport http parallax <link>` |
| ChatGPT (na web) | **Plugins › + › Add custom MCP server**. Cole o link como **Server URL**, escolha **No authentication** e crie-o como plugin. |
| Outros apps | Qualquer app que aceite um servidor MCP remoto pela URL, sem autenticação. |

Algumas coisas a saber:

- O plano gratuito do Claude permite um conector personalizado, ou seja, uma apresentação por vez.
- Nos planos Team e Enterprise do Claude, só um Owner pode adicionar conectores, e eles são adicionados para todos da organização. Em vez disso, adicione os links a uma conta pessoal.
- O plano gratuito do ChatGPT também pode adicionar um link como plugin. Digite **@** e escolha o plugin em cada mensagem em que quiser usá-lo. Em workspaces Business e Enterprise, só administradores podem adicionar plugins.
- Se for colado numa mensagem do chat, o link abre uma página com a apresentação em texto, que a IA consegue ler, mas não usar para se conectar.

## O que a IA pode fazer

Depois que o link é adicionado, a IA tem ferramentas para ler a apresentação e para alterá-la:

| Ferramenta | O que faz |
|------|--------------|
| `get_deck` | Lê o roteiro: o número, o título, o layout e os minutos de cada slide, o que há nele e, resumidas, as notas de roteiro e do apresentador |
| `get_slide` | Lê um slide por completo: cada elemento com posição e tamanho, seu texto, o que acontece ao clicar nele e avisos sobre o que passa das bordas do slide ou se sobrepõe |
| `get_theme` | Lê o tema: cores, fontes e estilos de texto, a folha de estilos da apresentação com as regras omitidas e o que uma folha de estilos pode alterar |
| `render_slide` | Vê um slide como imagem, como ele fica na apresentação com todas as etapas visíveis, para conferir como ficaram as alterações |
| `render_deck` | Vê todos os slides de uma vez, pequenos e numerados, para revisar a apresentação inteira num relance |
| `check_deck` | Lista os problemas de cada slide sem desenhá-los: texto fora das bordas ou sobreposto, slides sem título ou com palavras demais, texto pequeno, imagens sem texto alternativo, citações, notas do apresentador e minutos faltando |
| `show_deck` | Mostra a apresentação no chat, ao vivo, nos apps que permitem (veja abaixo); nos demais, dá um link para abri-la no editor |
| `list_datasets` | Lê os conjuntos de dados vinculados à apresentação (**Ferramentas › Conjuntos de dados…**): colunas, tamanhos e primeiras linhas |
| `add_slide`, `update_slide` | Adiciona um slide em um layout ou altera um: layout, título, subtítulo e texto do corpo, notas do apresentador, minutos e fundo |
| `move_slide`, `delete_slide` | Move ou exclui um slide |
| `add_element`, `update_element`, `delete_element` | Adiciona caixa de texto, forma, gráfico, equação, tabela, bloco de código, imagem LaTeX ou TikZ, linha do tempo, enquete com o público, incorporação HTML ou diagrama; move, redimensiona ou exclui qualquer elemento; altera o conteúdo de um elemento |
| `add_image`, `request_upload` | Adiciona uma imagem, com texto alternativo: de um endereço público na web, como um arquivo pequeno criado por ela mesma ou de um arquivo enviado a um endereço de upload de uso único (o Claude Code envia com `curl`). As imagens ficam com os uploads da apresentação, no armazenamento do dono. Um arquivo de dados enviado do mesmo jeito vira um conjunto de dados |
| `add_dataset` | Adiciona dados (CSV, TSV ou JSON) como um dos seus conjuntos de dados, vinculado à apresentação para os gráficos usarem. Nunca substitui um conjunto de dados seu: um nome que você já usa ganha `_2` |
| `get_element_guide` | Lê como descrever um gráfico ou diagrama: campos, modelos e um exemplo |
| `update_outline` | Altera as notas de roteiro, os minutos e a seção de um slide, nunca o que está no slide |
| `update_deck` | Altera título, tema, fonte, estilos de texto (o tamanho de títulos, subtítulos e texto do corpo, e a fonte e o peso dos subtítulos), as cores e a folha de estilos próprias da apresentação (como as abas Personalizar e CSS do painel Temas as definem), transição e duração da palestra |
| `import_beamer` | Transforma código-fonte LaTeX Beamer em slides, como **Arquivo › Importar › LaTeX Beamer…**, com as referências citadas |
| `apply_edits` | Faz várias dessas alterações de uma vez, tudo ou nada |

A IA preenche os slides pelos layouts, então o texto dela fica nos lugares do layout e encolhe para caber. Ela escreve em Markdown, com `$…$` para matemática e `[@key]` para citações. A tinta que você desenhou ao apresentar e seus ensaios nunca são lidos nem alterados.

Além de texto, a IA pode adicionar e alterar gráficos (2D e 3D, controles deslizantes, campos vetoriais e dados dos seus conjuntos de dados), equações com partes rotuladas, tabelas, código, imagens LaTeX e TikZ, linhas do tempo, visualizadores de imagens (zoom profundo e comparação), incorporações HTML com seu próprio JavaScript (um gráfico JSXGraph ou D3, por exemplo), diagramas de circuitos, de Feynman, lógicos, de corpo livre, de Venn, de tempo, de raios, de geometria e de redes neurais, gráficos de Gantt, notação musical, a tabela periódica e harmônicos esféricos. Os gráficos e diagramas dela são verificados como os editores deles verificam, então um erro é detectado antes de chegar ao slide, e ela pode olhar o slide para ver como ficou. Os diagramas costumam partir dos mesmos modelos que os editores deles oferecem.

Uma incorporação HTML escrita pela IA roda isolada do resto da apresentação, como uma que você cola. Ela pode adicionar imagens, mas não vídeos, moléculas nem plugins; ela os descreve, e você os adiciona. Mas pode movê-los e redimensioná-los. Alterar uma caixa de texto substitui todo o texto dela, então cores e tamanhos definidos à mão lá dentro se perdem.

## Acompanhar o trabalho

Enquanto a IA trabalha, ela aparece nos avatares no topo do editor, com o nome do link e um ícone de robô, no slide em que está trabalhando. Clique nela para ir até esse slide. Os elementos que ela acabou de alterar ficam contornados com o nome dela. Ela sai dos avatares dois minutos depois de parar.

As alterações dela chegam na hora a todas as cópias abertas da apresentação, como as de outros editores.

Você também pode acompanhar pelo chat. Nos apps que mostram MCP Apps, entre eles o claude.ai e o ChatGPT, o `show_deck` da IA abre a apresentação num visualizador abaixo da mensagem. Alguns segundos depois de cada alteração, o visualizador recarrega no slide que a IA alterou. Desmarque **Acompanhar alterações** para ficar no slide em que você está. A IA sabe qual slide você está vendo, então "encurte este título" se refere a esse slide. **Abrir no editor** abre a apresentação no Parallax, e **Tela cheia** ocupa a janela do chat, onde o app permite. O visualizador mostra a apresentação como ela é apresentada, a partir de um link que para de funcionar depois de meia hora; ele obtém um novo sozinho. Ele para de acompanhar as alterações se o link for revogado.

Alguns apps não deixam o visualizador mostrar páginas de parallax-presentations.com no chat; o Claude não deixa na maioria dos conectores que você mesmo adiciona. Nesses casos, o visualizador desenha a apresentação por conta própria, a partir dos mesmos arquivos. Elementos que mostram outra página num quadro, como plugins e sites incorporados, ficam em branco ali; **Abrir no editor** os mostra.

- **Desfazer uma sessão.** Antes da primeira alteração da IA depois de meia hora sem nenhuma, é salva uma versão chamada "Antes das edições de Claude" (com o nome do link). Para desfazer a sessão, restaure essa versão em **Histórico**. Cada apresentação guarda as cinco versões mais recentes desse tipo.
- **O que você está digitando é seu.** A IA não pode alterar uma caixa de texto em que você está digitando nem um elemento cujo editor você está com aberto. Ela fica sabendo quem está com ele, então pode esperar ou trabalhar em outra coisa.

## Gerenciar links

Escolha **Compartilhar › Link de colaborador de IA…** de novo para ver todos os links da apresentação, quando cada um expira e quando foi usado pela última vez.

| Para | Faça isto |
|----|---------|
| Fazer um link durar mais 30 dias | Clique no botão de renovar dele. O link continua o mesmo. |
| Fazer um link parar de funcionar | Clique no botão de revogar dele. O app de IA perde o acesso na hora. |

Uma apresentação pode ter até 10 links. Só o dono pode criá-los, renová-los ou revogá-los; os editores não os veem.

## Manter os links privados

Qualquer pessoa que tenha um link pode ler e alterar a apresentação por meio dele, então trate-o como uma senha. Não o cole em nenhum lugar público e revogue-o quando terminar. Links que expiram são a opção mais segura.

Se um app de IA disser que o link não funciona, ele foi revogado ou expirou, ou a apresentação foi excluída. Crie um novo.
