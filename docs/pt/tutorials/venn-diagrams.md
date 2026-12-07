---
source: 0e24c3522496
---

# Diagramas de Venn

Digite uma expressão de conjuntos, como `A \cap (B \cup C)`, e as regiões que ela indica ficam sombreadas. Ou clique nas regiões, e a expressão é escrita para você na forma mais simples. Monte o sombreamento uma operação por vez enquanto apresenta, confira uma identidade como a lei de De Morgan com os dois lados desenhados lado a lado, preencha as contagens de um problema e copie o diagrama para um artigo como TikZ.

## Como criar

1. Abra **Diagramas** na barra de ferramentas e clique em **Diagrama de Venn**.
2. O editor abre com *A* ∩ (*B* ∪ *C*), montado em quatro etapas. Digite por cima, escolha outro diagrama em **Começar de…** ou escolha **Em branco**.
3. Clique em **Inserir**.

Para alterá-lo depois, clique duas vezes no diagrama ou selecione-o e clique em **Editar diagrama de Venn…** no painel à direita.

## Como escrever expressões

Digite na caixa **Sombrear**, no topo. Funcionam o TeX de um artigo, os símbolos do teclado virtual à esquerda e os caracteres comuns do teclado:

| Operação | Aparência | Digite qualquer um de |
|---|---|---|
| União | *A* ∪ *B* | `\cup` `∪` `\|` `+` `or` |
| Interseção | *A* ∩ *B* | `\cap` `∩` `&` `and`, ou `AB` lado a lado |
| Diferença | *A* ∖ *B* | `\setminus` `∖` `-` `A\B` `minus` |
| Diferença simétrica | *A* △ *B* | `\triangle` `\ominus` `\oplus` `Δ` `xor` |
| Complemento | *A*′, *A*ᶜ, *A̅* | `A'` `A^c` `A^\complement` `\overline{A}` `~A` `not A` |
| Universo | *U*, Ω, *S*, ξ | o rótulo do universo, `U`, `\Omega`, `\xi` ou `\mathcal{E}` |
| Conjunto vazio | ∅ | `\varnothing` `\emptyset` `∅` |

O complemento é lido primeiro, depois a interseção e, por fim, união, diferença e diferença simétrica, da esquerda para a direita. Quando essa ordem decide algo, a linha abaixo da caixa mostra como a expressão foi lida, com parênteses: `A \cup B \setminus C` é lida como (*A* ∪ *B*) ∖ *C*.

Se não for possível ler a expressão, a linha abaixo da caixa diz o motivo e marca onde está o problema. O diagrama mantém o último sombreamento até a expressão voltar a ser lida.

Nas expressões, cada conjunto é indicado por uma letra. O rótulo dele no diagrama pode ser qualquer coisa, como `\text{French}`, na aba **Estilo**.

## Conjuntos e layouts

A coluna da esquerda define quantos conjuntos há, de um a quatro, e o layout deles. Dois conjuntos podem se sobrepor, ficar um dentro do outro ou separados, e três podem se sobrepor, ficar em fila ou aninhados. Quatro conjuntos são desenhados como elipses, já que quatro círculos não conseguem formar as 16 regiões.

Arraste o contorno de um conjunto para movê-lo e segure `Shift` para redimensioná-lo. Uma região para a qual o layout não tem espaço não é desenhada, e o painel avisa se a expressão a sombreia.

## Como clicar nas regiões

Clique em uma região para sombreá-la ou limpá-la. A expressão é reescrita na forma mais simples que indica o que está sombreado, na mesma sintaxe em que você a digitou. **Desfazer** traz de volta o que você tinha escrito.

A aba **Regiões** lista todas as regiões por número (de I a VIII para três conjuntos, na ordem usual dos livros didáticos), por nome, como *A* ∩ *B*′ ∩ *C*′, e por extenso, como *somente A*. Clique em uma linha para sombreá-la. **Rotular regiões** escreve os números ou nomes no diagrama.

## Montagem por etapas

Na aba **Etapas**, **Montar por etapas** cria etapas a partir da expressão. Para cada operação, de dentro para fora, uma etapa hachura os dois lados em direções diferentes, e a seguinte preenche o resultado. Cada etapa recebe uma legenda que explica o que a operação significa. **Uma etapa por lado** pula as operações.

As etapas são camadas que você pode editar. Cada camada é uma expressão com um estilo (sólido, linhas em quatro direções, pontos ou contorno), uma cor, a etapa em que aparece e a etapa depois da qual fica. **Adicionar camada** acrescenta uma no final, por exemplo para contornar uma região ao fim da montagem. As legendas podem usar `$…$` para matemática.

## Comparação entre dois lados

Uma expressão com `=`, `\neq`, `\subseteq` ou `\supseteq` desenha os dois lados lado a lado, com a relação entre eles e um veredito abaixo: se ela vale e, se não valer, quais regiões fazem a diferença. Clique em uma região de qualquer um dos diagramas para alterar aquele lado.

Um layout que deixa uma região de fora a considera vazia. Assim, com *A* desenhado dentro de *B*, *A* ∩ *B* = *A* vale, e o painel informa que vale por causa do layout.

## Números nas regiões

Na aba **Números**, escolha o que vai nas regiões:

- **Contagens**: escreva fatos, um por linha, como `|U| = 40`, `|F \cap S| = 7` ou `n(F) = 22`. A contagem de cada região é calculada a partir deles. As regiões que os fatos não determinam mostram um ponto de interrogação. O total do conjunto sombreado ainda pode ser determinado: a partir de `|F| = 22`, `|S| = 18` e `|F \cap S| = 7`, obtém-se |*F* ∪ *S*| = 33 sem |*U*|.
- **Probabilidade**: o mesmo, com fatos como `P(A) = 0.3`, `P(A \cap B) = 1/10` ou `P(A | B) = 0.5`, e as regiões somando 1.
- **Elementos**: liste os elementos de cada conjunto, separados por vírgulas (intervalos como `1..12` funcionam), e cada elemento é escrito na sua região.

O painel aponta qualquer fato que não consegue ler ou que contradiz os anteriores, e qualquer contagem que resulte negativa ou não inteira.

**Revelar** mostra os números todos de uma vez ou de dentro para fora, uma etapa por anel: primeiro o centro, depois as regiões em dois conjuntos, depois em um e, por fim, a parte de fora, que é a ordem em que esses problemas são resolvidos.

## Apresentação

Cada camada, número e legenda aparece na sua etapa, surgindo gradualmente. **Esmaecer etapas anteriores** esmaece o que veio antes. **Pré-visualizar montagem** percorre as etapas no editor. **Primeira etapa na etapa do slide** permite que as etapas do diagrama comecem mais tarde no slide.

A tela mostra a última etapa. Um PDF tem uma página para cada etapa. A exportação para PowerPoint inclui o diagrama como imagem, com a hachura desenhada como linhas.

## TikZ

**Copiar TikZ** (no editor ou no painel à direita) copia o diagrama como TikZ simples. Cada conjunto é uma macro de caminho, como `\setA`, e cada parte sombreada é um escopo de `\clip`s. A parte de fora de um conjunto é o universo recortado junto com o conjunto pela regra par-ímpar. A hachura requer `\usetikzlibrary{patterns}`. Marque **Etapas do Beamer** no editor para envolver cada etapa em `\only<…>` para o Beamer. **Copiar expressão** copia a expressão como TeX.
