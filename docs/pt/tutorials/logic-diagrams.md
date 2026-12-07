---
source: 14b752270ddd
---

# Diagramas lógicos

Desenhe circuitos lógicos com portas, entradas, saídas, clocks e flip-flops, e o slide mostra cada sinal como ele está: inverta uma entrada ou avance o clock em um passo, veja a mudança percorrer as portas e mantenha a tabela-verdade ao lado do diagrama com a linha atual destacada. O mesmo diagrama pode ser copiado para um artigo como CircuiTikZ, e sua tabela-verdade como um tabular do LaTeX.

## Como criar

1. Abra **Diagramas** na barra de ferramentas e clique em **Portas lógicas**.
2. O editor abre com um meio somador. Altere-o, escolha outro diagrama em **Começar de…** ou escolha **Em branco**.
3. Clique em **Inserir**.

Para alterá-lo depois, clique duas vezes no diagrama ou selecione-o e clique em **Editar diagrama lógico…** no painel à direita.

## Posicionar e conectar

A coluna da esquerda tem as peças. Escolha uma (ou pressione sua tecla) e clique para posicioná-la:

| Peça | Tecla | Saída |
|---|---|---|
| Entrada | `I` | seu valor |
| Saída | `O` | acende em 1 |
| Clock | `K` | alterna a cada passo |
| AND | `A` | 1 se todas as entradas forem 1 |
| OR | `R` | 1 se alguma for 1 |
| NOT | `N` | o oposto |
| NAND, NOR | | o oposto de AND, OR |
| XOR | `X` | 1 se um número ímpar for 1 |
| XNOR | | 1 se um número par for 1 |
| Buffer | | o mesmo |
| Flip-flop D | `F` | D, capturado na subida do clock |

- AND, OR, NAND, NOR, XOR e XNOR aceitam de duas a quatro entradas. Altere o número no painel à direita.
- Com **Fio** (`W`), arraste de um pino até outro. Os fios vão na horizontal, descem e seguem na horizontal. Um arraste que começa ou termina em um fio cria ali uma junção, com seu ponto.
- Com **Selecionar** (`V`), arraste uma peça ou junção para movê-la, e os fios a acompanham. Selecione um fio e arraste sua alça redonda para mover o trecho vertical.
- Clique na caixa de uma entrada para defini-la como 0 ou 1, e o diagrama se atualiza na hora.
- `Delete` remove o que está selecionado. `Ctrl+Z` e `Ctrl+Shift+Z` desfazem e refazem.

## Sinais

Cada fio mostra seu sinal: verde para 1, cinza para 0 e âmbar tracejado para desconhecido, como uma entrada sem conexão ou um latch antes de ser definido. As saídas acendem em 1, e as entradas mostram seu valor. Desative as cores com **Colorir fios pelo sinal**.

- Uma porta decide sozinha quando uma entrada já define o resultado: um 0 em um AND produz 0 mesmo que a outra entrada seja desconhecida.
- Latches e flip-flops guardam o valor de um passo para o outro. Um flip-flop D captura D na subida do clock.
- O painel Diagrama avisa sobre entradas sem conexão, um fio alimentado por duas saídas que discordam e um laço que nunca se estabiliza (um anel ímpar de inversores), que ele mostra como desconhecido.

## Tabelas-verdade

Um diagrama sem flip-flops, clocks ou realimentação, e com até seis entradas, tem uma tabela-verdade, calculada testando todas as entradas. Ela fica no painel Diagrama, com a linha das entradas atuais destacada. Marque **Mostrar no slide** para desenhá-la ao lado do diagrama, onde a linha destacada acompanha as entradas conforme elas mudam. **Copiar como LaTeX** a copia como um tabular.

As entradas são as colunas da tabela, de cima para baixo no diagrama, e o mesmo vale para as saídas.

## Construção passo a passo na apresentação

- Uma entrada começa em 0 ou 1 e muda nos passos que você listar, como `1, 3`.
- Um clock fica alto no primeiro passo, baixo no seguinte, e assim por diante até parar.
- Peças e fios podem aparecer em um passo, e cada passo pode ter uma legenda.
- Quando uma entrada muda, o novo valor de cada fio aparece depois dos que vêm antes dele na lógica, de modo que a mudança percorre as portas.
- **Primeiro passo no passo do slide** alinha os passos do diagrama com os outros fragmentos do slide.
- **Pré-visualizar passos** no editor percorre o diagrama como o slide fará.

A tela mostra o diagrama como o slide começa, com todas as peças desenhadas. Um PDF impresso tem uma página para cada passo, com os sinais daquele passo.

## CircuiTikZ

**Copiar CircuiTikZ** copia o diagrama com cada porta como uma porta lógica do CircuiTikZ na sua posição, e cada fio desenhado entre suas âncoras:

```latex
\usepackage[american]{circuitikz}
\usetikzlibrary{calc}
...
\begin{circuitikz}
  \draw (0.75, 2) node[ocirc] (A) {} node[left] {$A$};
  \draw (3, 1.75) node[xor port] (g1) {};
  \draw (g1.out) -- (S);
  ...
\end{circuitikz}
```

O CircuiTikZ desenha as portas no próprio tamanho, então o espaçamento pode sair um pouco diferente do slide. Confira os pinos de um flip-flop D com a sua versão do CircuiTikZ: a exportação usa o pino 1 para D, o pino 3 para o clock, o pino 6 para Q e o pino 4 para Q̄.

A exportação para PowerPoint desenha o diagrama como imagem, como o slide começa, com os rótulos como texto simples.
