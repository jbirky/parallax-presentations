---
source: c14937fb3c70
---

# Tabela periódica

Coloque uma tabela periódica interativa em um slide. Durante a apresentação, aponte para um elemento para ver os detalhes dele e sua estrutura eletrônica no espaço acima dos metais de transição, e clique nele para mantê-lo ali enquanto você fala sobre ele. Os dados dos 118 elementos são do PubChem.

## Como adicionar

Abra **Diagramas** na barra de ferramentas e clique em **Tabela periódica**. A tabela inteira vai para o slide, no maior tamanho que couber, com cores adequadas ao fundo do slide, mostrando o ferro no cartão. Todo o resto é definido no painel à direita.

## Durante a apresentação

- **Aponte para uma célula** para mostrar esse elemento no cartão.
- **Clique em uma célula** para fixá-la: o cartão continua mostrando o elemento quando o ponteiro se afasta. Clique de novo, ou pressione **Esc**, para soltar. Em uma tela sensível ao toque, toque para fixar.
- **Clique em um item da legenda** para realçar essa categoria, bloco ou estado, e de novo para parar.
- Na visualização **Nuvens orbitais**, clique em uma subcamada (**4s**, **3d**…) acima das nuvens para mostrar seus orbitais.
- Use **Tab** para entrar na tabela, navegue entre os elementos com as setas e fixe um com **Enter**. Enquanto uma célula estiver em foco, as setas se movem dentro da tabela; pressione **Esc** para devolvê-las aos slides. Clicar em uma célula não leva o foco, então um passador de slides continua trocando os slides.

No canvas, a tabela faz o mesmo quando está selecionada, exceto que um clique a seleciona e a move como de costume. **Clique duas vezes em uma célula** para torná-la o elemento que o cartão mostra em repouso.

## O cartão

O cartão mostra a célula do elemento, sua categoria, estado a 298 K, bloco e ano de descoberta, sua configuração eletrônica e sua eletronegatividade, primeira energia de ionização, afinidade eletrônica, raio de van der Waals, estados de oxidação, pontos de fusão e ebulição e densidade. Abaixo ou ao lado disso fica a estrutura eletrônica, desenhada de uma de três formas:

| Elétrons como | O que mostra |
|---|---|
| **Caixas de orbitais** | Uma caixa por orbital com uma seta por elétron, preenchidas pela regra de Hund, e quantos estão desemparelhados. O cerne de gás nobre aparece como **[Ar]**, a menos que você marque **Mostrar elétrons do cerne**. |
| **Camadas de Bohr** | Os elétrons de cada camada em anéis, com a camada externa na cor de destaque. Durante a apresentação, os anéis giram devagar. |
| **Nuvens orbitais** | As formas dos orbitais de uma subcamada, coloridas pelo sinal da função de onda, com os orbitais vazios em tom claro. São orbitais hidrogenoides: suas formas e nós estão corretos, mas seus tamanhos não estão em escala. Qual orbital contém um elétron p ou d isolado é uma convenção. Durante a apresentação, elas giram devagar. |

Cada visualização é calculada a partir da configuração do elemento, então os elementos cujas configurações fogem da ordem de preenchimento usual (3d⁵ 4s¹ do cromo, 3d¹⁰ 4s¹ do cobre, 4d¹⁰ do paládio) são desenhados como de fato são.

**Cartão em repouso mostra** é o elemento que fica no cartão até alguém apontar para outro, e também no PDF. Deixe em branco para manter o cartão vazio até lá.

## Configurações

| Configuração | O que faz |
|---|---|
| **Mostrar** | A tabela inteira; os períodos 1–4; os grupos principais (os blocos s e p, em 8 colunas); os períodos 1–3 em 8 colunas; ou só o cartão de um elemento. |
| **Cartão** | No espaço acima dos metais de transição (na tabela inteira e nos períodos 1–4), ao lado da tabela ou nenhum. |
| **Colorir por** | Categoria (como o PubChem as agrupa), bloco, estado a 298 K ou um mapa de calor de uma propriedade: eletronegatividade, energia de ionização, afinidade eletrônica, raio de van der Waals, ponto de fusão, ponto de ebulição, densidade (em escala logarítmica), massa atômica ou ano de descoberta. Elementos sem valor para ela ficam tracejados. |
| **As células mostram** | Abaixo de cada símbolo: o nome (em um mapa de calor, o valor), a massa atômica, os elétrons de valência ou nada. |
| **Grupo 3** | Quais elementos ficam abaixo do escândio e do ítrio: nenhum, com 57–71 e 89–103 nas linhas de baixo (como na própria tabela da IUPAC); lantânio e actínio; ou lutécio e laurêncio (recomendação da IUPAC de 2021). |
| **Cores** | Para um slide escuro ou claro. |
| **Realce em repouso** | Esmaece todos os elementos, exceto alguns grupos, períodos, um bloco, uma categoria, um estado ou uma lista de elementos (`C, N, O`). |
| **Setas de tendência em repouso** | Setas ao longo do topo e da lateral mostrando em que direção crescem a eletronegatividade, a energia de ionização, a afinidade eletrônica, o raio atômico ou o caráter metálico. |

Marque ou desmarque os números dos grupos e períodos, a legenda e o crédito **Dados: PubChem** no cartão. Quando uma configuração muda o formato da tabela, o elemento mantém sua largura e a altura se ajusta.

## Etapas

Clique em **Adicionar etapa** para que a tabela mude conforme você avança pelo slide. Cada etapa define:

- **Realce**: quais elementos continuam em destaque, como acima.
- **Fixar**: um elemento para o cartão mostrar e manter, como carbono, depois nitrogênio, depois oxigênio.
- **Setas de tendência**.
- **Colorir por**: outra coloração, ou a da própria tabela (**Como em repouso**).

Uma etapa mostra o que ela define; o que ela não define fica desligado, exceto a coloração. **Primeira etapa na etapa do slide** posiciona as etapas entre as outras animações do slide, e voltar uma etapa as desfaz. Cada etapa, e cada troca de slide, solta um elemento fixado por clique. Em um PDF, cada etapa ganha sua própria página.

## Impressão e exportação

- **PDF**: a tabela em repouso e em cada etapa, com o cartão do elemento que ela mostra e as nuvens paradas.
- **HTML offline**: funciona como na apresentação, sem precisar de internet; os dados ficam no arquivo.
- **PowerPoint (.pptx)**: a tabela como imagem, em repouso.

Os cliques na tabela fixam elementos, então ela não pode ter uma ação de clique própria. O clique ou a passagem do ponteiro sobre outro elemento ainda pode mostrá-la ou ocultá-la.

## De onde vêm os dados

A tabela usa a tabela periódica do PubChem, do seu [serviço PUG REST](https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON), que reúne dados da Comissão de Abundâncias Isotópicas e Pesos Atômicos da IUPAC, do NIST, do Los Alamos National Laboratory, do Jefferson Lab e do Atomic Mass Data Center da AIEA, entre outros; a página de cada elemento no [PubChem](https://pubchem.ncbi.nlm.nih.gov/periodic-table/) lista suas fontes. O Parallax guarda uma cópia, então apresentar não depende do PubChem, e faz algumas correções nela:

- A configuração do laurêncio é [Rn] 5f¹⁴ 7s² 7p¹. O PubChem indica 6d¹ para o último elétron, mas os cálculos e sua energia de ionização medida apontam para 7p¹.
- O alumínio e o cálcio recebem os anos em que foram isolados, 1825 e 1808. O PubChem lista ambos como conhecidos desde a Antiguidade.
- Os elementos 110–118 aparecem como previstos sólidos (o oganessônio, gasoso), já que nunca foram produzidos em quantidade.

Os raios são raios de van der Waals, que é o que o PubChem fornece, por isso são maiores que os raios atômicos de alguns livros didáticos. Os valores dos elementos mais pesados muitas vezes estão ausentes ou são previstos.

Para dar crédito aos dados em um slide de referências, cite *National Center for Biotechnology Information. Periodic Table of Elements. PubChem*, com um link para [pubchem.ncbi.nlm.nih.gov/periodic-table](https://pubchem.ncbi.nlm.nih.gov/periodic-table/) e a data em que você o usou.
