---
source: 8fc187bab00e
---

# Traduzindo apresentações

Uma apresentação pode ser lida em vários idiomas. Você escreve os slides uma vez, no **idioma do conteúdo**, e depois adiciona traduções. Cada tradução tem seu próprio texto e, quando as palavras precisam de mais espaço, seus próprios tamanhos de caixa. Os slides em si (layout, imagens, gráficos e animações) continuam compartilhados, então uma mudança neles aparece em todos os idiomas.

Quem assiste escolhe o idioma em um menu ao lado de **Tela cheia**. As exportações, o Live Present e a visão do apresentador também usam um idioma.

## Antes de começar: o idioma do conteúdo

As traduções partem do idioma em que os slides estão escritos.

1. Clique em **Configurações** na barra de ferramentas do editor.
2. Em **Idioma do conteúdo**, escolha o idioma dos slides.

Novas apresentações recebem o idioma em que o Parallax está sendo exibido quando você as cria. Essa configuração também informa a leitores de tela, mecanismos de busca, à hifenização e às fontes em que idioma os slides estão.

## Adicionando um idioma

1. Em **Configurações**, encontre **Traduções** e escolha um idioma em **Adicionar um idioma**.
2. O idioma aparece na lista com a contagem dos seus textos: atuais, rascunhos, desatualizados e ausentes.

No plano Free do site hospedado, uma apresentação pode ser traduzida para um idioma. Os planos Pro e Team traduzem para quantos idiomas você quiser. Uma apresentação que já tem mais idiomas os mantém, mas não é possível adicionar outros no Free. O Parallax auto-hospedado e o aplicativo para desktop não têm limite.

Cada idioma da lista tem três ações:

| Ação | O que faz |
| --- | --- |
| **Revisar** | Abre a tabela de revisão desse idioma (veja abaixo) |
| **Tornar este o idioma de origem** | Faz desse idioma o texto próprio dos slides. O texto de origem antigo é mantido como tradução, então nada se perde. Textos sem tradução ficam como estão e aparecem como ausentes no idioma antigo |
| **Remover** | Exclui o idioma com todas as suas traduções e tamanhos de caixa |

## O que significa o status de um texto

Cada texto de uma tradução tem um de quatro status:

| Status | Significado |
| --- | --- |
| **Ausente** | Ainda não traduzido. Quem assiste vê o texto de origem no lugar |
| **Rascunho** | Traduzido por uma máquina (seu navegador, DeepL, Google ou uma IA) e ainda não revisado |
| **Desatualizado** | Traduzido, mas o texto de origem mudou desde então, então a tradução pode não corresponder mais |
| **Atual** | Traduzido e revisado |

Quando um idioma tem apenas rascunhos e nenhum texto revisado, o menu de idiomas de quem assiste o marca como **Tradução automática**.

## A tabela de revisão

A tabela de revisão lista todos os textos de um idioma na ordem dos slides, com o slide, o tipo de elemento em que estão, o texto de origem, a tradução e o status. Ela abre ao lado do editor, para o slide continuar à vista.

Para abri-la, faça uma destas opções:

- Em **Configurações** → **Traduções**, clique em **Revisar** ao lado de um idioma.
- No seletor **Idioma de edição** da barra de ferramentas, escolha **Revisar traduções** ou clique na contagem **a verificar** ao lado dele.

Na tabela:

- **Filtre** por **Status** (ausente, rascunho, desatualizado, atual) ou por **Slide**.
- **Clique em uma linha** para mostrar o slide dela nesse idioma.
- **Digite na caixa de tradução** para escrever ou corrigir uma tradução. Ela é salva quando você sai da caixa (ou pressiona Ctrl+Enter, ⌘+Enter no Mac) e conta como revisada (**Atual**). Uma tradução que quebraria o texto é recusada, com o motivo abaixo da caixa. Por exemplo, um gráfico cujo código-fonte não é mais interpretado é recusado.
- **Confirmar** marca um rascunho como revisado. **Confirmar todos os rascunhos** marca todos de uma vez.
- **Como usar** abre esta página.

## Traduzindo automaticamente

Os botões no topo da tabela de revisão traduzem de uma vez todos os textos **ausentes** e **desatualizados**. Rascunhos e textos atuais não são alterados. Tudo o que uma máquina escreve é salvo como **rascunho** para você revisar. Uma tradução desatualizada é substituída pelo novo rascunho.

O que cada tradutor envia e mantém:

- **Caixas de texto** são traduzidas parte por parte. Matemática, citações e código dentro delas são mantidos exatamente como estão.
- **Notas do apresentador, o título da apresentação, seções do rodapé, rótulos de formas e perguntas e respostas de enquetes** são traduzidos como texto simples.
- **Gráficos, diagramas e notação musical** são escritos em pequenas linguagens próprias, cuja sintaxe um tradutor quebraria. Eles são ignorados. Traduza-os à mão na tabela ou com um chat ou agente de IA.

Enquanto uma tradução está em andamento, a tabela mostra o progresso e um botão **Parar**. O que foi traduzido antes de você parar é mantido.

### Com seu navegador

**Traduzir com seu navegador** usa o tradutor integrado ao Chrome. Seus textos são traduzidos no seu próprio computador e não são enviados a lugar nenhum. Na primeira vez que você usa um par de idiomas, o Chrome baixa o modelo desse idioma, e a tabela mostra o andamento do download.

O botão só aparece quando o navegador tem um tradutor para os dois idiomas. Outros navegadores mostram um aviso no lugar.

### Com DeepL ou Google, usando sua própria chave

Você pode traduzir com o **DeepL** ou o **Google Tradutor** usando sua própria conta nesse serviço. Você paga diretamente ao serviço, e ambos têm cotas gratuitas.

1. Na tabela de revisão, clique em **Serviços de tradução**.
2. Cole sua chave ao lado de **DeepL** ou **Google** e clique em **Salvar**. O Parallax verifica a chave com o serviço antes e informa o motivo se o serviço a recusar.
3. Aparece um botão **Traduzir com DeepL** ou **Traduzir com Google**. Suas chaves funcionam em todas as suas apresentações.

Como obter uma chave:

- **DeepL:** cadastre-se na [DeepL API](https://www.deepl.com/pro-api) (o plano Free traduz 500.000 caracteres por mês sem custo) e depois copie a chave em [chaves de API da sua conta](https://www.deepl.com/your-account/keys). Chaves gratuitas terminam em `:fx`.
- **Google:** no [Google Cloud console](https://console.cloud.google.com), crie um projeto e vincule uma conta de faturamento. Os primeiros 500.000 caracteres por mês são gratuitos. Depois ative a **Cloud Translation API** e, em **APIs e serviços** → **Credenciais**, crie uma **chave de API**. Restrinja a chave à Cloud Translation API. Não a restrinja por site: quem faz as chamadas é o servidor do Parallax, não seu navegador.

Suas chaves são armazenadas criptografadas e nunca são mostradas de novo nem enviadas ao seu navegador. Para remover uma, abra **Serviços de tradução** e clique em **Remover**. Os textos que você traduz são enviados ao serviço escolhido, sob os termos desse serviço. Nada é enviado a ele a menos que você adicione uma chave e clique no botão dele.

Se uma tradução parar no meio, a tabela informa o motivo. Motivos comuns são cota esgotada, chave recusada ou serviço ocupado. Os textos traduzidos até ali são mantidos.

### Com um chat de IA

Qualquer chat de IA pode traduzir, e o processo de ida e volta mantém cada texto no seu lugar:

1. Clique em **Copiar para um chat de IA**. Isso copia as instruções e todos os textos ausentes ou desatualizados, cada um com um id.
2. Cole no chat. A IA responde com uma linha por texto.
3. Clique em **Colar traduções**, cole a resposta da IA e clique em **Adicionar como rascunhos**.

Textos que a IA errou, como um id alterado ou um gráfico que não é mais interpretado, são listados como recusados, com o motivo de cada um. Os demais são salvos como rascunhos.

### Com um agente de IA (Claude e outros apps MCP)

Se você conectou um app de IA ao Parallax (veja [Agentes de IA: Claude e MCP](./ai-agents.md)), pode pedir que ele traduza uma apresentação. Por exemplo: "Traduza minha palestra *Stellar spots* para o espanhol." Ele lê os textos com `get_translatable`, grava-os como rascunhos com `set_translations` e pode verificar no resultado se algum texto transborda da caixa com `check_deck`. Você pode ver os rascunhos chegando na tabela de revisão e depois revisá-los normalmente.

## Editando em outro idioma

O seletor **Idioma de edição** na barra de ferramentas mostra os slides em uma das traduções. Enquanto você edita em uma tradução:

- Um aviso indica qual idioma você está editando. Use **Mudar para** nele para voltar ao idioma de origem.
- Você só pode alterar **palavras** e **tamanhos e posições das caixas**. Cada idioma guarda os seus, então uma frase mais longa em alemão pode ter uma caixa mais larga sem mudar nada em inglês. Qualquer outra coisa, como adicionar um slide ou trocar uma imagem, é recusada, com um lembrete para voltar ao idioma de origem.
- Um texto selecionado mostra seu status. Ali você pode **Confirmar** um rascunho ou **Mostrar o** texto de origem ao lado.

## Quando os slides mudam

Edite o texto de origem e as traduções dele ficam **desatualizadas**. Elas não são excluídas: quem assiste continua vendo a tradução antiga até você atualizá-la. Para pôr tudo em dia, abra a tabela de revisão e filtre por **Desatualizado** para corrigir à mão, ou rode um tradutor de novo, que refaz só os textos ausentes e desatualizados.

## Apresentando e compartilhando em vários idiomas

**O menu de idiomas de quem assiste.** Um link compartilhado, uma apresentação de exemplo e a janela **Apresentar** do editor mostram um botão de idioma ao lado de **Tela cheia** sempre que a apresentação tem traduções. Escolher um idioma mantém quem assiste no mesmo slide. Um link compartilhado lembra a escolha da pessoa na próxima vez que ela o abrir.

**Em que idioma um link abre.** Por padrão, um link compartilhado abre no idioma de quem assiste, se a apresentação o tiver, e no idioma de origem caso contrário. Para que ele abra em um idioma para todos, abra **Compartilhar** e escolha o idioma em **Abre em**. Quem assiste ainda pode trocar pelo menu. Para criar você mesmo um link para um idioma, adicione `?lang=` e o código do idioma ao link, como `?lang=es`.

**Live Present.** Os celulares do público mostram as enquetes e suas perguntas no idioma do celular, quando a apresentação o tem. Todos votam na mesma enquete, então os resultados se somam.

**A visão do apresentador.** Quando você apresenta em uma tradução, a visão do apresentador mostra **Apresentando em** esse idioma e exibe as notas do apresentador nele. Use **Mostrar as notas em** no idioma de origem para ler suas notas originais.

## Exportações

No menu **Exportar**, **Idioma** escolhe o idioma das exportações em PDF, PowerPoint, HTML e GitHub. **HTML offline, todos os idiomas** cria um único arquivo que funciona sem internet e tem o mesmo menu de idiomas de um link compartilhado.

## Dicas

- Traduções para idiomas escritos da direita para a esquerda, como árabe e hebraico, são diagramadas da direita para a esquerda. Fontes para chinês, japonês, coreano e árabe são carregadas quando um slide precisa delas.
- Traduções automáticas são um ponto de partida. Leia cada rascunho no seu slide, pois uma tradução mais longa pode não caber na caixa. Alargue a caixa nesse idioma ou encurte o texto.
- As traduções ficam dentro da apresentação, então são salvas com ela e mantidas no seu histórico de versões.
