---
source: 39bff68efd5d
---

# Slides com rolagem

Um slide normalmente ocupa uma tela. Dê a ele uma área mais alta ou mais larga e ele se torna um slide com rolagem: o público vê uma tela por vez, e você rola pelo restante antes de seguir em frente, para baixo ou para o lado. Rolar para baixo é ideal para qualquer conteúdo longo demais para uma tela que não deve ser dividido em slides separados, como uma dedução, uma figura alta ou uma explicação passo a passo de código. Rolar para o lado é ideal para uma linha do tempo, um panorama amplo ou um processo que se lê da esquerda para a direita.

## Criar um slide com rolagem

1. Clique em uma parte vazia da área do slide para que nenhum elemento fique selecionado.
2. No inspetor à direita, abra a aba **Slide**, depois **Avançado** e depois **Rolagem**.
3. Escolha **↓ Para baixo** ou **→ Para o lado**.
4. Escolha o comprimento da área: **1.5×**, **2×** ou **3×** a tela, ou digite uma altura (ou largura) em pixels e pressione `Enter` (até 8 telas).

A área cresce até o novo tamanho e reduz o zoom para caber. Uma linha tracejada marca onde cada tela termina, com os rótulos **tela 2**, **tela 3** e assim por diante, e o slide mostra o selo **ROLAGEM ↓ 2×** ou **ROLAGEM → 2×** na área e **⇕ 2×** ou **↔ 2×** na miniatura. Posicione os elementos onde quiser.

Um slide rola em uma direção por vez. Alternar entre **Para baixo** e **Para o lado** mantém o número de telas, mas os elementos ficam onde estão, então os que estiverem em uma tela posterior acabam fora da área até que você os mova ou volte à opção anterior.

Escolha **Desligado** para voltar a uma tela só. Os elementos além da primeira tela mantêm suas posições, então nada se perde; eles só ficam fora de vista até a área voltar a ser longa, e a seção **Rolagem** informa quantos são.

Um fundo em gradiente ou imagem cobre toda a área e rola com ela, como aparece no editor. O rodapé e o número da página ficam na parte inferior da tela.

## Fixar um elemento

Um elemento fixado permanece na tela enquanto todo o resto rola por ele, como um título que não sai do lugar ou uma figura à qual uma coluna de texto se refere.

1. Selecione o elemento.
2. No painel **Propriedades**, marque **Fixar ao rolar**. A opção só aparece em um slide com rolagem.

Um elemento fixado é posicionado em relação à tela, e não à área do slide, então ele fica dentro da primeira tela e exibe o rótulo **FIXADO** no editor.

## Apresentar

Você rola um slide com rolagem usando a roda do mouse, o trackpad ou o dedo. As teclas não o rolam: `→`, `Space` e `Page Down` avançam para o próximo slide (ou mostram o próximo fragmento), e `←` e `Page Up` voltam, como em qualquer slide, então um passador de slides sempre troca de slide.

| Entrada | Em um slide que rola para baixo | Em um slide que rola para o lado |
|-------|------------------------------|----------------------------------|
| Roda do mouse, trackpad | Rola o slide, inclusive sobre incorporações HTML e p5, a menos que a incorporação use a própria roda (um gráfico com zoom, por exemplo) | Rola o slide na horizontal: uma roda comum, para cima e para baixo, também funciona |
| Toque | Arrastar para cima e para baixo rola o slide; deslizar para o lado troca de slide | Deslizar para o lado rola o slide; um deslize que começa no fim avança para o próximo slide, e um que começa no início volta |
| Teclas | Trocam de slide e mostram fragmentos, como em qualquer slide | Trocam de slide e mostram fragmentos, como em qualquer slide |

Ao chegar a um slide com rolagem vindo do anterior, ele começa do início. Ao voltar a ele vindo do seguinte, ele estará rolado até onde você parou. Uma barra fina na borda direita (ou na borda inferior, em um slide que rola para o lado) mostra o quanto você já avançou.

Os **fragmentos** aparecem um por vez com as teclas, como em qualquer slide. Um fragmento que aparece fora da tela é rolado até ficar visível.

**Desenhar no slide** durante a apresentação coloca a tinta na área do slide, então ela rola junto com o que você marcou. Com a caneta ativa, a roda do mouse continua rolando o slide e, depois que você desenhar com uma caneta stylus, arrastar o dedo na direção da rolagem também rola o slide.

Links de compartilhamento, o visualizador ao vivo e os arquivos HTML exportados rolam da mesma forma. Em uma sessão ao vivo, cada espectador rola por conta própria; sua posição de rolagem não é enviada a eles.

## Exportar

- **PDF** gera uma página por tela, com todos os fragmentos do slide visíveis, os elementos fixados em todas as páginas e o mesmo número de página em cada uma.
- **PowerPoint** gera um slide por tela da mesma forma, com as anotações do apresentador no primeiro.
