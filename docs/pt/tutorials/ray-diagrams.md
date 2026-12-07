---
source: 3e9a3b7ec28d
---

# Diagramas de raios

Coloque lentes, espelhos, prismas e vidro sobre um eixo óptico, ilumine-os com um objeto, um feixe ou um laser, e cada raio é traçado: por lentes e espelhos ideais, do jeito que os livros didáticos desenham, ou por vidro real, com a lei de Snell, reflexão interna total e dispersão. O diagrama encontra a imagem, resolve a equação da lente ou do espelho com os seus números e pode se desenhar raio a raio enquanto você apresenta.

## Como criar

1. Abra **Diagramas** na barra de ferramentas e clique em **Diagrama de raios**.
2. O editor abre com uma câmera: um objeto além de 2F, uma lente convergente e os três raios notáveis. Altere-a ou escolha outro diagrama em **Começar de…**: uma lupa, uma lente divergente, espelhos côncavos e convexos, a lei de Snell e a reflexão interna total, um prisma decompondo a luz branca, um telescópio kepleriano, a aberração esférica, um telescópio Cassegrain ou a profundidade aparente na água.
3. Clique em **Inserir**.

Para alterá-lo depois, clique duas vezes no diagrama ou selecione-o e clique em **Editar diagrama de raios…** no painel direito.

## Peças e luz

Clique em uma peça ou em um tipo de luz à esquerda para adicioná-lo onde provavelmente será útil: uma lente 15 cm depois da última, um objeto 25 cm antes da primeira.

| Peça | O que faz |
|---|---|
| Lente convergente e divergente | Uma lente delgada ideal, com sua distância focal |
| Espelho côncavo e convexo | Um espelho esférico, ideal ou (**Esfera exata**) como um real, com um furo opcional no meio |
| Espelho plano | Reflete pelo lado hachurado, em qualquer ângulo |
| Bloco de vidro, prisma, semicírculo | Refratam com exatidão, com reflexão interna total |
| Lente de vidro | Duas superfícies esféricas e uma espessura; o painel dá a distância focal pela equação dos fabricantes de lentes |
| Superfície da água | Uma fronteira com um material além dela |
| Diafragma de abertura, anteparo | Bloqueiam a luz fora da abertura, ou toda ela |

Os materiais são água, acrílico, vidro crown, vidro flint e diamante, ou qualquer índice. Cada índice varia com o comprimento de onda, e é isso que faz um prisma espalhar a luz branca.

A luz vem de um **objeto** (uma seta cuja ponta emite os raios notáveis e quantos outros você quiser), de uma **fonte pontual**, de um **feixe paralelo** (uma estrela ou a luz do sol; pode ser luz branca) ou de um **laser** (vermelho, verde ou violeta).

Os comprimentos são em centímetros, com o eixo óptico ao longo de y = 0.

## Como mover

- Arraste uma peça para movê-la. Lentes, espelhos, diafragmas e anteparos deslizam ao longo do eixo; segure Shift para tirá-los dele.
- Uma lente ou um espelho selecionado mostra o foco como um ponto: arraste-o para mudar a distância focal e, para além da lente ou do espelho, para alternar entre convergente e divergente. O centro de curvatura de um espelho funciona da mesma forma.
- Vidro, espelhos planos e prismas têm uma alça que os gira, e um feixe ou laser tem um ponto que o direciona.
- Um objeto desliza ao longo do eixo, e sua ponta muda a altura dele.
- Tudo se ajusta a 0,5 cm e 5°. Segure Alt para posicionar livremente e Shift para girar livremente.

A aba **O que faz** do painel direito diz o que a luz faz e muda enquanto você arrasta:

- Para um objeto: onde fica a imagem (16,7 cm depois da lente · real · invertida · ×0,667, menor) e a equação da lente ou do espelho resolvida com os números. Com várias lentes ou espelhos, uma tabela do que cada um faz e o aumento total.
- Para um laser: a lei de Snell com os números em cada superfície e a reflexão interna total quando ela ocorre.
- Para um feixe: quanto um prisma desvia o vermelho e o violeta, o aumento angular de um telescópio ou o espalhamento do foco de um espelho esférico.

Abaixo ficam as configurações da peça selecionada. Os **raios notáveis** dela (paralelo ao eixo, pelo centro, pelo foco e, em um espelho, por C ou até o vértice) podem ser ligados ou desligados e receber uma etapa cada.

## O diagrama

Na aba **Diagrama**:

- **Cores**, para um slide escuro ou claro.
- **Convenção de sinais**: real é positivo (1/f = 1/d<sub>o</sub> + 1/d<sub>i</sub>), como na maioria dos cursos introdutórios, ou cartesiana (1/v − 1/u = 1/f). Só muda a forma como a leitura escreve a equação.
- **Meio**: ar ou água.
- O que os raios mostram: setas, linhas tracejadas de volta às imagens virtuais, raios notáveis que chegam a uma lente além da borda (tracejados até onde a encontram), normais e os ângulos θ₁ e θ₂ onde a luz se desvia, e reflexões fracas no vidro.
- A **imagem**: se é desenhada, seu rótulo e sua etapa.

## Montagem passo a passo

Dê uma etapa a cada raio notável, a um feixe ou laser e à imagem. Quando o slide é apresentado, cada raio se desenha a partir da fonte, passando por todas as superfícies que encontra; depois as setas e linhas tracejadas aparecem aos poucos e, por fim, a imagem. Na aba **Etapas**, dê uma legenda a qualquer etapa, com `$…$` para matemática (`A ray through $F$ leaves parallel.`), e escolha **Esmaecer etapas anteriores** para atenuar os raios já explicados.

Clique em **Pré-visualizar montagem** para percorrê-la como no slide apresentado (→ e ←). **Primeira etapa na etapa do slide**, no painel direito, posiciona as etapas entre as outras animações do slide. Em um PDF, cada etapa ganha sua própria página.

## Como exportar

- **TikZ**, na aba TikZ do editor ou em **Copiar TikZ** no painel direito, é TikZ simples em centímetros (com `arrows.meta` e `decorations.markings`), e cada raio é um caminho que você pode ajustar à mão. **Etapas do Beamer** envolve cada etapa em `\only<…>`.
- **SVG** copia o desenho como o texto de um arquivo SVG.
- A exportação para **PowerPoint (.pptx)** coloca o diagrama no slide como imagem.

## O que fica de fora

Os diagramas de raios são óptica geométrica em duas dimensões: sem difração, interferência ou polarização. Lentes e espelhos ideais formam imagens perfeitas, a menos que o espelho seja exato ou a lente seja de vidro. No vidro, a imagem é a paraxial, onde se encontram os raios próximos ao eixo, e a leitura indica isso.
