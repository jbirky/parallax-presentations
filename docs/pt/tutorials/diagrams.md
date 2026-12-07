---
source: c458b0c9a219
---

# Editor de diagramas

O editor de diagramas permite criar fluxogramas, diagramas de sistemas e outras ilustrações esquemáticas diretamente no Parallax, sem precisar de uma ferramenta externa.

## Abrir o editor de diagramas

1. Abra **Diagramas** na barra de ferramentas (ou **Inserir › Diagramas** na Barra de menus).
2. Selecione **Diagrama básico**.

O mesmo menu tem as outras ferramentas de diagrama:

- **Diagrama TikZ**, para diagramas que você também quer ter como código TikZ
- **Diagrama de Feynman** (veja [Diagramas de Feynman](/tutorials/feynman-diagrams))
- **Diagrama de circuito** (veja [Diagramas de circuito](/tutorials/circuit-diagrams))
- **Diagrama lógico** (veja [Diagramas lógicos](/tutorials/logic-diagrams))
- **Diagrama de corpo livre** (veja [Diagramas de corpo livre](/tutorials/free-body-diagrams))
- **Diagrama de Venn**, sombreando as regiões indicadas por uma expressão de conjuntos (veja [Diagramas de Venn](/tutorials/venn-diagrams))
- **Diagrama de temporização**, formas de onda e campos de registradores desenhados pelo WaveDrom (veja [Diagramas de temporização](/tutorials/timing-diagrams))
- **Diagrama de raios**, lentes, espelhos, prismas e vidro com cada raio traçado e a imagem encontrada (veja [Diagramas de raios](/tutorials/ray-diagrams))
- **Rede neural**, camadas escritas como texto e desenhadas como blocos, tensores, neurônios ou uma tabela, com cada formato e parâmetro calculado e cliques que ampliam até uma única unidade (veja [Redes neurais](/tutorials/neural-networks))
- **Gráfico de barras**, **Gráfico de linhas**, **Gráfico de cascata** e **Gráfico de pizza**, com os valores das categorias digitados ou colados de uma planilha (veja [Gráficos](/tutorials/charts))
- **Gráfico de Gantt**, tarefas em uma linha do tempo com marcos e dependências, a partir da sintaxe gantt do Mermaid (veja [Gráficos de Gantt](/tutorials/gantt-charts))
- **Notação musical**, pautas e notas escritas em notação ABC, construídas um compasso por vez e reproduzidas (veja [Notação musical](/tutorials/music-notation))
- **Geometria**, construções com régua e compasso cujos pontos podem ser arrastados (veja [Construções geométricas](/tutorials/geometry-constructions))
- **Molécula**, uma estrutura 3D para girar durante a apresentação (veja [Moléculas](/tutorials/molecules))
- **Tabela periódica**, que mostra os detalhes e os elétrons de cada elemento quando você aponta para ele (veja [Tabela periódica](/tutorials/periodic-table))
- **Harmônicos esféricos**, desenhados como lóbulos, uma esfera colorida, uma forma vibrante, um mapa do céu ou uma tabela, para girar durante a apresentação (veja [Harmônicos esféricos](/tutorials/spherical-harmonics))

O editor de diagramas abre em uma janela de tela cheia, com uma tela de desenho escura e um painel de ferramentas à esquerda.

## Adicionar formas

1. Clique em uma ferramenta de forma no painel à esquerda: **Retângulo**, **Retângulo arredondado**, **Círculo** ou **Losango**.
2. Clique em qualquer lugar da tela de desenho para posicionar a forma.
3. A ferramenta volta automaticamente para **Selecionar / Mover** depois que você posiciona uma forma.

## Adicionar rótulos de texto

- **Clique duas vezes** em uma forma para digitar um rótulo diretamente na tela de desenho.
- Ou selecione uma forma e digite no campo **Rótulo** do painel à esquerda.

Pressione Enter ou clique fora para confirmar.

## Conectar formas com setas

1. Clique na ferramenta **Seta** no painel à esquerda.
2. Clique na forma de **origem** (ela fica destacada em branco).
3. Clique na forma de **destino**.

Uma seta é desenhada entre as duas formas. As setas se conectam automaticamente à borda mais próxima de cada forma e se atualizam quando as formas são movidas.

## Estilizar formas

Antes de posicionar uma forma, escolha as cores na seção **Estilo**:

- **Preenchimento**: a cor de fundo da forma (clique no botão hachurado para não usar preenchimento)
- **Traço**: a cor da borda da forma

Para mudar o estilo de uma forma existente, selecione-a e clique em **Aplicar cores** na seção Selecionado.

## Mover e editar formas

- Clique em uma forma para selecioná-la (destaque em branco)
- Arraste para movê-la
- Clique duas vezes para editar o rótulo
- Clique em **Excluir** no painel à esquerda para removê-la

## Inserir o diagrama

Clique em **Inserir diagrama** no canto superior direito. O diagrama é inserido como um elemento SVG no slide atual. Você pode redimensioná-lo e reposicioná-lo como qualquer outro elemento.

::: tip
O SVG exportado tem fundo transparente, então funciona com qualquer cor de fundo de slide. As cores das formas são mantidas exatamente como você as definiu.
:::

## Exemplos de uso

- Diagramas de arquitetura de software
- Fluxogramas de processos
- Árvores de decisão
- Diagramas de topologia de rede
- Mapas conceituais
