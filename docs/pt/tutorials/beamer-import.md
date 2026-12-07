---
source: 03e02a2c45c3
---

# Slides a partir do LaTeX Beamer

Traga uma apresentação Beamer para o Parallax ou escreva frames em Beamer e obtenha slides. Cada frame vira slides que você edita como qualquer outro: caixas de texto com matemática, listas, figuras, tabelas, código e TikZ, com `\pause` como etapas que você avança clicando.

## Adicionar slides a uma apresentação

1. Escolha **Arquivo › Importar › LaTeX Beamer…**.
2. Digite ou cole o código Beamer à esquerda: um documento inteiro ou só alguns frames. Os slides aparecem à direita enquanto você digita. **Começar com um exemplo** preenche uma apresentação curta para você testar.
3. Clique em um frame para deixá-lo de fora ou em **Desmarcar todos** e escolha os que quiser.
4. Clique em **Adicionar slides**. Eles entram depois do slide em que você está.

## Criar uma nova apresentação

No painel, clique em **Do Beamer**. A janela é a mesma; **Criar apresentação** cria uma apresentação com o nome do `\title` e o formato do `aspectratio` (mude em **Tamanho**).

## Um projeto inteiro

Solte na janela o `.tex` principal ou o `.zip` do projeto como o Overleaf o baixa (**Menu → Download → Source**), ou clique em **Escolher arquivos**. Junto vêm:

- as figuras indicadas por `\includegraphics`, procuradas como o LaTeX procura, inclusive nas pastas do `\graphicspath`. Figuras em PDF são desenhadas como imagens. Elas são enviadas quando você adiciona os slides.
- os arquivos trazidos por `\input` e `\include`.
- os arquivos `.bib`. As referências citadas nos slides entram na bibliografia, e o slide de referências é criado para você. Uma referência que a apresentação já tem é citada como está.

Você pode soltar mais arquivos depois, como figuras que faltaram da primeira vez.

## O que é importado

| Beamer | No Parallax |
|---|---|
| Frames, `\frametitle`, `\framesubtitle` | Um slide, com o título em uma caixa de texto lida pela estrutura de tópicos |
| `\titlepage` | Um slide de título feito com `\title`, `\subtitle`, `\author`, `\institute` e `\date` |
| `itemize`, `enumerate`, `description` | Listas, aninhadas como eram |
| `$…$`, `\[…\]`, `equation`, `align`, `gather` | Matemática no texto, desenhada pelo KaTeX |
| `\newcommand`, `\DeclareMathOperator`, `\def`, `\newenvironment` | Expandidos onde são usados |
| `block`, `alertblock`, `exampleblock`, `theorem` e similares | Uma caixa colorida com seu título |
| `columns`, `minipage`s lado a lado | Lado a lado, nas suas larguras |
| `figure`, `\includegraphics`, `\caption` | Imagens, no tamanho pedido no código |
| `tabular` | Uma tabela; se tiver matemática, continua em LaTeX |
| `tikzpicture` | Um elemento LaTeX, desenhado pelo TikZJax com os `\usetikzlibrary` do preâmbulo |
| `verbatim`, `lstlisting`, `minted` | Código, na sua linguagem |
| `\cite` e variantes | Citações |
| `\footnote` | Texto pequeno no rodapé do slide |
| `\note` | Notas do apresentador |
| `\section`, `\subsection` | Seções, e o slide que cada frame de `\AtBeginSection` gera |
| `\textbf`, `\emph`, `\alert`, `\textcolor`, `\href`, tamanhos | O mesmo, no texto |

O texto fica do tamanho que tinha no frame, e um frame com conteúdo demais é reduzido até caber.

## Etapas

Em **Etapas**, escolha como `\pause` e especificações de overlay como `<2->` são importados:

- **Montar cada slide**: as partes aparecem uma etapa por vez, como fragmentos. Um frame cujas partes também somem (`\only`, `\alt`, `<1-2>`) vira um slide por etapa, como o Beamer gera páginas.
- **Um slide por etapa**: todo frame com etapas vira um slide por etapa.
- **Só a etapa final**: cada frame como aparece na última etapa.

## Aparência

**Claro** é o do Beamer: um slide branco com títulos e marcadores no azul dele ou nas cores do próprio código, de `\setbeamercolor{structure}`. **Escuro** combina com os slides escuros do Parallax. Ao adicionar a uma apresentação, começa com o que combina com o slide em que você está.

## O que não é importado

Tudo o que a janela não consegue importar aparece listado acima dos slides, com os frames em que está.

- Os temas do Beamer: cabeçalhos, rodapés e navegação. Só as cores são importadas.
- `\ref` e `\eqref`, que aparecem como “?”.
- Figuras EPS: converta para PDF ou PNG antes.
- Comandos de pacotes que o Parallax não conhece mantêm o texto e são indicados na lista.
- Figuras que não estão entre os arquivos aparecem como caixas com o nome. Solte-as na janela para preenchê-las.
