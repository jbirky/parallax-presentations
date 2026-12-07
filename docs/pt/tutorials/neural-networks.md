---
source: 96ed4067c7ad
---

# Redes neurais

Escreva uma rede como texto, uma camada por linha. O Parallax calcula a forma de cada tensor e os parâmetros de cada camada, aponta uma conexão que não encaixa e desenha a rede como blocos, tensores 3D, neurônios ou uma tabela-resumo. Clique em uma camada para aproximar: nos seus tensores, depois nos canais e unidades de um tensor e, por fim, em como uma unidade é calculada, com a soma ponderada e a função de ativação.

## Como criar

1. Abra **Diagramas** na barra de ferramentas e clique em **Rede neural**.
2. O editor abre com a LeNet-5. Altere-a ou escolha outra rede em **Começar de…**: uma rede totalmente conectada para MNIST, ResNet-18, uma U-Net, o Transformer, um Vision Transformer (ViT-B/16) ou um classificador LSTM.
3. Clique em **Inserir**.

Para alterar depois, clique duas vezes no diagrama ou selecione-o e clique em **Editar rede neural…** no painel direito.

## Como escrever a especificação

A especificação fica à esquerda do editor: uma camada por linha, ou várias separadas por vírgulas. O tensor passa de cada camada para a seguinte. As formas omitem a dimensão do lote e colocam os canais primeiro, como no PyTorch.

| Escreva | Para |
|---|---|
| `784 -> 128 relu -> 10` | Uma rede totalmente conectada em uma linha: uma entrada e depois camadas lineares, cada uma com o que vem depois dela |
| `input 3x224x224` | Uma imagem. `input 784` é um vetor, `input 64 tokens` são ids de tokens, `input 50x300` é uma sequência de 50 vetores de 300 |
| `conv 64 k3 s2 p1` | 64 filtros, 3×3, stride 2, padding 1. Também `same`, `d2` (dilatação), `g32` (grupos), `nobias` |
| `bn @main` | Dá nome ao tensor que esta camada gera. Uma linha só com `@r` dá nome ao tensor até ali |
| `add @x`, `concat @e1` | Uma conexão residual, ou o skip de uma U-Net, unindo o tensor até ali a um tensor nomeado. `addnorm @r` é o Add & Norm de um transformer |
| `from @x` | Inicia um ramo a partir de um tensor nomeado, desenhado ao lado do caminho principal: um atalho de projeção, ou um caminho de um módulo Inception |
| `block "Encoder" x6 collapsed` … `end` | Um bloco, emoldurado com 6× ao lado e contado seis vezes; `collapsed` o desenha como uma só caixa até ser aberto. Um bloco repetido precisa devolver a mesma forma que recebe |
| `column "Decoder"` | Uma segunda pilha ao lado da primeira, com entrada própria; `crossattn 8 @enc` lê a primeira |
| `turn` | Faz a rede voltar pelo caminho por onde veio, alinhando as camadas com os tensores que recebem: o U de uma U-Net |
| `"Label"` | O texto da caixa de uma camada, no lugar do nome gerado |
| `# …` | Um comentário |

As camadas são `linear`, `conv`, `convT`, `maxpool`, `avgpool`, `gap`, `upsample`, `flatten`, `bn`, `ln`, `gn`, `dropout`, `relu`, `gelu`, `silu`, `sigmoid`, `tanh`, `leakyrelu`, `softmax`, `add`, `concat`, `addnorm`, `embed`, `pos`, `attn`, `crossattn`, `ffn`, `patch`, `cls`, `takecls`, `meanpool`, `lstm` e `gru`, com os apelidos de costume (`dense`, `fc`, `conv2d`, `mha`).

Abaixo da especificação, o editor conta os parâmetros da rede, os treináveis, do jeito que o PyTorch conta. Um problema, como um skip entre tensores que não combinam, aparece listado com a linha e a correção; clique nele para selecionar a linha.

## Quatro visualizações

Abaixo da tela, escolha como a rede é desenhada:

- **Blocos**: uma caixa por camada, colorida pelo tipo, com as formas nas setas. O fluxo vai para baixo, para cima (como no artigo do Transformer) ou para a direita; uma cadeia longa que flui para a direita quebra em linhas para preencher o slide. Os skips descem pela lateral até um ⊕, os ramos ficam em faixas ao lado do caminho principal e os blocos são emoldurados. **Recolher normalizações e ativações** põe BatchNorm, ReLU e Dropout na camada anterior, como uma segunda linha, como na maioria das figuras dos artigos.
- **Tensores**: a saída de cada camada como um bloco 3D, dimensionado pelos canais, altura e largura, no estilo da figura da AlexNet.
- **Neurônios**: um círculo por unidade com todas as conexões, para redes pequenas totalmente conectadas.
- **Tabela**: a forma de saída e os parâmetros de cada camada, com o total.

Clique em um bloco recolhido para abri-lo, e no nome de um bloco aberto para fechá-lo. Os blocos ficam abertos ou fechados no slide do jeito que você os deixar.

## Aproximar

Clique em uma camada para aproximar. O novo nível surge a partir do que você clicou, e a trilha acima dele leva de volta; Esc afasta um nível.

| Nível | O que mostra | Clique para ir a |
|---|---|---|
| Camada | O que entra, cada operação como uma seta rotulada, o que cada etapa gera e, abaixo, o que ela aprende: os filtros e o viés de uma convolução, o γ e o β de uma BatchNorm recolhida, as W<sub>Q</sub>, W<sub>K</sub>, W<sub>V</sub>, W<sub>O</sub> da atenção e seus pesos de atenção. O cartão traz a fórmula de cada operação | Qualquer tensor |
| Tensor | Um vetor como suas unidades, uma imagem como uma grade dos seus canais, uma sequência ou uma matriz de pesos como um mapa de calor | Um canal ou uma unidade |
| Canal | Um mapa de características, cada unidade uma célula | Uma unidade |
| Unidade | Suas entradas, cada peso uma linha cuja espessura é sua magnitude e cuja cor é seu sinal, chegando a Σ com o viés; depois cada etapa recolhida; a função de ativação plotada com o z e o f(z) desta unidade marcados; a saída. A unidade de uma convolução mostra para onde olha na entrada; a de um max pool, qual entrada venceu; a de um softmax, sua parcela frente às outras classes | Uma entrada: a unidade que a gerou, uma camada antes |

Clicar de volta pelas entradas de uma unidade percorre um valor de trás para frente pela rede, unidade por unidade, o que é um forward pass feito à mão.

Os valores são ilustrativos e estão indicados assim. Os pesos são números aleatórios com semente, os filtros de convolução têm média zero para que os mapas de características respondam a bordas, e uma camada é calculada exatamente a partir da anterior sempre que isso é rápido, para que os níveis concordem entre si. Na LeNet-5, todos os números, da entrada às probabilidades das classes, são um forward pass real por uma rede aleatória.

A aba **Cartão**, à direita, descreve o que você aponta, ou o nível em que você está.

## No slide

Na aba **Configurações**:

- **Título**: o nome da rede, no cartão e no início da trilha.
- **Cores**, para um slide escuro ou claro.
- **No slide**: o slide mostra a rede inteira, ou aproxime em algum ponto e clique em **Mostrar este nível no slide** para parar ali.
- **Durante a apresentação**: com **Cliques aproximam**, o slide apresentado funciona como a tela do editor: aponte para uma camada para ver o cartão, clique para aproximar, clique na trilha para voltar. **Só cartões** mantém tudo parado.

## Construção passo a passo

Na aba **Etapas**, adicione as etapas na ordem em que acontecem:

- **Construir camada por camada**: uma etapa do slide por camada.
- **Forward pass** e **Backward pass**: cada um acende as camadas em ordem, uma etapa do slide por camada; o backward pass volta a partir da saída em outra cor.
- **Abrir** ou **fechar** um bloco.
- **Aproximar aqui como etapa**: aproxime em algum ponto da tela e adicione, e o slide aproxima ali nessa etapa. **Afastar até a rede** volta.

Uma etapa cujo bloco ou lugar não existe mais depois de uma edição fica marcada. Clique em **Pré-visualizar construção** para percorrê-la como no slide apresentado (→ e ←). **Primeira etapa na etapa do slide**, no painel direito, posiciona as etapas entre as outras animações do slide. Em um PDF, cada etapa ganha sua própria página, e o PowerPoint recebe o diagrama no estado em que ele para.

## PyTorch

A aba **PyTorch** escreve um `nn.Module` para a especificação: blocos repetidos viram classes próprias em uma `ModuleList`, tensores nomeados viram variáveis e a saída do encoder chega ao decoder como argumento. **Copiar código** coloca o código na área de transferência.
