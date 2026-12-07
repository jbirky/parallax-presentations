---
source: 37e038de3b53
---

# Gráficos de funções

Trace funções, curvas, pontos e regiões sombreadas em um slide, digitando como você faria no Desmos. Os controles deslizantes alteram o gráfico ao vivo e, durante a apresentação, você e seu público podem arrastá-lo, aplicar zoom e ler valores em uma curva.

## Como criar um gráfico

1. Abra **Gráficos** na barra de ferramentas e clique em **Gráfico 2D**.
2. Digite as expressões na lista à esquerda, uma por linha. A pré-visualização à direita mostra o gráfico como ele ficará no slide.
3. Clique em **Inserir**.

Para alterá-lo depois, clique duas vezes no gráfico ou selecione-o e clique em **Editar gráfico…** no painel direito.

Na lista de expressões, **Enter** adiciona uma linha, **Backspace** em uma linha vazia a remove e as setas movem entre as linhas. **Adicionar um exemplo…**, na parte inferior, insere um de cada tipo de expressão.

## O que você pode digitar

| Tipo | Exemplo |
| --- | --- |
| Função | `y = x^2 - 2`, ou só `x^2 - 2` |
| Função de y | `x = sin y` |
| Equação | `x^2 + y^2 = 9` |
| Região sombreada | `y < 2x + 1`, `x^2 + y^2 <= 4`, `-1 < y < x` |
| Curva paramétrica | `(3cos t, 2sin t)` |
| Curva polar | `r = 2 + 2cos θ` |
| Ponto | `(2, 3)` |
| Função por partes | `y = {x < 0: -x, x^2}` |
| Domínio restrito | `y = √x {0 < x < 4}` |
| Sua própria função | `f(x) = e^(-x^2)`, depois `y = f(x - 1)` |
| Controle deslizante | `a = 2` |
| Campo vetorial | `F(x, y) = (-y, x)` |
| Sistema de equações | `x' = y` e `y' = -sin x` |
| Campo de direções | `dy/dx = x - y` |
| Superfície (em 3D) | `z = sin x cos y` |
| Valor no espaço, como cor (em 3D) | `w = x y z` |

Campos vetoriais, sistemas e campos de direções têm sua própria seção abaixo, assim como os gráficos 3D.

A multiplicação não precisa de sinal: `2x`, `3(x + 1)`, `ab`. As funções funcionam com ou sem parênteses: `sin 2x`, `sin^2 x`, `sin^-1 x`. Você pode usar `π` ou `pi`, `θ` ou `theta`, `e`, `√` ou `sqrt`, `|x|` para valor absoluto e subscritos como `a_1`.

Funções: `sin`, `cos`, `tan`, `sec`, `csc`, `cot`, `arcsin`, `arccos`, `arctan`, `sinh`, `cosh`, `tanh`, `sqrt`, `cbrt`, `exp`, `ln`, `log` (base 10), `abs`, `floor`, `ceil`, `round`, `sign`, `min`, `max`, `mod`.

Para probabilidade e estatística:

| Função | O que é |
| --- | --- |
| `erf(x)`, `erfc(x)` | A função erro, e 1 − erf(x), precisa até bem longe na cauda |
| `normcdf(x)`, `normcdf(x, μ, σ)` | A probabilidade acumulada da distribuição normal; μ = 0 e σ = 1 quando omitidos |
| `normpdf(x)`, `normpdf(x, μ, σ)` | A densidade normal, da mesma forma |
| `gamma(x)`, `lgamma(x)` | Γ(x), exata em números inteiros (`gamma(5)` é 24), e log Γ(x), para argumentos grandes demais para Γ |
| `beta(a, b)` | B(a, b) = Γ(a)Γ(b)/Γ(a + b) |
| `nCr(n, k)` | Combinações de n tomados k a k, exatas em números inteiros; entre eles, segue Γ, uma curva suave que passa por eles |

Assim, uma densidade Beta com controles deslizantes `a` e `b` é `y = x^(a-1)(1-x)^(b-1)/beta(a, b)`, uma cauda normal além de um controle deslizante `z` é `0 <= y <= normpdf(x) {x >= z}` e as probabilidades binomiais são `y = nCr(n, x) p^x (1-p)^(n-x)`, passando pelos pontos nos números inteiros.

`beta(…)` e `gamma(…)` só são as funções quando escritos por extenso e seguidos de parênteses. As letras gregas `β` e `γ`, e `beta` ou `gamma` sem parênteses depois, continuam sendo controles deslizantes.

::: tip
Uma potência abrange apenas o que vem logo após `^`, então `e^2x` é e² · x. Para um expoente mais longo, use parênteses ou chaves: `e^(2x)` ou `e^{2x}`.
:::

## Controles deslizantes

Qualquer letra que não seja `x`, `y`, `t`, `θ` ou `r` é um controle deslizante, assim como letras gregas como `α`, `λ` e `μ`. Quando você usa uma que ainda não existe, a linha oferece **adicionar controle deslizante**. Uma linha de controle como `a = 2` mostra seu intervalo abaixo dela. Nas opções (o ícone de controles deslizantes), você pode definir o incremento e a velocidade e fazer com que ele **seja reproduzido quando o slide abrir**.

Os controles deslizantes aparecem no slide, no canto inferior esquerdo, onde o botão ▶ os reproduz. Oculte um controle (o olho) para mantê-lo fora do slide. Desative **Controles deslizantes no slide** para ocultar todos.

Um ponto formado por controles deslizantes, como `(p, q)`, pode ser arrastado durante a apresentação, e seus controles acompanham.

## Passo a passo

Nas opções de uma linha, **Aparece** define a etapa em que ela é adicionada, e **Sai**, a etapa em que ela sai. O gráfico então se constrói à medida que você avança, uma etapa por vez, junto com as outras animações do slide: primeiro os dados brutos, depois um ajuste sobre eles, depois os dados brutos somem. No editor, todas as linhas aparecem, sejam quais forem as etapas.

## Campos vetoriais e retratos de fase

Um gráfico pode desenhar campos vetoriais, sistemas de equações diferenciais e campos de direções, com as trajetórias que os seguem.

| Tipo | Exemplo |
| --- | --- |
| Campo vetorial | `F(x, y) = (-y, x)`, ou só `(-y, x)` quando usa x e y |
| Gradiente | `f(x, y) = x^2 - y^2`, depois `∇f` (ou `grad f`) |
| Sistema | `x' = y` em uma linha e `y' = -sin x - c y` em outra; ou `dx/dt = …`; ou `(x', y') = (y, -sin x)` em uma linha |
| Sistema em coordenadas polares | `r' = μr - r^3` e `θ' = 1` |
| Campo de direções | `dy/dx = x - y`, ou `y' = x - y` sem linha `x'` |
| Solução de um campo de direções | `y(0) = 1`, passando por (0, 1) |
| Trajetória ao longo de um campo ou sistema | `(x, y)(0) = (1, 0)`, a partir de (1, 0) |

Uma trajetória segue o campo ou sistema acima dela na lista ou, se não houver nenhum acima, o primeiro abaixo. O ponto inicial pode ser formado por controles deslizantes, como `(x, y)(0) = (p, q)`; assim ele pode ser arrastado, como um ponto formado por controles. Um campo pode ser restrito como uma curva: `F(x, y) = (1, 0) {x^2 + y^2 > 1}` é o campo fora do círculo unitário.

Os controles deslizantes de um campo funcionam como em qualquer outro lugar, então arrastar um deles mostra como toda a imagem muda, como uma bifurcação quando `μ` passa por 0.

### Como desenhar um campo

Nas opções de um campo (o ícone de controles deslizantes):

- **Desenhar como**: **Linhas de fluxo** (linhas igualmente espaçadas ao longo do fluxo, com pontas de seta), **Setas** (em uma grade), **Marcas de inclinação** (para campos de direções), **Partículas em movimento** ao longo do fluxo durante a apresentação, ou **Nada**, para mostrar só o que vem com ele. **Densidade** define a proximidade entre eles.
- **Cor**: a cor da linha, ou **mais clara onde é mais fraco**. As setas podem ter todas o mesmo comprimento ou ser mais longas onde o campo é mais forte.
- **Sombrear**, para um campo vetorial: sua intensidade, divergente ou rotacional ao fundo, em laranja onde é positivo e em azul onde é negativo.

Por padrão, um sistema desenha linhas de fluxo; um campo vetorial, setas; e um campo de direções, marcas de inclinação.

### Equilíbrios, separatrizes e nulóclinas

Para um sistema, ou para os zeros de um campo vetorial, o gráfico encontra os equilíbrios visíveis e classifica cada um a partir da sua jacobiana. Cada tipo tem sua própria forma, então um retrato também se lê em tons de cinza: um disco preenchido é estável (um nó ou uma espiral), um anel vazado é instável, um disco meio preenchido dentro de um anel é uma sela, um ponto dentro de um anel é um centro, e um losango vazado é um ponto degenerado. Aponte para um deles para ler, ao lado da forma, seu tipo, seus autovalores e o traço e o determinante da jacobiana. Um centro é encontrado pela linearização, que não consegue distingui-lo de uma espiral muito lenta.

Também nas opções:

- **Separatrizes das selas**: as curvas que entram e saem de cada sela, desenhadas mais grossas: as estáveis, que entram, contínuas, e as instáveis, que saem, tracejadas. Uma curva que é as duas coisas, a saída de uma sela e a entrada de outra, é uma linha contínua sob um tracejado.
- **Nulóclinas**: linhas tracejadas onde x′ = 0 e onde y′ = 0, com uma legenda.
- **Plano traço–determinante**: um pequeno diagrama, no canto superior direito, que mostra onde cada equilíbrio fica entre selas, nós, espirais e centros, cada um com sua forma. Ele se move junto com os controles deslizantes.

Cada um deles pode aparecer em sua própria etapa, então um retrato pode se construir enquanto você apresenta: o campo, depois os equilíbrios, depois as separatrizes.

As formas e as separatrizes usam a tinta do próprio gráfico e a cor da linha. Um tema pode dar a elas cores de estabilidade: Separatrix desenha o que atrai em azul e o que repele em vermelhão, então uma sela fica meio azul dentro de um anel vermelhão.

### Trajetórias durante a apresentação

Clique em qualquer lugar do gráfico para iniciar uma trajetória que passa por aquele ponto, nos dois sentidos do tempo (para um campo de direções, a solução que passa por ele). **Limpar trajetórias**, no canto superior direito, as remove, e elas somem quando o slide é mostrado de novo. Arrastar continua movendo a vista. Desative isso com **Um clique inicia uma trajetória por ele** nas opções do campo.

Uma linha de trajetória pode seguir para frente, para trás ou nos dois sentidos, e um ponto pode percorrê-la no ritmo do próprio sistema. As trajetórias param onde entram em repouso, saem da vista ou voltam ao ponto de partida.

Em um PDF, as partículas são desenhadas como linhas de fluxo paradas, os pontos ficam em repouso e as trajetórias criadas por clique são omitidas.

## Gráficos 3D

Mude um gráfico para **3D** no topo do editor ou escolha **Gráfico 3D** em **Gráficos** na barra de ferramentas. A mesma lista de expressões passa a desenhar superfícies, curvas e pontos em uma caixa, que você pode girar durante a apresentação.

| Tipo | Exemplo |
| --- | --- |
| Superfície | `z = sin x cos y`, ou só `sin x cos y` |
| Superfície ao longo de outro eixo | `x = y z`, `y = x^2 + z` |
| Coordenadas cilíndricas | `z = 8 - r^2/4`, usando r e θ |
| Superfície restrita | `z = 8 - r^2/4 {r < 6}` |
| Superfície implícita | `x^2 + y^2 + z^2 = 36`, `r = 4` (um cilindro) |
| Superfície paramétrica | `((6 + 2cos v)cos u, (6 + 2cos v)sin u, 2sin v)`, em u e v |
| Curva | `(5cos t, 5sin t, t/2)`, em t |
| Ponto | `(2, 3, 4)` |
| Sua própria função | `f(x, y) = x y / 10`, desenhada como z = f(x, y) |

Em 3D, `x`, `y`, `z`, `t`, `u`, `v`, `r`, `θ` e `w` são variáveis, então não podem ser controles deslizantes; todas as outras letras podem. Os intervalos de u e v de uma superfície paramétrica ficam abaixo da linha (de 0 a 2π e de 0 a π no início), assim como o intervalo de t de uma curva. Uma superfície termina onde termina sua restrição, exatamente na borda.

Regiões sombreadas, e os campos vetoriais e sistemas acima, são apenas 2D.

Nas opções de uma superfície:

- **Cor**: a cor da linha, por altura (o mapa de cores viridis, da base ao topo da caixa) ou por uma função (veja abaixo).
- **Linhas de malha**: a grade desenhada sobre uma superfície, a cada tantas unidades (ou a cada 1/16 de u e v).
- **Curvas de nível**: onde z é um número redondo.
- **Detalhe**: Fino desenha em uma grade mais fina.

### Uma quarta dimensão, como cor

Um valor em cada ponto do espaço, como uma temperatura ou uma densidade, são três dimensões de posição e uma de cor.

| Tipo | Exemplo |
| --- | --- |
| Valor no espaço | `w = sin x + sin y + sin z` |
| Como função | `f(x, y, z) = x^2 + y^2 - z^2` |
| Restrito | `w = x y z {x^2 + y^2 + z^2 < 64}` |

Nas opções, **Desenhar como**:

- **Cortes**: planos em x, y e z, coloridos pelo valor e sem iluminação para que as cores apareçam fiéis. Cada um começa no meio da caixa. Digite um número para mover um deles, ou o nome de um controle deslizante (como `c`) para movê-lo com o controle; reproduzido durante a apresentação, o corte varre o volume. **Curvas de nível** adicionam linhas onde o valor é um número redondo.
- **Superfícies de nível**: superfícies translúcidas onde o valor é constante, igualmente espaçadas dentro do intervalo de cores, então `x^2 + y^2 - z^2` mostra seu cone entre os dois tipos de hiperboloide. Escolha quantas e quão translúcidas.
- **Pontos**: uma grade de pontos, cada um colorido pelo valor naquele lugar. Com **Tamanho pelo valor**, os pontos ficam maiores perto do topo do intervalo (ou, em azul a laranja, perto de qualquer uma das extremidades), para que os valores grandes se destaquem.

Qualquer superfície ou curva também pode ser colorida por uma função: nas opções, escolha **Cor: Por uma função…** e digite-a, como `x y z` em uma esfera ou `t` ao longo de uma curva. A função de uma superfície pode usar x, y e z (e r e θ); a de uma superfície paramétrica, também u e v; a de uma curva, t. Ela pode chamar sua própria função, como `f(x, y, z)`; oculte o olho na linha de f para colorir por ela sem desenhá-la também.

As cores vêm de um de dois mapas:

- **Viridis**, de roxo-escuro a amarelo, para valores que só aumentam.
- **Azul a laranja**, cinza em 0, para valores negativos e positivos.

**Auto** escolhe azul a laranja quando os valores têm os dois sinais, e viridis caso contrário. O intervalo vai do menor valor ao maior, arredondado para fora; defina qualquer uma das extremidades para fixá-lo. Uma barra de cores à direita identifica cada linha mostrada em cor; desative-a com **Barras de cores**.

### A vista

Abaixo da pré-visualização, defina os intervalos x, y e z da caixa. Arraste a pré-visualização para girá-la e role para aplicar zoom: o zoom escala os intervalos da caixa, mostrando mais ou menos de uma superfície. A posição da pré-visualização é a posição inicial do slide, e **Redefinir** volta para −10 a 10 em todos os eixos. A caixa é sempre desenhada como um cubo, então uma superfície a preenche sejam quais forem suas unidades.

Durante a apresentação, arraste para girar, role ou faça pinça para aplicar zoom e clique duas vezes para ampliar; ⟲ volta à vista inicial. **Girar durante a apresentação** gira lentamente até alguém arrastar. **Travar rotação e zoom** mantém tudo como está.

Os gráficos 3D são desenhados com WebGL 2, presente nos navegadores atuais. Em um PDF, são desenhados parados, na vista inicial.

## Como plotar dados

Um gráfico pode plotar os registros de um conjunto de dados ao lado das curvas. Primeiro vincule o conjunto de dados à apresentação (**Ferramentas › Conjuntos de dados…**; veja [Conjuntos de dados ao vivo](./live-datasets.md)) e clique em **+ Dados** abaixo da lista de expressões. A nova linha plota as duas primeiras colunas numéricas do conjunto; escolha o conjunto de dados e as colunas de **x** e **y** na própria linha. Em um gráfico novo, ela substitui o exemplo, e a vista se ajusta aos registros quando eles chegam.

| Opção | O que faz |
| --- | --- |
| **Pontos**, **Linha** ou **Barras** | Como cada registro é desenhado. **Linha** une os registros na ordem em que estão. As barras partem de 0, de x até **Fim das barras** (a coluna `_to` de uma etapa de histograma) ou até a metade do caminho até as vizinhas. |
| **Colorir por** | Uma coluna de categorias recebe uma cor para cada uma (as oito mais comuns; as demais ficam cinza), com legenda; uma coluna de números recebe uma escala de cores. |
| **Tamanho por** | Valores maiores, pontos maiores, por área. |
| **Rótulo** | A coluna mostrada, com os valores do registro, quando você aponta para ele. |
| **Erros em x**, **Erros em y** | Barras de erro, ± o valor da coluna. |
| **Tamanho do ponto**, **Opacidade**, **Aparece** | Como em qualquer linha. |

Abaixo de cada linha de dados, o gráfico informa quantos registros ela tem ou por que não tem nenhum. Ele plota até 200.000 registros de um conjunto de dados. Os registros são os da apresentação: uma versão fixada pela apresentação, com as etapas do conjunto de dados aplicadas. As **Etapas** de um conjunto de dados são o lugar para filtrar registros ou agrupá-los em classes para um histograma.

Para um gráfico de exoplanetas, use o conjunto de dados de [Conjuntos de dados ao vivo](./live-datasets.md): `pl_orbper` na horizontal, `pl_bmasse` na vertical, as duas escalas em **Log**, colorido por `discoverymethod` e rotulado por `pl_name`. Depois adicione uma curva como `y = 0.5 x^(2/3)` sobre os pontos.

Os gráficos mostram seus dados em todo lugar por onde a apresentação passa: no editor, em Apresentar, em links de compartilhamento, em sessões ao vivo, em arquivos HTML e PDFs exportados e em apresentações publicadas no GitHub ou no Zenodo. A apresentação carrega as colunas que seus gráficos plotam, então funciona offline e nunca espera por uma fonte (veja [Conjuntos de dados ao vivo](./live-datasets.md#data-in-presented-decks)).

## Como importar uma figura do matplotlib

Uma figura que você salvou do matplotlib pode entrar em um slide com suas camadas aparecendo e saindo uma etapa por vez: **Inserir › Gráficos › Gráfico de SVG/PDF…** (ou **Arquivo › Importar › Gráfico de uma figura em PDF ou SVG…**). Ou solte o PDF ou SVG no slide: ele entra inteiro, como uma única imagem, e **Editar camadas da figura…**, no menu de clique com o botão direito, o divide em camadas, empilhadas no mesmo lugar. (Um SVG que não é uma figura do matplotlib entra como imagem, e um PDF que não é oferece suas páginas.) O Parallax lê a figura no seu navegador e mostra ao lado o que encontrou: os eixos, com suas escalas (linear ou log), intervalos e rótulos, e cada camada, nomeada a partir da legenda. Cada camada pode ser renomeada, omitida e receber a etapa em que aparece e a etapa em que sai; **Uma por etapa** as traz na ordem da legenda. Depois, escolha o que fazer com ela:

- **Manter a figura como está**: a figura fica exatamente como o matplotlib a desenhou. Ela é dividida, na ordem em que o matplotlib a desenhou, em imagens empilhadas em um grupo: um SVG em imagens SVG, um PDF em imagens PNG. Cada camada fica oculta até sua etapa, e de novo a partir da etapa em que sai, com um estado comum e etapas de estado. Onde o matplotlib desenhou uma camada parcialmente sobre outra (uma linha entre as barras de erro e os marcadores de uma série, por exemplo) ou a legenda sobre os dados, as imagens dessa camada mantêm seus lugares na pilha, então, com todas as camadas visíveis, o slide fica igual à figura. A entrada de cada camada na legenda aparece e sai com ela, e o quadro da legenda aparece desde a etapa em que surge a primeira entrada até a saída da última. Uma camada omitida é retirada da figura, com entrada na legenda e tudo (o quadro mantém o tamanho). **Fundo transparente** omite o branco atrás da figura e atrás dos eixos, como faz `savefig(transparent=True)`, e dentro da caixa da legenda, para que o slide apareça por trás (a caixa mantém o contorno). **Eixos e texto: Escuro** prepara a figura para um slide escuro: texto, bordas dos eixos e marcas pretos ficam brancos, e todos os outros cinzas também se invertem (um fundo branco fica preto, o contorno cinza-claro da legenda fica cinza-escuro), enquanto as camadas mantêm suas cores. Clique na cor de uma camada para desenhá-la em outra: a linha ou os marcadores, as barras de erro e a entrada na legenda mudam, o rótulo não, e ↺ restaura a cor original. (Só a cor principal da camada muda: bordas ou barras de erro que o matplotlib desenhou em uma cor própria a mantêm.) Uma entrada de legenda da figura inteira assume a nova cor quando todas as camadas que ela nomeia a tiverem. Em **Títulos e rótulos**, altere as palavras do título de um painel, os rótulos dos eixos ou o título da figura (`fig.suptitle`): elas são redesenhadas como o matplotlib desenha texto, nas próprias fontes DejaVu, no mesmo tamanho e ângulo, e centralizadas (ou alinhadas em uma extremidade) onde estavam as palavras antigas. Matemática em um rótulo (`$…$`) é desenhada como texto simples depois de alterada, então digite símbolos como μ diretamente. A pré-visualização mostra a figura como ela ficará. O arquivo é salvo com as imagens: para renomear as camadas, mudar suas etapas ou cores, restaurar uma camada, alterar os títulos e rótulos ou mudar o fundo ou o tipo de slide, clique com o botão direito na figura e escolha **Editar camadas da figura…**.
- **Criar um gráfico com os dados** (de um PDF ou SVG): os dados das camadas vão para um conjunto de dados ("dados de *figura*") vinculado à apresentação, plotados por um gráfico do Parallax nas cores da figura (ou nas que você escolheu), que pode ser apontado, reestilizado e alterado como qualquer gráfico. Marcadores, barras e barras de erro entram exatamente; as linhas entram pelos pontos com que o arquivo as desenha (o matplotlib omite pontos que não alteram a imagem; salve com `plt.rcParams['path.simplify'] = False` para manter todos).

Para anotar uma figura mantida como está, use **Anotações** no mesmo editor: **+ Seta** e clique em um ponto para pôr um texto com uma seta até ele, **+ Anel** para circular um ponto ou **+ Caixa** e arraste sobre um trecho dos dados. Um clique se encaixa no ponto de dados mais próximo, e o texto de uma seta começa como o valor dele. Digite o texto, escolha as etapas em que ele aparece e sai (de início, depois das camadas) e arraste-o sobre a figura para movê-lo. Cada anotação fica presa ao seu lugar nos dados, no seu painel, inclusive em eixos log. No slide, ela é texto, setas e formas comuns no grupo da figura, então pode ser reestilizada como qualquer outra; ao abrir de novo, o editor mantém essa aparência e o lugar para onde o texto foi movido, redesenhando a seta para apontar a partir dele.

Uma figura com vários painéis (`plt.subplots`, um inset) mantida como está lista cada painel com suas camadas abaixo. Um painel aparece e sai como um todo (eixos, rótulos e título), e suas camadas só aparecem enquanto ele aparece; **Uma por etapa** traz o primeiro painel com o slide, depois suas camadas, depois o próximo painel e suas camadas. Os painéis recebem o nome dos seus títulos ou da sua posição (superior esquerdo, inset). As camadas recebem o nome da legenda do painel ou, se não houver, de uma legenda da figura inteira (`fig.legend`), cujas entradas também aparecem e saem: cada uma desde a etapa em que surge a primeira camada que ela nomeia (em qualquer painel) até a saída da última, e o quadro enquanto qualquer entrada aparece. O título da própria figura fica como foi desenhado.

Um gráfico com os dados é feito de um único conjunto de eixos, com marcas numeradas. De uma figura com vários painéis, escolha qual em **Criar um gráfico de**: qualquer painel cujos números possam ser lidos (eixos compartilhados deixam alguns painéis sem eles), começando pelo maior; o conjunto de dados recebe o nome da figura e do painel. Um PNG ou JPEG não tem dados para ler. Áreas preenchidas como `fill_between` e imagens como as de `imshow` são omitidas, e a caixa de diálogo avisa.

## Estilo

- **Cor**: clique no ponto ao lado de uma linha.
- **Linha**: contínua, tracejada ou pontilhada, e a espessura (nas opções da linha). Uma desigualdade estrita (`<`, `>`) sempre tem borda tracejada.
- **Preenchimento** (para uma região sombreada, nas opções): sólido ou hachurado, com linhas diagonais na cor da linha sobre um tom mais claro. Uma cauda ou região hachurada continua se destacando de uma sólida quando o slide é impresso em tons de cinza.
- **Pontos**: um rótulo ou suas coordenadas.
- **Cores para slide claro ou escuro**: ajusta a grade, os eixos e os números ao slide.
- **Fundo**: transparente por padrão, para que o slide apareça atrás do gráfico.

## A vista

Defina o intervalo de **x** abaixo da pré-visualização, ou arraste a pré-visualização para se mover e role para aplicar zoom. O que a pré-visualização mostra é como o slide começa. Com **Escalas iguais**, uma unidade tem o mesmo comprimento nos dois eixos e a altura acompanha a largura. **Redefinir** volta para −10 ≤ x ≤ 10. **Ajustar aos dados** mostra todos os registros das linhas de dados do gráfico.

Em **Escalas**, cada eixo pode ser **Linear** ou **Log**. Um eixo log espaça as potências de dez igualmente, então mostra só valores positivos, e seus números caem em 1, 10, 100 e assim por diante (com 2 a 9 entre eles conforme você amplia). As curvas seguem a escala: `y = x^2` é uma reta em dois eixos log.

Você também pode ativar ou desativar a grade, os eixos, os números e os controles deslizantes, e rotular os eixos.

## Apresentação

- Arraste para se mover, role ou faça pinça para aplicar zoom e clique duas vezes para ampliar.
- Passe o cursor sobre uma curva para ler seu valor, ou sobre um ponto de dados para ler seu registro.
- O botão ⟲ volta à vista inicial.

Ative **Travar movimento e zoom** para manter a vista fixa. Controles deslizantes e pontos arrastáveis continuam funcionando.

Em um PDF, os gráficos são desenhados prontos: todas as etapas visíveis e os controles deslizantes nos valores salvos.
