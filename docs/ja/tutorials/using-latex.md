---
source: ac0898a3fbb4
---

# LaTeX と数式

このページでは、Parallax で数式や図を書く方法を詳しく説明します。簡単なインライン数式から複雑な TikZ の図までを扱います。

## LaTeX ブロックを挿入する

**LaTeX ブロック**は、ディスプレイ数式や図を書くためのスライド要素です。

1. ツールバーの **挿入** を開きます。
2. **数式とコード** の下にある **LaTeX と TikZ** を選びます。
3. スライドに LaTeX 要素が配置され、右側に **LaTeX エディタパネル** が開きます。
4. パネルは 2 つのペインに分かれています。左がエディタ、右がライブプレビューです。

パネルを閉じた後は、他の要素と同じように LaTeX ブロックを移動したりサイズを変更したりできます。

### 出力例

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/latex-equation.html" style="width:100%;height:100px;border:none"></iframe>
</div>

## ディスプレイ数式を書く

ディスプレイ数式には標準の LaTeX の区切り記号を使います。次のどれでも使えます。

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

### 揃えた複数行の数式

```latex
\begin{align}
  \nabla \times \mathbf{E} &= -\frac{\partial \mathbf{B}}{\partial t} \\
  \nabla \times \mathbf{B} &= \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}
\end{align}
```

### 行列

```latex
\[
  \mathbf{A} = \begin{pmatrix} a_{11} & a_{12} \\ a_{21} & a_{22} \end{pmatrix},
  \quad
  \det(\mathbf{A}) = a_{11}a_{22} - a_{12}a_{21}
\]
```

### 場合分け（区分関数）

```latex
\[
  f(x) = \begin{cases}
    x^2 & \text{if } x \geq 0 \\
    -x  & \text{if } x < 0
  \end{cases}
\]
```

## TikZ で図を描く

TikZJax は WebAssembly を使ってブラウザ上で動作します。`tikzpicture` 環境を使います。

### シンプルなノード図

```latex
\begin{tikzpicture}[>=stealth, node distance=2.5cm]
  \node[circle, draw] (x) {$x$};
  \node[circle, draw, right of=x] (f) {$f$};
  \node[circle, draw, right of=f] (y) {$y$};
  \draw[->] (x) -- (f) node[midway, above] {\small input};
  \draw[->] (f) -- (y) node[midway, above] {\small output};
\end{tikzpicture}
```

### 可換図式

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

### プロット / 関数の曲線

```latex
\begin{tikzpicture}[scale=1.2]
  \draw[->] (-0.2,0) -- (3.5,0) node[right] {$x$};
  \draw[->] (0,-0.2) -- (0,2.5) node[above] {$y$};
  \draw[domain=0:3, smooth, thick, blue] plot (\x, {exp(-\x)*2});
  \node at (2.5,1.2) [blue] {$y=2e^{-x}$};
\end{tikzpicture}
```

## テキスト要素内のインライン数式

どの **テキストボックス** でも、数式を `$...$` で囲みます。

- `The variance is $\sigma^2 = \frac{1}{N}\sum_i (x_i - \mu)^2$.`
- `Set $\alpha = 0.05$ for a 95% confidence interval.`

インライン数式は、テキストエディタを終了すると（`Escape` を押す）KaTeX で表示されます。

## よく使う KaTeX のパッケージとコマンド

KaTeX は、よく使われる LaTeX パッケージを標準でサポートしています。その一部を紹介します。

| パッケージ / 機能 | 例 |
|---|---|
| `amsmath` | `\begin{align}`, `\begin{cases}`, `\text{}` |
| `amssymb` | `\mathbb{R}`, `\mathcal{L}`, `\varnothing` |
| `boldsymbol` | `\boldsymbol{\theta}`, `\boldsymbol{\mu}` |
| `physics`（一部） | `\bra{}`, `\ket{}`, `\braket{}` |
| `cancel` | `\cancel{x}`, `\bcancel{x}` |
| `color` | `\color{red}{x}` |
| `mhchem` | `\ce{H2O}`, `\pu{9.81 m/s^2}` |

サポートされている関数の一覧は [KaTeX のサポート表](https://katex.org/docs/support_table.html) を参照してください。

### 化学反応式

mhchem パッケージの `\ce{…}` で化学式や化学反応を、`\pu{…}` で物理単位を書けます。

| 入力 | 結果 |
|---|---|
| `\ce{H2O}` | H₂O |
| `\ce{2H2 + O2 -> 2H2O}` | 2H₂ + O₂ → 2H₂O |
| `\ce{N2 + 3H2 <=> 2NH3}` | ⇌ を使った平衡 |
| `\ce{SO4^2-}` | SO₄²⁻ |
| `\ce{^{14}_{6}C}` | 質量数と原子番号付きの炭素 14 |
| `\ce{CaCO3 ->[\Delta] CaO + CO2}` | 矢印の上に条件 |
| `\pu{25 kJ mol-1}` | 25 kJ mol⁻¹ |

これらは数式が使える場所ならどこでも使えます。テキストボックス内のインライン数式、LaTeX ブロック、数式、図のラベルで、エディタでも発表中でも機能します。例外は TikZ の図エディタです。そのラベルは LaTeX 向けに書かれるため、`\usepackage{mhchem}` が必要です。3D 構造については [分子](/tutorials/molecules) を参照してください。

## 表示の問題を解決する

**プレビューで「Unknown command」エラーが出る**
そのコマンドは KaTeX でサポートされていません。KaTeX のサポート表を確認して、代わりのコマンドを探してください。たとえば `\bm` の代わりに `\mathbf` を使います。

**数式は表示されるが、途中で切れている**
LaTeX ブロック要素が小さすぎます。角のハンドルをドラッグしてサイズを変更してください。

**TikZ の図が空白になる（出力もエラーもない）**
- `\begin{tikzpicture}` と `\end{tikzpicture}` があることを確認してください。
- 一部の TikZ ライブラリ（`tikz-cd`、`pgfplots`）は TikZJax で使えない場合があります。`\usetikzlibrary{...}` を追加している場合は、削除してみてください。基本的な TikZ はそれがなくても動作します。

**入力後にインライン数式が表示されない**
まず `Escape` を押してテキストエディタを終了してください。インライン数式は表示モードでのみ表示されます。
