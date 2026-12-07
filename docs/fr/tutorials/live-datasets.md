---
source: 379ea84bf506
---

# Jeux de données en direct

Un jeu de données en direct provient d’une adresse web ou d’une requête TAP, et non d’un fichier que vous importez. Parallax le récupère à sa création, puis selon la fréquence que vous choisissez : une présentation qui l’utilise reste ainsi à jour. À chaque changement des données, Parallax conserve la nouvelle version ; les cinq dernières sont gardées, ainsi que toute version retenue par une présentation.

Les jeux de données arrivent sur les diapositives par les lignes de données d’un graphique (voir [Graphiques](./graphs.md#plotting-data)), par les éléments HTML, p5 et plugin, avec `parallax.datasets` (voir [plus bas](#datasets-in-html-p5-and-plugin-elements)), et par le code des plugins eux-mêmes, avec `ctx.datasets.query("name")`. Ouvrez-les depuis le bouton **Données** en haut de l’éditeur.

## En créer un

Dans la fenêtre Jeux de données, choisissez **Ajouter**, puis **Depuis une URL** ou **Depuis une requête TAP**.

| Source | Ce qu’il faut indiquer |
| --- | --- |
| **URL** | L’adresse d’un fichier CSV, TSV ou JSON. Une feuille Google Sheets fonctionne via son lien CSV publié. Pour un JSON dont les lignes sont imbriquées, indiquez où elles se trouvent : `data.items`. |
| **Requête TAP** | Un service TAP et une requête ADQL. NASA Exoplanet Archive, Gaia, IRSA, SIMBAD et VizieR sont préremplis ; tout autre service TAP fonctionne aussi. |

Choisissez **Tester** pour le récupérer une fois et voir ses colonnes et ses premières lignes. Si la source refuse, vous voyez pourquoi, dans ses propres termes, par exemple `ORA-00904: 'NOSUCHCOL': invalid identifier` pour un service TAP.

Donnez-lui ensuite un nom et choisissez la fréquence d’actualisation : toutes les heures, tous les jours, toutes les semaines, ou seulement quand vous appuyez sur **Actualiser**. Une **colonne clé**, comme le nom d’une planète, est facultative : avec elle, des données revenues dans un autre ordre ne comptent pas comme un changement.

Une source qui exige une clé accepte un en-tête, écrit `Name: value` (par exemple `X-API-Key: abc123`). Il est stocké chiffré et n’est plus jamais affiché.

### Un exemple : toutes les exoplanètes dont la masse est connue

Depuis une requête TAP, avec NASA Exoplanet Archive :

```sql
select pl_name, pl_orbper, pl_bmasse, pl_bmassprov, discoverymethod, disc_year
from pscomppars
where pl_orbper is not null and pl_bmasse is not null
```

Utilisez `pscomppars`, qui a une ligne par planète ; `ps` en a une par planète et par article. Prenez `pl_name` comme colonne clé.

### Un autre : les étoiles à moins de 50 parsecs

Depuis une requête TAP, avec Gaia :

```sql
select round(parallax, 3) as parallax, round(phot_g_mean_mag, 3) as phot_g_mean_mag, round(bp_rp, 3) as bp_rp
from gaiadr3.gaia_source
where parallax > 20 and parallax_over_error > 10 and ruwe < 1.4
  and phot_bp_mean_flux_over_error > 20 and phot_rp_mean_flux_over_error > 20
  and phot_bp_rp_excess_factor > 1.0 + 0.015 * bp_rp * bp_rp
  and phot_bp_rp_excess_factor < 1.3 + 0.06 * bp_rp * bp_rp
order by source_id
```

Une parallaxe supérieure à 20 millisecondes d’arc correspond à une distance inférieure à 50 parsecs ; les autres conditions gardent les étoiles dont la parallaxe et la couleur sont fiables. Environ 28 000 étoiles reviennent en quelques secondes. Sans colonne clé, `order by source_id` garde une réponse inchangée dans le même ordre : une actualisation qui ne trouve rien de nouveau ne compte donc pas comme un changement.

Pour un diagramme HR, ajoutez deux colonnes (voir [Étapes](#steps-shaping-the-data)) : `M_G = phot_g_mean_mag + 5 * log(parallax) - 10`, la magnitude absolue, puis `luminosity = 10^(0.4 * (4.67 - M_G))`, la luminosité de l’étoile dans la bande G de Gaia rapportée à celle du Soleil. Tracez `bp_rp` en abscisse et `luminosity` en ordonnée sur une échelle logarithmique : les étoiles les plus lumineuses sont en haut.

## Actualisation

Un jeu de données en direct s’actualise selon sa fréquence tant qu’une présentation l’utilise (il est lié à la présentation). Les autres attendent que vous appuyiez sur **Actualiser**, possible une fois par minute.

Quand une récupération échoue, le jeu de données garde la version qu’il avait, affiche l’erreur et réessaie au bout de 15 minutes, puis 30, et ainsi de suite, sans jamais dépasser sa fréquence. Après 10 échecs consécutifs, il s’arrête jusqu’à ce que vous appuyiez sur **Actualiser**.

## Versions et épinglage

L’onglet **Versions** liste les versions enregistrées et les récupérations récentes. **Épingler pour cette présentation** maintient la présentation sur une version, quoi qu’apportent les récupérations suivantes : pratique pour une intervention que vous avez répétée. **Désépingler** revient à la version la plus récente. L’épinglage se fait par présentation : les autres présentations gardent le leur.

## Étapes : mettre en forme les données

L’onglet **Étapes** met en forme n’importe quel jeu de données, en direct ou importé, avant qu’il n’arrive sur les diapositives. Les étapes s’exécutent dans l’ordre à chaque lecture : elles suivent donc chaque actualisation, et une version épinglée en bénéficie aussi. Le tableau en dessous montre ce que reçoivent les diapositives, au fil de vos modifications.

| Étape | Ce qu’elle fait |
| --- | --- |
| **Garder des lignes** | Garde les lignes pour lesquelles une expression est vraie : `pl_bmasse > 10 and disc_year >= 2000` |
| **Ajouter une colonne** | Une nouvelle colonne à partir d’une expression : `mass_mj = pl_bmasse / 317.83` |
| **Garder des colonnes** | Seulement les colonnes indiquées, dans cet ordre |
| **Renommer une colonne** | Donne un nouveau nom à une colonne |
| **Trier** | Ordonne les lignes selon une colonne ; les valeurs manquantes vont à la fin |
| **Grouper et compter** | Une ligne par groupe, avec `count`, `sum(…)`, `mean(…)`, `min(…)`, `max(…)` ou `median(…)` ; ajoutez `as name` pour nommer le résultat |
| **Classes d’histogramme** | Compte les valeurs dans des classes régulières ou logarithmiques, classes vides comprises |
| **Classes 2D** | Compte des paires de valeurs dans une grille de classes, pour une carte de densité d’un grand jeu de données |
| **Joindre un autre jeu de données** | Ajoute les colonnes d’un autre de vos jeux de données là où une colonne correspond |
| **Premières lignes** | Ne garde que les premières lignes |

Les expressions utilisent les fonctions et constantes de l’outil Graphique : `sqrt`, `exp`, `ln` (naturel), `log` (base 10), `log2`, `sin`, `abs`, `round`, `min`, `max`, `mod`, `pi`, `e` et d’autres, ainsi que `if(condition, a, b)`, `isnull(x)` et `coalesce(x, y)`. Le texte s’écrit entre guillemets : `discoverymethod == "Transit"`.

Contrairement à un graphique, un nom désigne un nom de colonne entier : écrivez donc `*` entre deux noms : `a * b`. Un nombre placé juste avant un nom le multiplie toujours, comme dans `2pi`. Mettez entre accents graves une colonne dont le nom contient des espaces ou des symboles : `` `mass (kg)` * 1000 ``. Une valeur manquante reste manquante : `pl_bmasse * 2` est vide là où `pl_bmasse` l’est.

Si une actualisation supprime une colonne utilisée par une étape, la lecture du jeu de données indique quelle étape et pourquoi, et la dernière version valide reste en place.

## Données dans les présentations diffusées

Une présentation diffusée embarque les données que lisent ses diapositives : liens de partage, sessions en direct, Présenter, fichiers HTML exportés et présentations publiées sur GitHub ou Zenodo. Elle fonctionne hors ligne et n’attend jamais une source.

| Où | Quelles données |
| --- | --- |
| Liens de partage et sessions en direct | La version épinglée par la présentation, ou la plus récente, au moment où quelqu’un ouvre la page |
| Fichiers HTML exportés, GitHub et Zenodo | Les données telles qu’elles étaient lors de l’export ou de la publication |
| PDF | Graphiques tracés avec les données dont dispose l’éditeur |

Un graphique n’embarque que les colonnes qu’il trace, jusqu’à 200 000 lignes d’un jeu de données. Toute personne qui ouvre un lien de partage télécharge les données qu’il contient : réduisez donc les grands jeux de données avec **Étapes** (gardez les colonnes et les lignes utiles à la diapositive, ou regroupez-les en classes) avant de partager.

## Jeux de données dans les éléments HTML, p5 et plugin

Les intégrations HTML, les sketches p5 et les plugins lisent les jeux de données d’une présentation avec `parallax.datasets`. Chaque appel renvoie une promesse :

```js
parallax.datasets.query("exoplanets", { columns: ["pl_orbper", "pl_bmasse"], limit: 1000 })
  .then(({ columns, totalRows }) => {
    // columns.pl_orbper and columns.pl_bmasse are arrays, one value per row
  })
```

| Appel | Ce qu’il renvoie |
| --- | --- |
| `list()` | Les jeux de données de la présentation : pour chacun, `name`, `columns`, `rowCount` et `asOf`, date de la dernière récupération ou du dernier import de ses données |
| `schema(name)` | Les colonnes d’un jeu de données |
| `query(name, { columns, limit, offset })` | `{ columns, totalRows }` : les colonnes demandées (toutes par défaut), à partir de la ligne `offset` |
| `load(name)` | Se résout dès que le jeu de données peut être lu |

Un jeu de données s’appelle par le nom sous lequel la présentation le lie. Écrivez ce nom entre guillemets dans le code de l’élément, comme ci-dessus, ou dans les paramètres d’un plugin : une présentation diffusée n’embarque que les jeux de données que ses éléments nomment ainsi, en entier, jusqu’à 200 000 lignes chacun et 2 millions de valeurs au total. Les appels répondent de la même façon dans l’éditeur et dans une présentation diffusée : ce qui fonctionne sur le canevas fonctionne pendant l’intervention. Un jeu de données non lié, ou non nommé entre guillemets, est refusé avec un message qui l’indique.

## Offres

| Offre | Jeux de données en direct | Actualisation la plus fréquente |
| --- | --- | --- |
| Free | 1 | Quotidienne |
| Pro | 25 | Toutes les heures |

Chaque version conservée compte dans votre espace de stockage. Une seule récupération peut atteindre 100 Mo.

## Auto-hébergement

Les jeux de données en direct sont activés dans Parallax auto-hébergé et dans l’application de bureau : ils sont alors récupérés depuis votre propre ordinateur, et seulement pendant que Parallax tourne ; il rattrape son retard au démarrage. Ces paramètres modifient ce que le serveur peut récupérer :

| Paramètre | Ce qu’il fait |
| --- | --- |
| `PARALLAX_LIVE_DATASETS=off` | Désactive les jeux de données en direct |
| `PARALLAX_FETCH_ALLOW_PRIVATE=1` | Autorise le serveur à récupérer depuis votre propre réseau (adresses privées, n’importe quel port) |
| `PARALLAX_FETCH_HOSTS=example.org,caltech.edu` | Ne récupère que depuis ces hôtes et leurs sous-domaines |

Sans `PARALLAX_FETCH_ALLOW_PRIVATE`, le serveur refuse les adresses de son propre réseau, y compris après une redirection, et n’accepte que http et https sur les ports 80 et 443.
