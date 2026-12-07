---
source: fdb8ac772423
---

# Usar plugins

Plugins adicionam elementos criados por outras pessoas: gráficos, simulações, diagramas. Cada um vem de um repositório público no GitHub, e um administrador revisa cada versão antes de ela aparecer na lista. Explore-os na [galeria de plugins](https://parallax-presentations.com/plugins), onde cada um roda ao vivo na própria página, ou pelo editor.

## Instalar um plugin

No editor, abra **Inserir** na barra de ferramentas e, em **Plugins**, escolha **Explorar plugins…** (ou **Ferramentas › Plugins › Explorar plugins…**). Em **Explorar**, pesquise ou role a lista e escolha **Instalar**. Na página de um plugin na galeria, **Instalar no Parallax** faz o mesmo e, se necessário, pede antes que você entre na sua conta.

Os elementos de um plugin instalado ficam em **Plugins**, no menu **Inserir** da barra de ferramentas, em todas as apresentações. A instalação vale para a sua conta e não muda o menu de mais ninguém.

## Usar o elemento de um plugin

Insira-o em **Inserir › Plugins** e depois mova e redimensione como qualquer outro elemento. Para usá-lo na tela, selecione-o primeiro: o elemento de um plugin só responde a cliques e ao passar o mouse enquanto está selecionado. A maioria dos plugins guarda as configurações dentro do próprio elemento, por exemplo em um botão de configurações em um canto.

Com o elemento selecionado, o painel de propriedades mostra qual é o plugin, a versão e um link para a página dele na galeria.

O elemento de um plugin tem a mesma aparência e funciona da mesma forma quando você apresenta, compartilha um link ou exporta. Ele pode ler os conjuntos de dados da apresentação; veja [Conjuntos de dados ao vivo](./live-datasets.md#datasets-in-html-p5-and-plugin-elements).

## Versões e atualizações

Um elemento mantém a versão do plugin com que foi inserido, então uma nova versão nunca altera uma apresentação que você já fez.

Quando uma versão mais nova é publicada, o editor avisa acima da tela, e o painel de propriedades também a oferece. **Atualizar para** passa todos os elementos desse plugin na apresentação para a nova versão. As configurações deles são mantidas, e **Desfazer** reverte a mudança. **Agora não** oculta a oferta até você abrir a apresentação de novo.

Se uma versão for retirada, os elementos dela mostram "Este plugin não está disponível", e o editor oferece uma versão que pode ser usada no lugar.

## Desinstalar

Em **Explorar plugins…**, escolha **Instalado** no plugin. Ele sai de **Inserir › Plugins**. Os elementos dele que já estão em apresentações continuam aparecendo, para você e para todos que abrirem essas apresentações: uma apresentação mostra os plugins dela, tenha ou não a pessoa que a vê instalado esses plugins.

## O que um plugin pode acessar

Um plugin roda em um ambiente isolado. Ele não vê a sua conta, o resto da apresentação nem a página ao redor. Ele vê as configurações do próprio elemento e, quando pede, os conjuntos de dados da apresentação.

Ele só pode acessar os sites listados em **Acessa** na página dele na galeria. A maioria dos plugins não acessa nenhum e funciona offline e em apresentações exportadas.

## Publicar o seu

Veja [Escrever plugins](./writing-plugins.md).
