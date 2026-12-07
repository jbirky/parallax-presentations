---
source: 1c7a4f39fbe1
---

# Citações e bibliografia

O Parallax tem um gerenciador de citações integrado. Com ele, você importa referências de arquivos BibTeX ou da sua biblioteca do Zotero, insere marcadores de citação no texto, preenche automaticamente as citações de imagens e moléculas e gera um slide de referências no final da apresentação.

## Abrir o gerenciador de bibliografia

Escolha **Ferramentas › Citações e bibliografia…** para abrir a bibliografia. Você também pode abri-la pelo botão **Configurações** no canto superior direito (as configurações da apresentação), em **Gerenciar bibliografia**.

A janela tem três abas:

- **Biblioteca**: pesquise, veja, reordene e cite as referências importadas
- **Importar BibTeX**: cole ou envie um arquivo `.bib`
- **Zotero**: conecte-se à sua biblioteca do Zotero e importe itens

## Importar referências

### De um arquivo BibTeX

1. Abra a janela de bibliografia e vá para a aba **Importar BibTeX**.
2. Clique em **Enviar arquivo .bib** para selecionar um arquivo ou cole as entradas BibTeX direto na área de texto.
3. Clique em **Importar entradas**. Artigos que já estão na sua biblioteca são ignorados, e a aba Biblioteca lista o que foi ignorado (veja [Duplicatas](#duplicates)).

Os tipos de entrada BibTeX padrão são compatíveis: `@article`, `@inproceedings`, `@book`, `@incollection`, `@phdthesis`, `@techreport`, `@misc` e outros.

### Do Zotero

1. Abra a janela de bibliografia e vá para a aba **Zotero**.
2. Digite seu **ID de usuário numérico** e sua **Chave de API**. Os dois estão em [zotero.org/settings/keys](https://www.zotero.org/settings/keys). O ID de usuário é o número que aparece no topo dessa página (não o seu nome de usuário).
3. Clique em **Conectar ao Zotero**. Suas coleções e itens serão carregados.
4. Navegue ou pesquise na biblioteca por título, autor ou ano. Use a lista de coleções para filtrar por pasta.
5. Clique em **Importar** ao lado de cada item ou em **Importar todos os visíveis** para adicionar tudo o que está na página atual.

::: tip
Itens do Zotero que já estão na sua bibliografia exibem o selo "Adicionado", para você não importar duplicatas sem querer. Um item exibe "Na biblioteca" quando o mesmo artigo entrou de outra forma, por exemplo de um arquivo .bib com outra chave. Passe o mouse sobre ele para ver a qual entrada ele corresponde.
:::

### Duplicatas

Um artigo importado duas vezes, por exemplo uma vez de um arquivo .bib e outra do Zotero, apareceria duas vezes no slide de referências, porque as duas cópias têm chaves de citação diferentes. Por isso o Parallax compara artigos, não apenas chaves: duas entradas são o mesmo artigo quando têm o mesmo DOI ou, se uma delas não tiver DOI, o mesmo título e ano. Maiúsculas, chaves, pontuação e acentos nos títulos não importam. Duas entradas com DOIs diferentes sempre ficam separadas, então um preprint e sua versão publicada podem aparecer os dois.

A importação ignora qualquer entrada que já esteja na biblioteca segundo esse critério. Cópias que já estão em uma biblioteca são marcadas na aba Biblioteca com **duplicata de** e a chave da primeira cópia. Remova a cópia que seus slides não citam, a que mostra um traço em vez de um número. Se as duas forem citadas, remova a marcada e cite a outra no lugar dela.

## Estilos de citação

Escolha entre dois estilos na aba **Configurações** da janela de bibliografia:

| Estilo | Exemplo | Descrição |
|---|---|---|
| Numerado | [1], [2], [3] | Números do índice de citações (veja [Configurações](#settings)) |
| Autor-Ano | (Smith, 2020) | Sobrenome do primeiro autor e ano |

## Inserir citações no texto

1. Clique em um **elemento de texto** do slide para ativar o cursor.
2. Abra a bibliografia (**Ferramentas › Citações e bibliografia…**).
3. Na aba **Biblioteca**, clique no botão **Citar** ao lado da referência que você quer inserir.
4. Um marcador de citação formatado (por exemplo, `[1]` ou `(Smith et al., 2020)`) é inserido na posição do cursor. Ele é uma peça única, como uma equação: move e é excluído por inteiro, e guarda qual entrada ele cita.

::: warning
Você precisa estar editando um elemento de texto antes de abrir a janela. Se não houver cursor de texto ativo, o botão Citar não tem onde inserir o marcador.
:::

## Citações de imagens e moléculas

Ao selecionar uma imagem ou uma molécula, o painel direito mostra uma seção **Citação** com os campos Texto e Link. Esses campos funcionam com a sua bibliografia:

1. Selecione uma imagem ou uma molécula na tela.
2. No painel direito, localize a seção **Citação**.
3. Comece a digitar o nome de um autor, um título, um ano ou uma chave BibTeX no campo **Texto**.
4. Aparece uma lista com as entradas correspondentes da bibliografia. Clique em uma para selecioná-la.
5. O campo de texto é preenchido com o autor e o ano (por exemplo, "Smith et al. (2020)"), e o campo de link é preenchido com a URL do DOI do artigo.
6. Se nenhuma entrada da bibliografia corresponder, você pode digitar qualquer texto livremente.

Uma legenda criada a partir de uma entrada continua citando essa entrada mesmo depois que você edita o texto. Abaixo dos campos, **Cita …** mostra qual é a entrada. Clique em **×** ali para deixar de citá-la. Apagar o campo Texto também desfaz o vínculo.

Uma molécula do PubChem pode buscar a própria citação: veja [Citar o PubChem](/tutorials/molecules#citing-pubchem).

O modo de exibição da citação pode ser **Barra de legenda** (abaixo da imagem) ou **Referência lateral** (texto vertical na borda direita do slide).

## Slide de referências

Quando seus slides citam pelo menos uma entrada, um slide de **Referências** é gerado automaticamente no final da apresentação. Você não precisa criá-lo nem mantê-lo manualmente.

O slide de referências inclui:

- Entradas numeradas com autor, ano, título, periódico/evento, volume e páginas
- Links de DOI clicáveis, quando disponíveis, ou então um link para a URL da entrada, identificado pelo site (para um registro do PubChem, `pubchem.ncbi.nlm.nih.gov`)
- Layout automático em duas colunas quando há mais de 8 referências

Só as entradas que você de fato cita entram no índice. Uma entrada que está na biblioteca sem ser citada não recebe número e fica fora do slide. A aba Biblioteca mostra um traço em vez de um número para ela, e o cabeçalho informa quantas das suas entradas são citadas.

Ele aparece como último slide em todo lugar onde a apresentação aparece: no modo de apresentação, em links de compartilhamento e no visualizador ao vivo, em uma exportação HTML e em uma exportação PDF. No editor, ele fica por último no painel de slides, marcado como **REF**. Selecione-o para ver uma pré-visualização, marcada como **Gerado automaticamente**. Ele não pode ser editado: para mudar o que ele mostra, edite a bibliografia, não o slide. A única exportação que o deixa de fora é a do PowerPoint, que não tem como levar uma lista de referências formatada e com links.

## Configurações

A aba **Configurações** da janela de bibliografia reúne as duas opções que definem como as citações são numeradas.

**Estilo de citação**: números no estilo `[1]` ou `(Autor, Ano)`.

**Ordem do índice**: como os números são atribuídos:

| Ordem | Numeração |
|-------|-----------|
| Ordem da apresentação | Conforme as citações aparecem pela primeira vez: slide a slide e, dentro de um slide, de cima para baixo e da esquerda para a direita |
| Ordem alfabética | Pelo sobrenome do primeiro autor, depois pelo ano e depois pelo título |

Abaixo das duas configurações, a aba mostra o próprio índice, com cada entrada citada e o número que ela tem no momento. Assim você vê na hora o efeito de uma mudança.

A ordem das entradas na aba **Biblioteca** não afeta mais a numeração. Ela serve apenas para organizar a sua biblioteca.

### Como os marcadores se mantêm sincronizados

Um marcador de citação inserido com **Citar** guarda *qual* entrada ele cita, não apenas o número que mostrava na hora. Se você mudar o estilo ou a ordem, todos os marcadores acompanham, na tela e em todas as exportações.

Marcadores criados antes desse recurso, e qualquer `[1]` digitado à mão, guardam só um número. A aba Configurações os detecta e oferece **Vincular e renumerar marcadores**, que liga cada um à entrada para a qual o número apontava na biblioteca e o inclui no índice.

## Gerenciar a bibliografia

Na aba **Biblioteca** da janela de bibliografia:

- **Pesquise** na caixa acima da lista: ela busca no título, nos autores, no ano, no periódico e na chave de citação, e cada palavra digitada precisa aparecer em algum lugar da entrada, em qualquer ordem (`brown 2016` encontra Brown et al. 2016). Acentos não importam, então `schrodinger` encontra Schrödinger. Pressione Esc para limpar a pesquisa. As setas ficam desativadas durante a pesquisa, porque as entradas vizinhas podem estar ocultas.
- **Reordene** as entradas com os botões de seta para cima e para baixo. Isso ordena a própria biblioteca. A numeração segue a ordem do índice definida em **Configurações**.
- **Remova** uma entrada clicando no botão X. Se seus slides a citam, ela sai do índice e do slide de referências, e os marcadores dela continuam com o último rótulo que mostraram. Cite outra entrada no lugar deles. O número ao lado de cada entrada indica se ela é citada: um traço significa que não é.
- **Cite** uma entrada clicando no botão Citar (quando um elemento de texto estiver sendo editado).

As alterações são salvas automaticamente com a apresentação.
