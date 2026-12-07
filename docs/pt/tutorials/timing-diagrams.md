---
source: c24d63738436
---

# Diagramas de temporização

Desenhe formas de onda de clock, sinais e barramentos com poucas linhas de WaveJSON, o formato do [WaveDrom](https://wavedrom.com), que é o usado em datasheets de hardware e materiais de aula. Durante a apresentação, as formas de onda podem aparecer ciclo a ciclo, com um cursor na borda e uma legenda para cada etapa. O WaveDrom também desenha os campos de bits de um registrador.

## Como criar

1. Abra **Diagramas** na barra de ferramentas e clique em **Diagrama de temporização**.
2. O editor abre com um clock, um barramento de dados e um handshake de requisição e confirmação. Edite o WaveJSON à esquerda ou escolha outro diagrama em **Começar de…**: um byte SPI, I²C, um quadro UART, um handshake valid e ready no estilo AXI, um pipeline ou os campos de uma instrução RISC-V.
3. Clique em **Inserir**.

O diagrama à direita é redesenhado enquanto você digita. Se o WaveJSON não puder ser lido, a linha abaixo dele informa o motivo e em qual linha.

Para alterá-lo depois, clique duas vezes no diagrama ou selecione-o e clique em **Editar diagrama de temporização…** no painel à direita.

## Como escrever WaveJSON

Um diagrama é uma lista de sinais, cada um com um nome e uma onda, com um caractere para cada ciclo:

```js
{ signal: [
  { name: 'clk',  wave: 'p.....' },
  { name: 'data', wave: 'x.34.x', data: ['head', 'body'] },
  { name: 'req',  wave: '0.1..0' },
] }
```

| Caractere | Desenha |
|---|---|
| `p` `n` | Um clock subindo ou descendo no início de cada ciclo; `P` `N` acrescentam uma seta na borda |
| `0` `1` | Nível baixo ou alto |
| `l` `h` | Nível baixo ou alto com borda abrupta, como a de um clock |
| `x` | Desconhecido |
| `z` | Alta impedância |
| `=` e `2` a `9` | Um valor em um barramento, rotulado em ordem a partir da lista `data` do sinal; o dígito define a cor |
| `.` | O mesmo que o ciclo anterior |
| `\|` | Um intervalo, para tempo omitido |
| `u` `d` | Pull-up ou pull-down |

Outras coisas que você pode escrever:

- `{}` deixa uma linha vazia; `['Name', signal, signal]` coloca sinais em um grupo com rótulo.
- `period: 2` alonga os ciclos de um sinal; `phase: 0.5` o desloca.
- `node: '..a...'` dá nome a eventos, e `edge: ['a~>b label']` desenha uma seta entre eles: `->` reta, `~>` curva, `-|>` em ângulo reto, `<->` nos dois sentidos.
- `head: { text: 'Title', tick: 0 }` adiciona um título e numera os ciclos; `foot` coloca texto abaixo.
- `config: { hscale: 2 }` alarga todos os ciclos.

As chaves não precisam de aspas, as strings podem usar aspas simples e uma lista pode terminar com vírgula, como no próprio editor do WaveDrom. O [tutorial](https://wavedrom.com/tutorial.html) do WaveDrom mostra todos os recursos.

### Registradores

Uma lista de campos em `reg` desenha um registrador, com os bits menos significativos à direita:

```js
{ reg: [
  { bits: 7,  name: 'opcode', attr: 'OP-IMM' },
  { bits: 5,  name: 'rd' },
  { bits: 3,  name: 'funct3' },
  { bits: 5,  name: 'rs1' },
  { bits: 12, name: 'imm[11:0]' },
], config: { bits: 32 } }
```

## Cores

**Para slide escuro** desenha com o tema escuro do WaveDrom; **Para slide claro**, com o tema habitual. Um novo diagrama acompanha o slide em que está. Altere isso no editor ou no painel à direita.

## Como revelar ciclo a ciclo

Em **Etapas**, no editor, cada etapa mostra as formas de onda até um ciclo:

- **Adicionar etapa** revela um ciclo a mais que a etapa anterior; digite sobre o ciclo para alterá-lo. Uma etapa pode parar no meio de um ciclo (2,5).
- **Uma etapa a cada _n_ ciclos** cria uma etapa para cada _n_ ciclos até o fim.
- **Antes da primeira, mostrar** define quanto aparece quando o slide abre. Com 0, só os nomes dos sinais aparecem.
- Dê uma **legenda** a uma etapa e ela aparece abaixo do diagrama a partir dessa etapa, até que a legenda de uma etapa posterior a substitua.
- **Cursor onde as formas de onda param** desenha uma linha tracejada na borda do que está sendo mostrado.

Clique em **Pré-visualizar etapas** para percorrê-las como no slide apresentado (→ e ←). **Primeira etapa na etapa do slide**, no painel à direita, posiciona as etapas entre as outras animações do slide.

A tela de edição sempre mostra todos os ciclos. Em um PDF, cada etapa ganha sua própria página. Registradores não têm etapas.

## Como exportar

- **Copiar WaveJSON**, no painel à direita ou no editor, copia o código-fonte, que também abre no [editor do WaveDrom](https://wavedrom.com/editor.html).
- **SVG**, no editor, copia o desenho como o texto de um arquivo SVG, para um artigo ou datasheet.
- A exportação para **PowerPoint (.pptx)** coloca o diagrama no slide como imagem.

O WaveDrom é de Aliaksei Chapyzhenka e outros, sob a licença MIT.
