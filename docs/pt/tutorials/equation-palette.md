---
source: c00e86215957
---

# Paleta de equações

A paleta de equações é um seletor visual de símbolos integrado ao editor de LaTeX. Com ela, você insere símbolos matemáticos, letras gregas e estruturas de equações com um clique, sem precisar decorar comandos LaTeX.

## Abrir a paleta de equações

1. Adicione um elemento **LaTeX** ao slide (pelo menu suspenso Texto na barra de ferramentas).
2. Clique duas vezes no elemento LaTeX para abrir o editor.
3. A paleta de equações aparece como uma barra com abas na parte inferior do painel esquerdo do editor, abaixo da área de texto.

## Usar a paleta

1. Coloque o cursor na área de texto LaTeX, onde você quer inserir o símbolo.
2. Clique em uma **aba de categoria** (Grego, Operadores, Relações etc.).
3. Clique em um **botão de símbolo** para inserir o comando LaTeX correspondente na posição do cursor.
4. O painel de pré-visualização à direita é atualizado na hora.

Passe o mouse sobre qualquer botão para ver o comando LaTeX dele em uma dica.

## Categorias

| Categoria | Conteúdo | Exemplos |
|---|---|---|
| **Grego** | Letras gregas minúsculas e maiúsculas | α β γ δ Σ Ω |
| **Operadores** | Operadores aritméticos, de cálculo e de conjuntos | × ÷ ± ∇ ∂ ∞ |
| **Relações** | Relações de igualdade, desigualdade e de conjuntos | ≠ ≤ ≥ ≈ ∝ ∈ ⊂ |
| **Setas** | Setas de direção | → ← ⇒ ⇔ ↦ |
| **Funções** | Funções matemáticas padrão | sin cos tan log lim |
| **Acentos** | Decorações sobre variáveis | x̂ x̄ x⃗ ẋ x̃ |
| **Estruturas** | Frações, raízes, matrizes, integrais | frac, sqrt, sum, int, matrix, cases |
| **Diversos** | Símbolos de física, lógica e outros | ℏ ℓ ⟨⟩ ∀ ∃ ∅ |

## Modelos de estruturas

A categoria **Estruturas** contém modelos que inserem construções LaTeX com várias partes:

- **Fração**: `\frac{a}{b}` — substitua `a` e `b` pelo seu conteúdo
- **Raiz quadrada**: `\sqrt{x}`
- **Raiz enésima**: `\sqrt[n]{x}`
- **Somatório**: `\sum_{i=1}^{n}` — com limites inferior e superior
- **Integral**: `\int_{a}^{b}`
- **Matriz**: `\begin{pmatrix} a & b \\ c & d \end{pmatrix}` — modelo de matriz 2x2
- **Casos**: `\begin{cases} a & \text{if } x > 0 \\ b & \text{otherwise} \end{cases}`

Depois de inserir uma estrutura, edite os valores de exemplo diretamente na área de texto.

::: tip
Você pode combinar cliques na paleta com digitação manual. Por exemplo, clique no botão de fração para inserir `\frac{a}{b}`, selecione `a` e digite o numerador. A paleta insere na posição do cursor, então você pode montar expressões complexas aos poucos.
:::

## Usar com matemática em linha

A paleta de equações também ajuda a editar nós de matemática em linha em elementos de texto. Embora a paleta só esteja disponível na janela completa do editor de LaTeX, você pode:

1. Criar um elemento LaTeX com a sua equação.
2. Copiar o código LaTeX.
3. Colá-lo em um nó de matemática em linha usando o editor de matemática do painel Propriedades.
