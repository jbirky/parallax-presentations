---
source: 0d7a159a7490
---

# Equações interativas

Explique uma equação parte por parte. Marque trechos dela como termos e dê a cada um uma cor, um rótulo e uma explicação curta. Durante a apresentação, cada toque em → colore o próximo termo, esmaece os demais e mostra o rótulo dele. Quem lê uma apresentação compartilhada pode apontar para um termo para ver o que ele significa.

## Como criar

1. Abra **Inserir** na barra de ferramentas e, em **Matemática e código**, clique em **Equação interativa**.
2. Digite o LaTeX da equação em **Equação**, à esquerda. A paleta de símbolos abaixo insere símbolos na posição do cursor. O lado direito desenha a equação como ela aparecerá no slide.
3. Marque os termos (veja abaixo) e clique em **Inserir**.

Para alterá-la depois, clique duas vezes na equação ou selecione-a e clique em **Editar equação…** no painel direito.

## Marcar termos

No modo **Selecionar termos**, clique em uma parte da equação desenhada para selecioná-la:

- Clique em um símbolo para selecioná-lo. Clique de novo para selecionar mais ao redor dele: o numerador em que ele está, depois a fração inteira e assim por diante.
- Arraste de um símbolo a outro para selecionar tudo entre eles.
- Use `Shift` e clique para ampliar a seleção.
- Selecionar texto na caixa **Equação** seleciona a mesma parte no desenho.

Quando a parte desejada estiver contornada, clique em **Criar termo** ou pressione `Enter`. O termo aparece na lista **Termos**, onde você define:

- uma **cor**: clique no ponto para abrir a paleta ou em **+** para qualquer cor
- um **rótulo**, como *Verossimilhança*
- uma **explicação**, uma linha curta mostrada com o rótulo

A ordem da lista é a ordem em que os termos são percorridos; as setas movem um termo para antes ou depois. A lixeira remove um termo, mas mantém a matemática dele.

No LaTeX, um termo é escrito `\term{name}{…}`, então você também pode digitar os termos:

```latex
\term{t1}{p(\theta \mid D)} = \frac{\term{t2}{p(D \mid \theta)}\,\term{t3}{p(\theta)}}{\term{t4}{p(D)}}
```

O mesmo nome pode ser usado em mais de um lugar, e esses lugares são coloridos juntos. Um termo também pode conter outros termos.

## Rótulos

Escolha como os termos são rotulados em **Rótulos**:

| Estilo | O que mostra |
|-------|---------------|
| Marcador (o padrão) | Uma caixa colorida ao redor do termo, com uma linha até um cartão com o rótulo e a explicação |
| Chave | Uma chave abaixo do termo (acima, no caso de um numerador) com o rótulo e a explicação |
| Frase | Uma frase abaixo da equação cujos trechos têm as cores dos termos que descrevem |

Em **Frase**, digite a frase, selecione algumas palavras dela e clique no termo que elas descrevem em **Vincular as palavras selecionadas a**. Um trecho vinculado é escrito `[words](name)`.

Um termo na metade superior da equação, como um numerador, recebe o rótulo acima dele; os demais, abaixo. Quando todos os termos são rotulados ao mesmo tempo, rótulos que se sobreporiam se deslocam para o lado ou para outra linha. Os rótulos podem ultrapassar a caixa do elemento, então deixe espaço ao redor dele no slide; a linha tracejada na pré-visualização do editor é a borda da caixa, e **Caixa** em **Tamanho** define essa borda.

## Apresentação

Em **Apresentação**, escolha como os termos são mostrados:

- **Colorir um termo por etapa**: cada toque em → (ou no passador de slides) colore o próximo termo e mostra o rótulo dele. ← volta uma etapa.
- **Colorir um termo quando o ponteiro estiver sobre ele**: todos os termos ficam coloridos, e apontar para um (ou tocar nele) mostra o rótulo.
- **Ambos**: etapas para a sua apresentação e apontar para quem ler a apresentação depois.

As etapas são contadas junto com os fragmentos do slide. **Primeiro termo na etapa** define qual etapa colore o primeiro termo: use 2 se um fragmento deve aparecer antes. **Terminar com uma etapa que colore todos os termos** adiciona uma última etapa que rotula todos eles, e **Manter os termos anteriores levemente coloridos** deixa coloridos os termos pelos quais você já passou.

Clique em **Pré-visualização** no editor para ver como cada etapa ficará.

No canvas, a equação aparece com todos os termos rotulados, para você ver quanto espaço os rótulos precisam. Em um PDF, cada etapa ganha sua própria página, como acontece com os fragmentos.
