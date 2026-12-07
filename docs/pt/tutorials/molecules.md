---
source: 48c4becfb25f
---

# Moléculas

Coloque uma molécula ou proteína em 3D em um slide, a partir do PubChem, do Protein Data Bank ou de um arquivo de estrutura seu. Você pode girá-la e ampliá-la na tela, e você e o público podem girá-la durante a apresentação. As moléculas são desenhadas com [3Dmol.js](https://3dmol.org).

## Como adicionar

1. Abra **Diagramas** na barra de ferramentas e clique em **Molécula**.
2. Escolha de onde vem a estrutura:
   - **PubChem**: digite o nome ou o CID de um composto (`caffeine`, `aspirin`, `2519`). Você recebe a forma 3D calculada pelo PubChem.
   - **Protein Data Bank**: digite um ID do PDB (`1UBQ`, `4HHB`). Entradas grandes demais para o formato PDB vêm em mmCIF.
   - **Arquivo**: envie um arquivo PDB, mmCIF, SDF, MOL, MOL2, XYZ, PQR ou GRO, de até 50 MB.
3. Clique em **Adicionar**.

A estrutura é salva com a apresentação, como uma imagem enviada, então apresentar não depende do PubChem, do PDB nem da internet.

Para usar outra estrutura depois, selecione a molécula e clique em **Trocar molécula…** no painel à direita. Suas configurações de estilo são mantidas.

## Como girar

Com uma molécula selecionada na tela, e sempre que ela for apresentada:

- Arraste para girá-la.
- Role para ampliar ou reduzir.
- Arraste com Ctrl (ou com o botão do meio) para deslocá-la.

Para mover o próprio elemento na tela, clique fora dele primeiro e depois arraste-o.

## Vista inicial

Uma molécula começa enquadrada para caber. Para que ela comece de outro ângulo, gire-a na tela e clique em **Manter esta vista** no painel à direita. **Redefinir vista** volta ao enquadramento para caber.

## Estilo

| Configuração | O que faz |
|---|---|
| **Estilo** | **Auto** desenha proteínas e ácidos nucleicos como cartoon e o restante como bola e bastão. Você também pode escolher Cartoon, Bola e bastão, Bastões, Preenchimento espacial ou Aramado. Em um cartoon, ligantes e íons são desenhados como bola e bastão com carbonos verdes, e a água é omitida. |
| **Cor** | **Auto** colore um cartoon como um arco-íris do N-terminal ao C-terminal, e os átomos por elemento. Você também pode colorir por elemento, por cadeia, como arco-íris ou por estrutura secundária. |
| **Fundo** | Transparente por padrão, para que o slide apareça atrás. Desmarque **Transparente** para dar a ele uma cor própria. |
| **Mostrar hidrogênios** | Desenha os átomos de hidrogênio, se o arquivo os tiver. |
| **Mostrar superfície** | Adiciona uma superfície molecular translúcida. Em proteínas grandes, o cálculo leva alguns segundos. |
| **Girar sozinha** | Gira a molécula devagar enquanto ela é exibida. Pegá-la interrompe o giro. |

## Como citar o PubChem

Para um composto do PubChem, clique em **Citar PubChem** na seção **Citação** do painel à direita. O Parallax busca o registro do composto no PubChem e:

- adiciona à sua biblioteca a citação do PubChem para ele, como o botão **Cite** do PubChem a fornece: *National Center for Biotechnology Information (2026). PubChem Compound Summary for CID 2519, Caffeine.*, com link para o registro, e
- dá o crédito abaixo da molécula como **PubChem CID 2519**, com link para o confôrmero 3D do composto, que é como o PubChem pede que uma estrutura 3D reutilizada seja creditada.

A legenda cita a entrada da biblioteca, então o registro aparece no [slide de referências](/tutorials/citations#references-slide). Citar o mesmo composto de novo usa a entrada que já existe. Você pode alterar o texto, a cor e a posição da legenda como na de uma imagem ([Citações de imagens](/tutorials/citations#image-and-molecule-citations)).

## Impressão e exportação

- **PDF**: desenha a molécula como ela começa, parada.
- **HTML offline**: inclui a própria estrutura, mas carrega o 3Dmol.js da internet, assim como os modelos 3D carregam seu visualizador.
- **PowerPoint (.pptx)**: omite as moléculas, como outros conteúdos incorporados.

Cliques em uma molécula a giram, então ela não pode ter uma ação de clique própria. O clique ou a passagem do mouse em outro elemento ainda pode mostrá-la ou ocultá-la.

## Equações químicas

Para escrever uma reação em uma caixa de texto ou em um bloco LaTeX, use `\ce{…}`. Veja [Equações químicas](/tutorials/using-latex#chemical-equations).
