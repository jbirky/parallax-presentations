---
source: 59fa89d5418e
---

# Como criar plugins

Um plugin é uma página web que desenha um tipo de elemento de slide. O Parallax exibe a página em um frame isolado (sandbox), entrega a ela as configurações do elemento e salva as configurações que ela altera. Você mantém o plugin em um repositório público no GitHub; o Parallax importa uma versão a partir de uma tag, e um administrador a revisa antes que ela apareça na [galeria](https://parallax-presentations.com/plugins).

Comece pelo [modelo de plugin](https://github.com/jbirky/parallax-plugin-template): escolha **Use this template**, e no primeiro push o novo repositório dá ao plugin o próprio nome. Ele traz um exemplo funcionando, um build sem dependências, testes e `npm run check`, que aplica as regras desta página. O [Exoplanet plot](https://github.com/jbirky/parallax-exoplanets) é um plugin maior feito da mesma forma.

## O repositório

Na tag que você publica, o repositório contém:

```
parallax-plugin.json   o manifesto
README.md              exibido na página do plugin na galeria
dist/
  sandbox.html         a página do elemento
  icon.svg             opcional: um .svg ou .png
```

Faça commit dos arquivos gerados em `dist/`. O Parallax importa o que está no repositório na tag, confere cada arquivo com o commit e nunca gera nem executa nada lá. Uma versão pode ter no máximo 40 arquivos em `dist/`, 2 MB no total e 1 MB cada, e nenhum link simbólico.

## O manifesto

```json
{
  "id": "io.github.you.orbits",
  "name": "Orbits",
  "version": "1.0.0",
  "description": "Kepler orbits you can drag, with the areas swept out in equal times.",
  "license": "MIT",
  "author": { "name": "Your Name", "url": "https://github.com/you" },
  "homepage": "https://github.com/you/parallax-orbits",
  "sandbox": "./sandbox.html",
  "icon": "./icon.svg",
  "categories": ["physics", "astronomy"],
  "keywords": ["Kepler", "orbits"],
  "permissions": [],
  "contributes": {
    "elementTypes": [
      {
        "type": "kepler-orbits",
        "label": "Kepler orbits",
        "defaultSize": { "width": 640, "height": 420 },
        "defaultData": { "eccentricity": 0.5 }
      }
    ]
  }
}
```

| Campo | Regra |
| --- | --- |
| `id` | DNS reverso em minúsculas, como `io.github.you.orbits`. As apresentações encontram um plugin pelo id, então ele não pode mudar depois que seu repositório o usou, e nenhum outro repositório pode usá-lo. Ids que começam com `com.parallax.` são reservados ao Parallax. |
| `version` | Semver, igual à tag: a tag `v1.2.0` ou `1.2.0` exige `"version": "1.2.0"` |
| `name`, `description` | Obrigatórios, com no máximo 60 e 300 caracteres |
| `license` | Obrigatório: um id SPDX, como `MIT` |
| `sandbox` | Obrigatório: a página, um arquivo `.html` em `dist/` |
| `icon` | Opcional: um `.svg` ou `.png` em `dist/`, exibido na galeria |
| `homepage`, `author` | Opcionais; os links devem ser `https` |
| `categories` | Opcional, no máximo 3 entre: math, physics, chemistry, biology, astronomy, data, computer science, teaching, other |
| `keywords` | Opcional, no máximo 10, cada uma com no máximo 30 caracteres; a pesquisa da galeria as lê |
| `permissions` | Os hosts que a página pode acessar, cada um como `network:<host>`, como `network:cdn.jsdelivr.net` ou `network:*.example.org`. No máximo 20. |
| `contributes.elementTypes` | De 1 a 10 tipos de elemento. `type` usa letras minúsculas, dígitos e hifens, no máximo 40, e não pode ser um que outro plugin já usa. `label` é obrigatório, com no máximo 60 caracteres. `defaultSize` vai de 20 a 4.000 pixels em cada direção. `defaultData`, com no máximo 64 KB, define as configurações iniciais de um novo elemento. |

Plugins da comunidade não podem ter `main`, um script que rodaria dentro do próprio editor, nem as contribuições que precisam dele (`toolbarItems`, `propertyPanels`, `exportHooks`, `dataProcessors`). Uma importação que os contenha é recusada, com a indicação da regra violada.

## A página

`sandbox.html` é uma única página autossuficiente. O Parallax a escreve diretamente no frame, então links para outros arquivos em `dist/` não levam a lugar nenhum. Coloque scripts, estilos e dados na página, ou carregue bibliotecas de um host listado em `permissions`.

O frame tem o tamanho do elemento, então dimensione a página por `window.innerWidth` e `window.innerHeight` e redesenhe no `resize`. Deixe o fundo da página transparente para o slide aparecer por trás, ou ofereça uma configuração para isso.

No editor, o elemento só recebe cliques e passagens do mouse enquanto está selecionado. Quando a apresentação é exibida, ele sempre recebe.

## Comunicação com o Parallax

O Parallax coloca `window.parallax` na página antes que os scripts da própria página rodem.

| Chamada | O que faz |
| --- | --- |
| `parallax.data` | As configurações do elemento: uma cópia, a partir de `defaultData` |
| `parallax.onDataChanged(fn)` | Chama `fn` com as configurações quando elas mudam: quando o editor as envia pela primeira vez, depois de **Desfazer** ou quando alguém editando com você as altera |
| `parallax.updateData(patch)` | Mescla `patch` às configurações. No editor, a alteração é salva e pode ser desfeita. Em uma apresentação exibida, ela vale durante a palestra. |
| `parallax.width`, `parallax.height`, `parallax.onResize(fn)` | O tamanho do elemento |
| `parallax.datasets` | Os conjuntos de dados da apresentação: `list()`, `schema(name)`, `query(name, { columns, limit, offset })` e `load(name)`, conforme descrito em [Conjuntos de dados ao vivo](./live-datasets.md#datasets-in-html-p5-and-plugin-elements) |
| `parallax.fetch(url, options)` | `fetch`, para os hosts listados em `permissions` |
| `parallax.reportError(message)` | Escreve a mensagem no console do editor |

No editor, `parallax.data` fica vazio até que o editor envie as configurações, um instante depois de a página carregar. Desenhe a partir dele e de novo sempre que mudar:

```js
function draw(settings) {
  // …
}
draw(parallax.data)
parallax.onDataChanged(draw)
```

Uma apresentação exibida leva apenas os conjuntos de dados que seus elementos mencionam. O nome de um conjunto de dados nas configurações de um elemento conta, então guarde nos dados do elemento o nome que a pessoa escolheu, já que `parallax.datasets.query` precisa dele.

## O que a página pode acessar

A página roda em uma sandbox com origem própria. Ela não consegue ler cookies nem o restante do Parallax, e `localStorage` gera um erro, então guarde tudo o que precisa persistir nas configurações do elemento.

Ela só pode carregar e buscar conteúdo dos hosts listados em `permissions`, via `https`. Scripts e estilos inline e endereços `data:` e `blob:` funcionam; todo o resto é bloqueado, inclusive imagens e fontes de outros sites. Um plugin que não lista nenhum host funciona offline e em apresentações exportadas.

## Como testar

Abra `dist/sandbox.html` sozinho em um navegador. `window.parallax` não estará lá, então use seus valores padrão quando ele faltar, como faz o Exoplanet plot. Teste o que puder como funções simples; os testes do Exoplanet plot também conferem `dist/` com o código-fonte e o manifesto com estas regras.

## Publicação

1. Marque o commit com uma tag da versão, como `v1.0.0`, e faça push da tag.
2. No editor, abra **Plugins › Explorar plugins… › Publicar**. Cole o endereço do repositório, escolha **Buscar**, selecione a tag e escolha **Importar**. Se o plugin violar alguma regra, a importação é recusada e cada regra violada é listada.
3. Um administrador revisa a versão. Ele vê o commit, os hosts que ela pode acessar, os arquivos, as mudanças desde a última versão aprovada e o plugin rodando com as configurações padrão. **Suas importações**, em **Publicar**, mostra o status e qualquer observação deixada.

Depois que uma versão é aprovada, o plugin aparece na galeria e em **Explorar**.

## Novas versões

Altere a versão em `parallax-plugin.json`, gere o build, faça commit, crie a tag e faça push dela. Toda noite o Parallax procura novas tags de versão nos repositórios dos plugins listados e as importa para revisão; para que uma seja revisada antes, importe-a você mesmo em **Publicar**.

As apresentações mantêm a versão com que seus elementos foram inseridos. Quando uma versão mais nova é aprovada, o editor a oferece a quem abre uma apresentação que usa o plugin, então mantenha as configurações de uma versão legíveis pela seguinte: adicione novas configurações com valores padrão em vez de renomear as antigas.
