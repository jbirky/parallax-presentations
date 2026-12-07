---
source: ac0898a3fbb4
---

# LaTeX e matemática

Esta página explica em detalhes como escrever notação matemática e diagramas no Parallax, de expressões simples em linha a figuras complexas em TikZ.

## Inserir um bloco LaTeX

Um **bloco LaTeX** é um elemento de slide dedicado a matemática em bloco e diagramas.

1. Abra **Inserir** na barra de ferramentas.
2. Em **Matemática e código**, escolha **LaTeX e TikZ**.
3. Um elemento LaTeX é colocado no slide e o **painel do editor LaTeX** se abre no lado direito.
4. O painel tem duas áreas: a da esquerda é o editor, a da direita é uma pré-visualização ao vivo.

Depois de fechar o painel, você pode mover e redimensionar o bloco LaTeX como qualquer outro elemento.

### Exemplo de resultado

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/latex-equation.html" style="width:100%;height:100px;border:none"></iframe>
</div>

## Escrever matemática em bloco

Use os delimitadores padrão do LaTeX para matemática em bloco. Todos os seguintes funcionam:

```latex
\[ E = mc^2 \]
```

```latex
\begin{equation}
  \oint_{\partial \Sigma} \mathbf{B} \cdot d\boldsymbol{\ell} = \mu_0 I_{\text{enc}}
\end{equation}
```

```latex
\begin{equation*}
  \hat{H} \left| \psi \right\rangle = E \left| \psi \right\rangle
\end{equation*}
```

### Equações alinhadas em várias linhas

```latex
\begin{align}
  \nabla \times \mathbf{E} &= -\frac{\partial \mathbf{B}}{\partial t} \\
  \nabla \times \mathbf{B} &= \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}
\end{align}
```

### Matrizes

```latex
\[
  \mathbf{A} = \begin{pmatrix} a_{11} & a_{12} \\ a_{21} & a_{22} \end{pmatrix},
  \quad
  \det(\mathbf{A}) = a_{11}a_{22} - a_{12}a_{21}
\]
```

### Casos (funções definidas por partes)

```latex
\[
  f(x) = \begin{cases}
    x^2 & \text{if } x \geq 0 \\
    -x  & \text{if } x < 0
  \end{cases}
\]
```

## Usar TikZ para diagramas

O TikZJax roda no navegador usando WebAssembly. Use um ambiente `tikzpicture`:

### Diagrama simples de nós

```latex
\begin{tikzpicture}[>=stealth, node distance=2.5cm]
  \node[circle, draw] (x) {$x$};
  \node[circle, draw, right of=x] (f) {$f$};
  \node[circle, draw, right of=f] (y) {$y$};
  \draw[->] (x) -- (f) node[midway, above] {\small input};
  \draw[->] (f) -- (y) node[midway, above] {\small output};
\end{tikzpicture}
```

### Diagrama comutativo

```latex
\begin{tikzpicture}
  \node (A) at (0,2) {$A$};
  \node (B) at (2,2) {$B$};
  \node (C) at (0,0) {$C$};
  \node (D) at (2,0) {$D$};
  \draw[->] (A) -- node[above] {$f$} (B);
  \draw[->] (A) -- node[left]  {$g$} (C);
  \draw[->] (B) -- node[right] {$h$} (D);
  \draw[->] (C) -- node[below] {$k$} (D);
\end{tikzpicture}
```

### Gráfico / curva de função

```latex
\begin{tikzpicture}[scale=1.2]
  \draw[->] (-0.2,0) -- (3.5,0) node[right] {$x$};
  \draw[->] (0,-0.2) -- (0,2.5) node[above] {$y$};
  \draw[domain=0:3, smooth, thick, blue] plot (\x, {exp(-\x)*2});
  \node at (2.5,1.2) [blue] {$y=2e^{-x}$};
\end{tikzpicture}
```

## Matemática em linha em elementos de texto

Dentro de qualquer **caixa de texto**, coloque as expressões entre `$...$`:

- `The variance is $\sigma^2 = \frac{1}{N}\sum_i (x_i - \mu)^2$.`
- `Set $\alpha = 0.05$ for a 95% confidence interval.`

A matemática em linha é renderizada pelo KaTeX quando você sai do editor de texto (pressione `Escape`).

## Pacotes e comandos comuns do KaTeX

O KaTeX já vem com suporte aos pacotes LaTeX mais comuns. Uma seleção:

| Pacote / recurso | Exemplo |
|---|---|
| `amsmath` | `\begin{align}`, `\begin{cases}`, `\text{}` |
| `amssymb` | `\mathbb{R}`, `\mathcal{L}`, `\varnothing` |
| `boldsymbol` | `\boldsymbol{\theta}`, `\boldsymbol{\mu}` |
| `physics` (parcial) | `\bra{}`, `\ket{}`, `\braket{}` |
| `cancel` | `\cancel{x}`, `\bcancel{x}` |
| `color` | `\color{red}{x}` |
| `mhchem` | `\ce{H2O}`, `\pu{9.81 m/s^2}` |

Consulte a [tabela de suporte do KaTeX](https://katex.org/docs/support_table.html) para ver a lista completa de funções suportadas.

### Equações químicas

`\ce{…}`, do pacote mhchem, escreve fórmulas e reações químicas, e `\pu{…}` escreve unidades físicas:

| Você digita | Você obtém |
|---|---|
| `\ce{H2O}` | H₂O |
| `\ce{2H2 + O2 -> 2H2O}` | 2H₂ + O₂ → 2H₂O |
| `\ce{N2 + 3H2 <=> 2NH3}` | um equilíbrio, com ⇌ |
| `\ce{SO4^2-}` | SO₄²⁻ |
| `\ce{^{14}_{6}C}` | carbono-14, com seu número de massa e número atômico |
| `\ce{CaCO3 ->[\Delta] CaO + CO2}` | uma condição sobre a seta |
| `\pu{25 kJ mol-1}` | 25 kJ mol⁻¹ |

Eles funcionam onde quer que a matemática funcione: matemática em linha em caixas de texto, blocos LaTeX, equações e rótulos de diagramas, no editor e durante a apresentação. A exceção é o editor de diagramas TikZ, pois seus rótulos são escritos para LaTeX, que precisa de `\usepackage{mhchem}`. Para estruturas 3D, veja [Moléculas](/tutorials/molecules).

## Solução de problemas de renderização

**Erro "Unknown command" na pré-visualização**
O comando não é suportado pelo KaTeX. Consulte a tabela de suporte do KaTeX e encontre um equivalente. Por exemplo, use `\mathbf` em vez de `\bm`.

**A equação é renderizada, mas aparece cortada**
O elemento do bloco LaTeX é pequeno demais. Redimensione-o arrastando as alças dos cantos.

**O diagrama TikZ fica em branco (sem resultado, sem erro)**
- Verifique se você tem `\begin{tikzpicture}` e `\end{tikzpicture}`.
- Algumas bibliotecas TikZ (`tikz-cd`, `pgfplots`) podem não estar disponíveis no TikZJax. Tente remover as chamadas `\usetikzlibrary{...}`, se você tiver adicionado alguma: o TikZ básico funciona sem elas.

**A matemática em linha não é renderizada depois de digitar**
Primeiro pressione `Escape` para sair do editor de texto. A matemática em linha só é renderizada no modo de visualização.
