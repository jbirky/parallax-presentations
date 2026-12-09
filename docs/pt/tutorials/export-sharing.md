---
source: fb9f8c0b9afb
---

# Exportação e compartilhamento

O Parallax oferece vários formatos de exportação para você compartilhar sua apresentação em qualquer situação: ao vivo na web, offline em uma conferência ou incorporada em um documento.

## Exportação HTML (independente)

A exportação HTML padrão gera um **arquivo `.html` independente**, que carrega o reveal.js e outros recursos de uma CDN.

- Abra sua apresentação no editor.
- Escolha **Arquivo › Exportar › HTML**.
- Salve o arquivo `.html` no seu computador.
- Abra o arquivo em qualquer navegador para apresentar.

::: tip
O HTML independente é o formato com o menor arquivo, porque os recursos são buscados de uma CDN durante a apresentação. Use-o quando houver conexão com a internet.
:::

## HTML offline

O HTML offline incorpora todo o CSS, JavaScript e fontes externos, para que o arquivo funcione **sem nenhuma conexão com a internet**.

- Escolha **Arquivo › Exportar › HTML offline**.
- A exportação baixa todos os recursos da CDN e os incorpora ao arquivo, o que pode levar alguns segundos.
- O arquivo resultante é independente e pode ser copiado para um pendrive ou enviado por e-mail.

::: tip
Use o HTML offline ao apresentar em uma conferência onde o Wi-Fi pode ser instável, ou ao distribuir slides para alunos.
:::

## Um slide como HTML

Escolha **Arquivo › Exportar › Este slide como HTML** para baixar apenas o slide atual, como uma página própria.

## Com anotações

Se você desenhou nos slides durante a apresentação, **Arquivo › Exportar › Com anotações…** exporta a apresentação com os traços de uma sessão (veja [Desenhar nos slides](./drawing-on-slides.md)).

## PDF

Exporte um **PDF pronto para impressão** usando a caixa de diálogo de impressão do navegador, com os estilos de impressão do reveal.js aplicados.

- Escolha **Arquivo › Exportar › PDF**.
- O editor abre, em uma nova aba, uma visualização otimizada para impressão com todos os fragmentos expandidos.
- Use **Ctrl+P** (ou Cmd+P) e escolha "Salvar como PDF" na caixa de diálogo de impressão.
- Defina as margens como "Nenhuma" para obter o melhor resultado.

::: warning
A exportação em PDF depende do mecanismo de impressão do navegador. Layouts complexos, fontes personalizadas ou diagramas TikZ podem ficar um pouco diferentes do que aparece na tela. Confira a pré-visualização de impressão antes de finalizar.
:::

## PPTX (PowerPoint)

Exporte um **arquivo `.pptx` compatível com o PowerPoint** para editar no Microsoft Office, no Google Slides ou no LibreOffice Impress.

- Escolha **Arquivo › Exportar › PowerPoint (.pptx)**.
- Textos, imagens e formas básicas são exportados como elementos editáveis do PowerPoint.
- As imagens mantêm o corte e o ajuste. Uma imagem vinculada de outro site pode não permitir a cópia; o editor lista as que ficaram de fora. Nesse caso, envie essas imagens para a apresentação.
- Elementos complexos, como blocos LaTeX, são convertidos em imagens no PPTX.

## Links de compartilhamento

Gere uma **URL de compartilhamento** que outras pessoas podem abrir para ver sua apresentação diretamente no navegador, sem precisar instalar nada.

- Clique em **Compartilhar** (ao lado de **Apresentar**) → **Link de compartilhamento…**.
- Clique em **Ativar compartilhamento** e depois clique no link para copiá-lo. Qualquer pessoa com o link pode ver a apresentação no modo de apresentação, somente leitura.
- **Desativar compartilhamento** faz o link parar de funcionar. Ao compartilhar de novo, um novo link é criado.
- Para que alguém possa editar, escolha **Compartilhar** → **Editores…** e envie um link de convite (veja [Editar com outras pessoas](./editing-with-others.md)).

::: tip
O compartilhamento está disponível apenas na versão em nuvem, em parallax-presentations.com. A versão auto-hospedada e o aplicativo para desktop mantêm tudo no seu computador; nesses casos, compartilhe um arquivo HTML exportado.
:::

## Sincronização e hospedagem no GitHub

Envie suas apresentações para um **repositório do GitHub** e hospede-as gratuitamente com o **GitHub Pages**, sem precisar configurar outra hospedagem.

### Configurar o GitHub

1. Abra qualquer apresentação, clique em **Sincronizar** no canto superior direito (ao lado de **Compartilhar**) e escolha **GitHub…**.
2. Digite o **dono do repositório** (seu nome de usuário ou organização) e o **nome do repositório**.
3. Crie um [Personal Access Token](https://github.com/settings/tokens) com o escopo `repo` e cole-o no campo do token.
4. Se quiser, defina uma **URL do Pages** caso use um domínio personalizado (ex.: `https://yoursite.com/presentations`). Se ficar em branco, o padrão é `https://<owner>.github.io/<repo>`.
5. Clique em **Salvar configurações**.

Essa configuração é salva uma única vez e reutilizada em todas as suas apresentações.

### Enviar uma apresentação

1. Escolha **Sincronizar › GitHub…**, digite uma mensagem de commit (opcional) e clique em **Enviar para o GitHub**.
2. O Parallax exporta um `presentation.html` independente e o `presentation.json` original para uma pasta com o nome do título da sua apresentação. Os traços desenhados durante a apresentação não são incluídos.
3. Todas as imagens e recursos usados na apresentação são enviados junto com o HTML para uma subpasta `assets/`.
4. Um `README.md` é gerado automaticamente na raiz do repositório, com links para todas as apresentações enviadas.

Cada envio cria um novo commit, então você tem o histórico completo de versões de cada apresentação no repositório.

### Hospedar no GitHub Pages

Depois do envio, você pode publicar suas apresentações como um site usando o GitHub Pages:

1. Acesse seu repositório no GitHub → **Settings → Pages**.
2. Em **Source**, selecione o branch (geralmente `main`) e a pasta (`/ (root)`).
3. Clique em **Save**. O GitHub publicará seu site em um ou dois minutos.
4. Suas apresentações estarão disponíveis em `https://<owner>.github.io/<repo>/<folder>/presentation.html`.

O `README.md` gerado automaticamente contém links diretos para cada apresentação. Você pode compartilhar esses links com qualquer pessoa: eles abrem na hora em qualquer navegador, sem login nem programas.

::: tip
Se você tiver várias apresentações em um repositório, cada uma fica em sua própria pasta. Envie quantas quiser: o índice do README é atualizado automaticamente a cada envio.
:::

### Histórico de versões do GitHub

O Parallax também pode buscar o histórico de commits do GitHub para você navegar pelas versões anteriores de uma apresentação e restaurá-las:

- Escolha **Histórico** (ao lado de Compartilhar) no editor.
- Navegue pelos commits anteriores, com data, hora e mensagens.
- Clique em qualquer versão para pré-visualizá-la e restaure-a, se necessário.

Assim, você tem controle de versões com git além do sistema de snapshots integrado.
