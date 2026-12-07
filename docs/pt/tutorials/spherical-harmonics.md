---
source: f59558649e51
---

# Harmônicos esféricos

Coloque harmônicos esféricos Yₗᵐ, e somas deles, em um slide: como lóbulos, como uma esfera colorida, como uma superfície vibrando, como um mapa do céu ou como a tabela completa de ℓ e m. Arraste um para girá-lo enquanto apresenta, faça-o girar ou se mover como uma onda e avance por imagens que se transformam de uma para a outra.

## Como adicionar

Abra **Diagramas** na barra de ferramentas e clique em **Harmônicos esféricos**. Um Y₂¹ complexo aparece no slide, desenhado como lóbulos coloridos pela fase, em cores adequadas ao fundo do slide. Todo o resto é definido no painel à direita. **Começar de** oferece imagens prontas: os cinco orbitais d como etapas, as tabelas real e complexa até ℓ = 3, linhas nodais em uma esfera, uma estrela vibrando, um híbrido sp³ montado termo a termo, uma calota polar com o limite de banda aumentando etapa por etapa e um mapa do céu aleatório.

Com o elemento selecionado, **arraste-o no canvas para girá-lo**, com o eixo z mantido na vertical. **Manter esta vista** guarda esse ângulo como o inicial; **Redefinir vista** volta ao padrão. Para mover o elemento, arraste-o antes de selecioná-lo ou use as setas do teclado.

## A função

| Função | O que é |
|---|---|
| **Um** | Um único harmônico: escolha ℓ e m e o **Tipo**. **Complexo** é Yₗᵐ; **Real** dá os harmônicos reais que os químicos desenham como orbitais, chamados s, p_x, d_xy, f_xyz… até ℓ = 3. |
| **Soma** | Uma soma que você digita, como `(s + p_x + p_y + p_z)/2` ou `Y(2,1) - i Y(2,-1)`. |
| **Calota** | Um disco na esfera (1 dentro, 0 fora) em (θ₀, φ₀) com raio α, limitado a ℓ ≤ ℓmax. Sua borda oscila (o fenômeno de Gibbs), de forma mais fina à medida que ℓmax cresce. |
| **Céu aleatório** | Um campo aleatório com espectro de potência Cℓ ∝ ℓ⁻ⁿ até ℓmax, como um mapa da radiação cósmica de fundo. **Novo sorteio** escolhe outro. Aumentar ℓmax acrescenta detalhes sem mover as estruturas grandes. |

Em uma soma digitada:

- `Y(2,1)` é complexo ou real, conforme a opção **Tipo**; `Y_2^1` e `Y_{2}^{-1}` são sempre complexos; `Y_{2,-1}` é sempre real.
- Os nomes de orbitais são reais: `s`, `p_x`, `p_y`, `p_z`, `d_xy`, `d_yz`, `d_z2` (ou `d_{z^2}`), `d_xz`, `d_x2-y2` e os orbitais f, como `f_xyz` e `f_z3`.
- Os coeficientes podem ser decimais, frações, `i`, `sqrt(2)` e `pi`, e podem multiplicar um parêntese: `(s + p_z)/sqrt(2)`.

A linha abaixo da caixa mostra como a soma foi interpretada. Um produto de dois harmônicos não é permitido, já que não é uma soma de harmônicos sem os coeficientes de Clebsch–Gordan, nem um número sozinho.

## Como exibir

**Mostrar** escolhe o que é desenhado: o próprio valor **f** (com sinal quando é real, colorido pela fase quando é complexo), sua parte real ou imaginária, |f| ou |f|².

| Vista | O que desenha |
|---|---|
| **Lóbulos** | r = \|f(θ, φ)\|, a imagem dos livros, colorida pelo sinal, ou pela fase quando f é complexo. |
| **Esfera** | A esfera unitária colorida por f, com suas linhas nodais. |
| **Forma** | r = 1 + εf: uma estrela, gota ou núcleo vibrando. **Amplitude** define ε. |
| **Mapa** | Um mapa de Mollweide ou plate carrée. Marque **Longitude cresce para a esquerda** para um mapa do céu. |
| **Tabela** | Todos os harmônicos até ℓ = 1 a 5, uma linha para cada ℓ, como lóbulos ou esferas. |

As cores seguem o tipo de valor. Valores reais são laranja onde positivos e azuis onde negativos, passando pelo cinza nas vistas de esfera, forma e mapa, para que os nós apareçam como zero. Valores complexos são coloridos pela fase em um círculo de matizes, começando pelo mesmo laranja na fase 0 e chegando ao azul em π; na esfera e no mapa, as cores escurecem em direção a |f| = 0. A **Legenda de cores** no canto mostra qual esquema está em uso.

**Movimento** faz o elemento ficar **Girando** em torno do eixo z ou se mover como uma **Onda**, multiplicado por e^(−iωt): um Yₗᵐ complexo percorre o eixo, e um real fica parado no lugar, oscilando. Com a redução de movimento ativada nas configurações do sistema, ele fica parado.

**Rótulo** coloca o nome no canto superior esquerdo, ou o nome e sua fórmula exata. **Linhas nodais**, **Eixos** e **Legenda de cores** podem ser desativados.

## A fórmula

Abaixo das configurações, o painel mostra a forma fechada exata de um único harmônico nas convenções atuais, como

Y₂¹(θ, φ) = −½ √(15/2π) sin θ cos θ e^(iφ)

Um harmônico real também ganha sua forma cartesiana, como d_xy = ½ √(15/π) xy/r², e a contagem de seus nós. **Copiar TeX** copia a fórmula. **Copiar Python** copia um script que desenha a mesma imagem com NumPy, SciPy e Matplotlib.

## Convenções

θ é o ângulo polar a partir de +z e φ o azimute a partir de +x, como nos textos de física e na `sph_harm_y` do SciPy. Em **Convenções**:

- **Fase de Condon–Shortley** (ativada por padrão) é o fator (−1)ᵐ em Yₗᵐ para m > 0. Desative-a para que Yₗ⁻ᵐ seja o conjugado complexo de Yₗᵐ, como fazem a geodésia e alguns textos de química.
- **Normalização**: ortonormal (∫|Y|² dΩ = 1, como na mecânica quântica), 4π (geodésia), semi-normalizada de Schmidt (4π/(2ℓ + 1), geomagnetismo) ou não normalizada (Pₗᵐ(cos θ) e^(imφ)).

Os harmônicos reais são √2 (−1)ᵐ Re Yₗᵐ para m > 0 e √2 (−1)ᵐ Im Yₗ^|m| para m < 0, de modo que o lóbulo positivo de p_x fica em +x qualquer que seja a convenção de fase. Um único harmônico é sempre desenhado em escala para caber; as convenções mudam sua fórmula e os pesos dos termos em uma soma.

## Etapas

Cada etapa é uma imagem completa: sua função, vista, o que ela mostra, seu movimento e seu ângulo, com uma legenda abaixo. A faixa de etapas no painel escolhe qual delas as configurações editam, e o canvas a mostra.

- **Adicionar etapa** coloca uma cópia da imagem atual depois dela, para você alterar. **↑** e **↓** reordenam as etapas, e **Remover** exclui uma.
- **Construir** cria uma sequência completa a partir da imagem atual: cada m para o seu ℓ; ℓ = 0, 1, … até o seu; limites de banda 1, 2, 4, … para uma calota ou um céu; ou uma soma um termo por vez, normalizada à medida que cresce.
- **Primeira etapa na etapa do slide** posiciona as etapas entre as outras animações do slide.

Ao passar para uma etapa, a imagem se transforma na seguinte. Entre um mapa e uma vista 3D, ou de e para uma tabela, ela faz uma transição gradual.

## Impressão e exportação

- **PDF**: a imagem como ela abre e em cada etapa, parada, com o dobro da resolução da tela.
- **HTML offline**: funciona como na apresentação, sem precisar de internet.
- **PowerPoint (.pptx)**: uma imagem dela como abre, com o nome em texto simples.

Ela é desenhada com WebGL 2, presente nos navegadores atuais. Onde ele estiver desativado, o elemento avisa. Arrastar gira o elemento, então ele não pode ter uma ação de clique própria; o clique ou a passagem do mouse em outro elemento ainda pode mostrá-lo ou ocultá-lo.
