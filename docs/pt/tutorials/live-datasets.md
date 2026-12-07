---
source: 379ea84bf506
---

# Conjuntos de dados ao vivo

Um conjunto de dados ao vivo vem de um endereço web ou de uma consulta TAP, e não de um arquivo enviado por você. O Parallax busca os dados quando você cria o conjunto e de novo na frequência que você escolher, então uma apresentação que o usa acompanha os dados. Cada vez que os dados mudam, o Parallax guarda a nova versão; as cinco últimas ficam guardadas, assim como qualquer versão que uma apresentação esteja usando.

Os conjuntos de dados chegam aos slides pelas linhas de dados de um gráfico (veja [Gráficos](./graphs.md#plotting-data)), pelos elementos HTML, p5 e de plugins, com `parallax.datasets` (veja [abaixo](#datasets-in-html-p5-and-plugin-elements)), e pelo próprio código dos plugins, com `ctx.datasets.query("name")`. Abra-os pelo botão **Dados** no topo do editor.

## Como criar um

Na janela Conjuntos de dados, escolha **Adicionar** e depois **De uma URL** ou **De uma consulta TAP**.

| Origem | O que informar |
| --- | --- |
| **URL** | O endereço de um arquivo CSV, TSV ou JSON. Uma planilha do Google funciona pelo link CSV publicado. Para um JSON com as linhas aninhadas, diga onde elas estão: `data.items`. |
| **Consulta TAP** | Um serviço TAP e uma consulta ADQL. O NASA Exoplanet Archive, Gaia, IRSA, SIMBAD e VizieR já vêm preenchidos; qualquer outro serviço TAP também funciona. |

Escolha **Testar** para buscar os dados uma vez e ver as colunas e as primeiras linhas. Quando a origem recusa, você vê o motivo nas palavras dela, como o `ORA-00904: 'NOSUCHCOL': invalid identifier` de um serviço TAP.

Depois, dê um nome ao conjunto e escolha com que frequência ele é atualizado: a cada hora, diariamente, semanalmente ou só quando você clicar em **Atualizar**. Uma **coluna-chave**, como o nome de um planeta, é opcional: com ela, dados que voltam em outra ordem não contam como mudança.

Uma origem que exige uma chave aceita um cabeçalho, escrito `Name: value` (por exemplo, `X-API-Key: abc123`). Ele é armazenado criptografado e nunca mais é exibido.

### Um exemplo: todos os exoplanetas com massa

De uma consulta TAP, com o NASA Exoplanet Archive:

```sql
select pl_name, pl_orbper, pl_bmasse, pl_bmassprov, discoverymethod, disc_year
from pscomppars
where pl_orbper is not null and pl_bmasse is not null
```

Use `pscomppars`, que tem uma linha por planeta; `ps` tem uma por planeta por artigo. Defina `pl_name` como coluna-chave.

### Outro: as estrelas a até 50 parsecs

De uma consulta TAP, com o Gaia:

```sql
select round(parallax, 3) as parallax, round(phot_g_mean_mag, 3) as phot_g_mean_mag, round(bp_rp, 3) as bp_rp
from gaiadr3.gaia_source
where parallax > 20 and parallax_over_error > 10 and ruwe < 1.4
  and phot_bp_mean_flux_over_error > 20 and phot_rp_mean_flux_over_error > 20
  and phot_bp_rp_excess_factor > 1.0 + 0.015 * bp_rp * bp_rp
  and phot_bp_rp_excess_factor < 1.3 + 0.06 * bp_rp * bp_rp
order by source_id
```

Uma paralaxe acima de 20 milissegundos de arco corresponde a uma distância abaixo de 50 parsecs; as outras condições mantêm as estrelas cuja paralaxe e cor são confiáveis. Cerca de 28.000 voltam em poucos segundos. Sem coluna-chave, `order by source_id` mantém uma resposta inalterada na mesma ordem, então uma atualização que não encontra nada novo não conta como mudança.

Para um diagrama HR, adicione duas colunas (veja [Etapas](#steps-shaping-the-data)): `M_G = phot_g_mean_mag + 5 * log(parallax) - 10`, a magnitude absoluta, e depois `luminosity = 10^(0.4 * (4.67 - M_G))`, o brilho da estrela na banda G do Gaia em relação ao do Sol. Coloque `bp_rp` no eixo horizontal e `luminosity` no vertical, em escala logarítmica, para que as estrelas mais brilhantes fiquem mais acima.

## Atualização

Um conjunto de dados ao vivo é atualizado na frequência definida enquanto alguma apresentação o usa (ou seja, está vinculado a ela). Os demais esperam até você clicar em **Atualizar**, o que pode ser feito uma vez por minuto.

Quando uma busca falha, o conjunto mantém a versão que tinha, mostra o erro e tenta de novo em 15 minutos, depois em 30, e assim por diante, nunca depois do previsto na frequência. Após 10 falhas seguidas, ele para até você clicar em **Atualizar**.

## Versões e fixação

A aba **Versões** lista as versões salvas e as buscas recentes. **Fixar nesta apresentação** prende a apresentação a uma versão, não importa o que as buscas seguintes tragam, o que é útil para uma palestra que você já ensaiou. **Desafixar** volta a seguir a mais recente. A fixação vale por apresentação: as outras mantêm a sua.

## Etapas: como moldar os dados

A aba **Etapas** molda qualquer conjunto de dados, ao vivo ou enviado, antes que ele chegue aos slides. As etapas são executadas em ordem a cada leitura, então acompanham cada atualização, e uma versão fixada também passa por elas. A tabela abaixo delas mostra o que os slides recebem enquanto você edita.

| Etapa | O que faz |
| --- | --- |
| **Manter linhas** | Mantém as linhas para as quais uma expressão é verdadeira: `pl_bmasse > 10 and disc_year >= 2000` |
| **Adicionar uma coluna** | Uma nova coluna a partir de uma expressão: `mass_mj = pl_bmasse / 317.83` |
| **Manter colunas** | Só as colunas que você listar, nessa ordem |
| **Renomear uma coluna** | Dá um novo nome a uma coluna |
| **Ordenar** | Ordena as linhas por uma coluna; valores ausentes ficam por último |
| **Agrupar e contar** | Uma linha por grupo, com `count`, `sum(…)`, `mean(…)`, `min(…)`, `max(…)` ou `median(…)`; adicione `as name` para nomear o resultado |
| **Intervalos de histograma** | Conta valores em intervalos uniformes ou logarítmicos, incluindo os vazios |
| **Intervalos 2D** | Conta pares de valores em uma grade de intervalos, para um gráfico de densidade de um conjunto grande |
| **Juntar outro conjunto de dados** | Adiciona colunas de outro conjunto seu onde uma coluna coincide |
| **Primeiras linhas** | Mantém só as primeiras linhas |

As expressões usam as funções e constantes da ferramenta Gráfico: `sqrt`, `exp`, `ln` (natural), `log` (base 10), `log2`, `sin`, `abs`, `round`, `min`, `max`, `mod`, `pi`, `e` e outras, além de `if(condition, a, b)`, `isnull(x)` e `coalesce(x, y)`. Texto vai entre aspas: `discoverymethod == "Transit"`.

Ao contrário de um gráfico, aqui um nome é o nome inteiro de uma coluna, então escreva `*` entre dois nomes: `a * b`. Um número logo antes de um nome continua multiplicando, como em `2pi`. Coloque uma coluna cujo nome tenha espaços ou símbolos entre crases: `` `mass (kg)` * 1000 ``. Um valor ausente continua ausente: `pl_bmasse * 2` fica vazio onde `pl_bmasse` está vazio.

Se uma atualização remover uma coluna usada por uma etapa, a leitura do conjunto informa qual etapa e por quê, e a última versão válida continua em uso.

## Dados em apresentações exibidas

Uma apresentação exibida leva consigo os dados que seus slides leem: links de compartilhamento, sessões ao vivo, Apresentar, arquivos HTML exportados e apresentações publicadas no GitHub ou no Zenodo. Ela funciona offline e nunca fica esperando uma origem.

| Onde | Quais dados |
| --- | --- |
| Links de compartilhamento e sessões ao vivo | A versão fixada na apresentação, ou a mais recente, quando alguém abre a página |
| Arquivos HTML exportados, GitHub e Zenodo | Os dados como estavam quando você exportou ou publicou |
| PDF | Gráficos desenhados com os dados que o editor tem |

Um gráfico leva só as colunas que plota, até 200.000 linhas de um conjunto de dados. Todos que abrem um link de compartilhamento baixam os dados contidos nele, então reduza conjuntos grandes com **Etapas** (mantenha as colunas e linhas de que o slide precisa, ou agrupe-as em intervalos) antes de compartilhar.

## Conjuntos de dados em elementos HTML, p5 e de plugins

Incorporações HTML, esboços p5 e plugins leem os conjuntos de dados de uma apresentação com `parallax.datasets`. Toda chamada retorna uma promise:

```js
parallax.datasets.query("exoplanets", { columns: ["pl_orbper", "pl_bmasse"], limit: 1000 })
  .then(({ columns, totalRows }) => {
    // columns.pl_orbper and columns.pl_bmasse are arrays, one value per row
  })
```

| Chamada | O que retorna |
| --- | --- |
| `list()` | Os conjuntos de dados da apresentação: `name`, `columns`, `rowCount` e `asOf` de cada um, quando seus dados foram buscados ou enviados pela última vez |
| `schema(name)` | As colunas de um conjunto de dados |
| `query(name, { columns, limit, offset })` | `{ columns, totalRows }`: as colunas pedidas (todas, por padrão), a partir da linha `offset` |
| `load(name)` | É resolvida quando o conjunto de dados pode ser lido |

Um conjunto de dados é chamado pelo nome com que está vinculado à apresentação. Escreva esse nome entre aspas no código do elemento, como acima, ou nas configurações de um plugin: uma apresentação exibida leva só os conjuntos que seus elementos nomeiam dessa forma, inteiros, com até 200.000 linhas cada e 2 milhões de valores no total. As chamadas respondem da mesma forma no editor e em uma apresentação exibida, então o que funciona na tela de edição funciona em uma palestra. Um conjunto de dados que não está vinculado, ou não é nomeado entre aspas, é recusado com uma mensagem que explica isso.

## Planos

| Plano | Conjuntos de dados ao vivo | Atualização mais frequente |
| --- | --- | --- |
| Free | 1 | Diária |
| Pro | 25 | A cada hora |

Cada versão guardada conta no seu armazenamento. Uma única busca pode ter até 100 MB.

## Hospedagem própria

Os conjuntos de dados ao vivo estão ativados no Parallax auto-hospedado e no aplicativo para desktop, onde são buscados a partir do seu próprio computador e só enquanto o Parallax está aberto; ele recupera o atraso ao iniciar. Estas configurações mudam o que o servidor pode buscar:

| Configuração | O que faz |
| --- | --- |
| `PARALLAX_LIVE_DATASETS=off` | Desativa os conjuntos de dados ao vivo |
| `PARALLAX_FETCH_ALLOW_PRIVATE=1` | Permite que o servidor busque dados na sua própria rede (endereços privados, qualquer porta) |
| `PARALLAX_FETCH_HOSTS=example.org,caltech.edu` | Busca dados só destes hosts e de seus subdomínios |

Sem `PARALLAX_FETCH_ALLOW_PRIVATE`, o servidor recusa endereços dentro da sua própria rede, inclusive após um redirecionamento, e aceita só http e https nas portas 80 e 443.
