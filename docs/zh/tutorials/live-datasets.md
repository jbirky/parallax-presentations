---
source: 379ea84bf506
---

# 实时数据集

实时数据集来自网址或 TAP 查询，而不是你上传的文件。Parallax 会在创建时获取一次数据，之后按你选择的频率再次获取，因此使用它的演示文稿能随数据保持更新。每当数据发生变化，Parallax 都会保存新版本；最近的五个版本，以及任何演示文稿固定使用的版本，都会保留。

数据集可以通过以下方式进入幻灯片：图表的数据线（参见[图表](./graphs.md#plotting-data)）；HTML、p5 和插件元素中的 `parallax.datasets`（参见[下文](#datasets-in-html-p5-and-plugin-elements)）；以及插件自身代码中的 `ctx.datasets.query("name")`。点击编辑器顶部的 **数据** 按钮即可打开数据集。

## 创建实时数据集

在“数据集”窗口中，选择 **添加**，然后选择 **从 URL** 或 **从 TAP 查询**。

| 来源 | 需要提供的内容 |
| --- | --- |
| **URL** | CSV、TSV 或 JSON 文件的地址。Google 表格可以使用其发布的 CSV 链接。如果 JSON 的数据行嵌套在内部，请指明位置：`data.items`。 |
| **TAP 查询** | 一个 TAP 服务和一条 ADQL 查询。NASA Exoplanet Archive、Gaia、IRSA、SIMBAD 和 VizieR 已预先填好；其他任何 TAP 服务也都可以使用。 |

选择 **测试** 可获取一次数据，查看其列和前几行。如果来源拒绝请求，你会看到对方给出的原始错误信息，例如 TAP 服务返回的 `ORA-00904: 'NOSUCHCOL': invalid identifier`。

然后为数据集命名，并选择刷新频率：每小时、每天、每周，或仅在你点击 **刷新** 时刷新。**键列**（例如行星名称）是可选的：设置键列后，即使返回数据的行顺序不同，也不会被视为变化。

需要密钥的来源可以设置一个请求头，格式为 `Name: value`（例如 `X-API-Key: abc123`）。它会加密存储，之后不会再显示。

### 示例：所有已知质量的系外行星

选择从 TAP 查询，使用 NASA Exoplanet Archive：

```sql
select pl_name, pl_orbper, pl_bmasse, pl_bmassprov, discoverymethod, disc_year
from pscomppars
where pl_orbper is not null and pl_bmasse is not null
```

请使用 `pscomppars`，它每颗行星只有一行；`ps` 则是每颗行星在每篇论文中各占一行。将 `pl_name` 设为键列。

### 另一个示例：50 秒差距以内的恒星

选择从 TAP 查询，使用 Gaia：

```sql
select round(parallax, 3) as parallax, round(phot_g_mean_mag, 3) as phot_g_mean_mag, round(bp_rp, 3) as bp_rp
from gaiadr3.gaia_source
where parallax > 20 and parallax_over_error > 10 and ruwe < 1.4
  and phot_bp_mean_flux_over_error > 20 and phot_rp_mean_flux_over_error > 20
  and phot_bp_rp_excess_factor > 1.0 + 0.015 * bp_rp * bp_rp
  and phot_bp_rp_excess_factor < 1.3 + 0.06 * bp_rp * bp_rp
order by source_id
```

视差大于 20 毫角秒，即距离小于 50 秒差距；其他条件用于保留视差和颜色可靠的恒星。几秒钟内会返回约 28,000 颗恒星。由于没有键列，`order by source_id` 可确保未变化的结果保持相同顺序，这样刷新时若没有新内容，就不会被视为变化。

要绘制赫罗图，请添加两列（参见[步骤](#steps-shaping-the-data)）：`M_G = phot_g_mean_mag + 5 * log(parallax) - 10`，即绝对星等；然后是 `luminosity = 10^(0.4 * (4.67 - M_G))`，即恒星在 Gaia G 波段相对于太阳的亮度。横轴绘制 `bp_rp`，纵轴以对数刻度绘制 `luminosity`，越亮的恒星位置越高。

## 刷新

只要有演示文稿使用某个实时数据集（即该数据集已链接到演示文稿），它就会按计划刷新。其他数据集则会等到你点击 **刷新** 才更新，每分钟最多可刷新一次。

获取失败时，数据集会保留原有版本并显示错误，然后在 15 分钟后重试，之后是 30 分钟，依此类推，但间隔不会超过其刷新计划。连续失败 10 次后，它将停止刷新，直到你点击 **刷新**。

## 版本和固定

**版本** 选项卡列出已保存的版本和最近的获取记录。**为此演示文稿固定** 会让演示文稿始终使用某个版本，不受之后获取结果的影响，适合已经排练好的报告。**取消固定** 则会重新跟随最新版本。固定是针对单个演示文稿的：其他演示文稿保持各自的设置。

## 步骤：整理数据

**步骤** 选项卡可在数据进入幻灯片之前对任何数据集（无论是实时的还是上传的）进行整理。每次读取时，步骤都会按顺序运行，因此每次刷新后都会应用，固定的版本也同样适用。步骤下方的表格会在你编辑时显示幻灯片实际获得的数据。

| 步骤 | 作用 |
| --- | --- |
| **保留行** | 保留使表达式为真的行：`pl_bmasse > 10 and disc_year >= 2000` |
| **添加列** | 根据表达式生成新列：`mass_mj = pl_bmasse / 317.83` |
| **保留列** | 只保留你列出的列，并按该顺序排列 |
| **重命名列** | 为列指定新名称 |
| **排序** | 按某一列对行排序；缺失值排在最后 |
| **分组计数** | 每组一行，可使用 `count`、`sum(…)`、`mean(…)`、`min(…)`、`max(…)` 或 `median(…)`；添加 `as name` 可为结果命名 |
| **直方图分箱** | 按等距或对数间距的分箱统计数值，包括空分箱 |
| **二维分箱** | 在网格分箱中统计数值对，用于绘制大型数据集的密度图 |
| **联接其他数据集** | 在某列匹配的位置，从你的另一个数据集添加列 |
| **前几行** | 只保留前面的若干行 |

表达式使用图表工具的函数和常量：`sqrt`、`exp`、`ln`（自然对数）、`log`（以 10 为底）、`log2`、`sin`、`abs`、`round`、`min`、`max`、`mod`、`pi`、`e` 等，另外还有 `if(condition, a, b)`、`isnull(x)` 和 `coalesce(x, y)`。文本需要加引号：`discoverymethod == "Transit"`。

与图表中不同，这里的名称代表完整的列名，因此两个名称之间要写 `*`：`a * b`。名称前直接跟数字时仍表示相乘，例如 `2pi`。列名包含空格或符号时，请用反引号括起来：`` `mass (kg)` * 1000 ``。缺失值仍为缺失：`pl_bmasse` 为空的地方，`pl_bmasse * 2` 也为空。

如果刷新后某个步骤使用的列不见了，读取数据集时会说明是哪个步骤以及原因，并继续使用上一个正常的版本。

## 演示文稿中的数据

演示文稿在演示时会自带幻灯片读取的数据，包括分享链接、实时会话、演示模式、导出的 HTML 文件，以及发布到 GitHub 或 Zenodo 的演示文稿。它可以离线使用，也从不需要等待数据来源。

| 场景 | 使用的数据 |
| --- | --- |
| 分享链接和实时会话 | 有人打开页面时，演示文稿固定的版本，或最新版本 |
| 导出的 HTML 文件、GitHub 和 Zenodo | 导出或发布时的数据 |
| PDF | 使用编辑器中现有数据绘制的图表 |

图表只携带它绘制的列，每个数据集最多 200,000 行。每个打开分享链接的人都会下载其中的数据，因此分享前请用 **步骤** 精简大型数据集（只保留幻灯片需要的列和行，或进行分箱）。

## HTML、p5 和插件元素中的数据集

HTML 嵌入、p5 草图和插件通过 `parallax.datasets` 读取演示文稿的数据集。每次调用都返回一个 promise：

```js
parallax.datasets.query("exoplanets", { columns: ["pl_orbper", "pl_bmasse"], limit: 1000 })
  .then(({ columns, totalRows }) => {
    // columns.pl_orbper and columns.pl_bmasse are arrays, one value per row
  })
```

| 调用 | 返回内容 |
| --- | --- |
| `list()` | 演示文稿的数据集：每个数据集的 `name`、`columns`、`rowCount`，以及 `asOf`（数据最近一次获取或上传的时间） |
| `schema(name)` | 数据集的列 |
| `query(name, { columns, limit, offset })` | `{ columns, totalRows }`：从第 `offset` 行开始的所请求的列（默认为全部列） |
| `load(name)` | 数据集可读取时完成 |

数据集通过演示文稿链接它时使用的名称来调用。请在元素代码中用引号写出该名称（如上例所示），或写在插件的设置中：演示文稿在演示时只会携带元素以这种方式指名的数据集，并完整携带，每个最多 200,000 行，总计最多 200 万个值。调用在编辑器中和演示时的结果相同，因此在画布上能正常运行的内容，在报告时也能正常运行。如果数据集未链接，或未用引号指名，调用会被拒绝并显示相应提示。

## 套餐

| 套餐 | 实时数据集 | 最快刷新频率 |
| --- | --- | --- |
| Free | 1 | 每天 |
| Pro | 25 | 每小时 |

每个保留的版本都会占用你的存储空间。单次获取最多 100 MB。

## 自托管

在自托管的 Parallax 和桌面应用中，实时数据集默认开启，数据从你自己的计算机获取，且仅在 Parallax 运行时获取；启动时会补上错过的刷新。以下设置可控制服务器允许获取的内容：

| 设置 | 作用 |
| --- | --- |
| `PARALLAX_LIVE_DATASETS=off` | 关闭实时数据集 |
| `PARALLAX_FETCH_ALLOW_PRIVATE=1` | 允许服务器从你自己的网络获取数据（私有地址、任意端口） |
| `PARALLAX_FETCH_HOSTS=example.org,caltech.edu` | 只从这些主机及其子域名获取数据 |

未设置 `PARALLAX_FETCH_ALLOW_PRIVATE` 时，服务器会拒绝其自身网络内的地址（包括重定向后的地址），并且只接受端口 80 和 443 上的 http 和 https。
