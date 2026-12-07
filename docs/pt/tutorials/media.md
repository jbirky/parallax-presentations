---
source: 2d797229a185
---

# Vídeo e áudio

## Vídeo

### A partir de uma URL

1. Abra **Inserir** na barra de ferramentas e, em **Mídia**, clique em **Vídeo de URL…** (ou **Enviar vídeo…** para um arquivo).
2. Cole a URL de um vídeo (MP4, WebM ou Ogg).
3. O elemento de vídeo aparece no slide com os controles de reprodução.

### Enviando um arquivo

1. Clique na seta de envio ao lado do botão Vídeo.
2. Selecione um arquivo de vídeo no seu computador.
3. O arquivo é enviado ao servidor e incorporado ao slide.

### Propriedades do vídeo

Selecione o elemento de vídeo para configurá-lo no painel à direita:

- **Controles**: mostra ou oculta os controles de reprodução
- **Reprodução automática**: inicia a reprodução quando o slide fica ativo
- **Repetir**: recomeça ao terminar
- **Sem som**: começa com o áudio desativado (necessário para a reprodução automática na maioria dos navegadores)
- **Ajuste do objeto**: `contain` ou `cover`
- **Pôster**: uma imagem de miniatura mostrada antes de a reprodução começar

::: tip
Para que a reprodução automática funcione na maioria dos navegadores, também é preciso ativar **Sem som**. Os navegadores bloqueiam a reprodução automática com som para evitar áudio indesejado.
:::

## Áudio

1. Abra **Inserir** na barra de ferramentas e, em **Mídia**, clique em **Enviar áudio…**.
2. Digite a URL de um arquivo de áudio ou envie um arquivo.
3. Um elemento de player de áudio aparece no slide.

Os elementos de áudio têm as mesmas opções de controles, reprodução automática, repetição e som desativado que os de vídeo.

## Modelos 3D

Mostre uma peça ou um conjunto que você e seu público podem girar.

1. Abra **Inserir** na barra de ferramentas e, em **Mídia**, escolha **Modelo 3D…**.
2. Escolha um arquivo **STL** ou **GLB**. A maioria dos programas de CAD exporta um desses formatos (SolidWorks, Fusion, Onshape, FreeCAD, Blender).
3. O modelo aparece no slide, enquadrado para caber.

Arraste para girá-lo, role para aplicar zoom e arraste com o botão direito para movê-lo. Isso funciona durante a apresentação e, no editor, quando o modelo está selecionado.

### Propriedades do modelo

Selecione o modelo para configurá-lo no painel à direita:

- **Vista**: o ângulo inicial (isométrica, frontal, superior ou direita)
- **Eixo vertical**: qual direção fica para cima. **Auto** usa Z para arquivos STL, a escolha habitual em CAD, e Y para arquivos GLB, como define o glTF. Troque-o se o modelo aparecer deitado de lado.
- **Cor (STL)**: a cor de um arquivo STL que não tem cor própria. Os arquivos GLB mantêm seus próprios materiais.
- **Fundo**: transparente por padrão, para que o slide apareça por trás
- **Girar sozinho**: gira devagar e pausa enquanto alguém o arrasta
- **Mostrar arestas**: contorna as arestas vivas, como fazem os programas de CAD
- **Substituir arquivo STL / GLB**: troca por uma nova exportação mantendo as configurações

::: tip
Exporte arquivos GLB sem compressão Draco ou meshopt; o visualizador ainda não consegue lê-los. Para arquivos STEP ou IGES, exporte antes um STL ou GLB no seu programa de CAD.
:::
