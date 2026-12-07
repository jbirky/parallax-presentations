---
source: 59fa89d5418e
---

# Écrire des plugins

Un plugin est une page web qui dessine un type d’élément de diapositive. Parallax affiche la page dans un cadre isolé, lui transmet les paramètres de l’élément et enregistre ceux qu’elle modifie. Vous gardez le plugin dans un dépôt GitHub public ; Parallax importe une version à partir d’un tag, et un administrateur la vérifie avant qu’elle apparaisse dans la [galerie](https://parallax-presentations.com/plugins).

Partez du [modèle de plugin](https://github.com/jbirky/parallax-plugin-template) : choisissez **Use this template**, et lors du premier push, votre nouveau dépôt donne son propre nom au plugin. Il contient un exemple fonctionnel, une compilation sans dépendances, des tests, et `npm run check`, qui applique les règles de cette page. [Exoplanet plot](https://github.com/jbirky/parallax-exoplanets) est un plugin plus complet conçu de la même façon.

## Le dépôt

Au tag que vous publiez, le dépôt contient :

```
parallax-plugin.json   le manifeste
README.md              affiché sur la page du plugin dans la galerie
dist/
  sandbox.html         la page de l’élément
  icon.svg             facultatif : un .svg ou un .png
```

Committez les fichiers compilés dans `dist/`. Parallax importe le contenu du dépôt au tag, vérifie chaque fichier par rapport au commit, et n’y compile ni n’y exécute jamais rien. Une version peut avoir au plus 40 fichiers dans `dist/`, 2 Mo au total et 1 Mo chacun, et aucun lien symbolique.

## Le manifeste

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

| Champ | Règle |
| --- | --- |
| `id` | En minuscules, au format DNS inversé, par exemple `io.github.you.orbits`. Les présentations retrouvent un plugin par son id : il ne peut donc plus changer une fois que votre dépôt l’a utilisé, et aucun autre dépôt ne peut le prendre. Les ids commençant par `com.parallax.` sont réservés à Parallax. |
| `version` | Semver, identique au tag : le tag `v1.2.0` ou `1.2.0` exige `"version": "1.2.0"` |
| `name`, `description` | Obligatoires, 60 et 300 caractères au plus |
| `license` | Obligatoire : un id SPDX, par exemple `MIT` |
| `sandbox` | Obligatoire : la page, un fichier `.html` dans `dist/` |
| `icon` | Facultatif : un `.svg` ou un `.png` dans `dist/`, affiché dans la galerie |
| `homepage`, `author` | Facultatifs ; les liens doivent être en `https` |
| `categories` | Facultatif, 3 au plus parmi : math, physics, chemistry, biology, astronomy, data, computer science, teaching, other |
| `keywords` | Facultatif, 10 au plus, de 30 caractères au plus chacun ; la recherche de la galerie les utilise |
| `permissions` | Les hôtes que la page peut joindre, chacun sous la forme `network:<host>`, par exemple `network:cdn.jsdelivr.net` ou `network:*.example.org`. 20 au plus. |
| `contributes.elementTypes` | De 1 à 10 types d’éléments. `type` se compose de lettres minuscules, de chiffres et de traits d’union, 40 au plus, et ne peut pas être déjà utilisé par un autre plugin. `label` est obligatoire, 60 caractères au plus. `defaultSize` va de 20 à 4 000 pixels dans chaque sens. `defaultData`, 64 Ko au plus, correspond aux paramètres de départ d’un nouvel élément. |

Les plugins de la communauté ne peuvent pas avoir de `main`, un script qui s’exécuterait dans l’éditeur lui-même, ni les contributions qui en ont besoin (`toolbarItems`, `propertyPanels`, `exportHooks`, `dataProcessors`). Une importation qui en contient est refusée, avec la règle enfreinte.

## La page

`sandbox.html` est une page autonome unique. Parallax l’écrit directement dans le cadre : les liens vers d’autres fichiers de `dist/` ne mènent donc nulle part. Placez les scripts, les styles et les données dans la page, ou chargez des bibliothèques depuis un hôte listé dans vos `permissions`.

Le cadre a la taille de l’élément : dimensionnez donc la page selon `window.innerWidth` et `window.innerHeight`, et redessinez-la lors d’un `resize`. Laissez l’arrière-plan de la page transparent pour que la diapositive apparaisse au travers, ou proposez un paramètre pour le régler.

Dans l’éditeur, l’élément ne reçoit les clics et le survol que lorsqu’il est sélectionné. Pendant la présentation, il les reçoit toujours.

## Communiquer avec Parallax

Parallax ajoute `window.parallax` à la page avant l’exécution des scripts de la page.

| Appel | Rôle |
| --- | --- |
| `parallax.data` | Les paramètres de l’élément : une copie, qui part de `defaultData` |
| `parallax.onDataChanged(fn)` | Appelle `fn` avec les paramètres lorsqu’ils changent : quand l’éditeur les envoie pour la première fois, après **Annuler**, ou quand une personne qui modifie avec vous les change |
| `parallax.updateData(patch)` | Fusionne `patch` dans les paramètres. Dans l’éditeur, la modification est enregistrée et peut être annulée. Pendant une présentation, elle dure le temps de l’exposé. |
| `parallax.width`, `parallax.height`, `parallax.onResize(fn)` | La taille de l’élément |
| `parallax.datasets` | Les jeux de données de la présentation : `list()`, `schema(name)`, `query(name, { columns, limit, offset })` et `load(name)`, comme le décrit [Jeux de données en direct](./live-datasets.md#datasets-in-html-p5-and-plugin-elements) |
| `parallax.fetch(url, options)` | `fetch`, pour les hôtes listés dans vos `permissions` |
| `parallax.reportError(message)` | Écrit le message dans la console de l’éditeur |

Dans l’éditeur, `parallax.data` reste vide jusqu’à ce que l’éditeur envoie les paramètres, un instant après le chargement de la page. Dessinez à partir de ces paramètres, puis à nouveau chaque fois qu’ils changent :

```js
function draw(settings) {
  // …
}
draw(parallax.data)
parallax.onDataChanged(draw)
```

Une présentation n’embarque que les jeux de données que ses éléments nomment. Le nom d’un jeu de données dans les paramètres d’un élément compte : gardez donc le nom choisi par la personne dans les données de l’élément, car `parallax.datasets.query` en a besoin.

## Ce que la page peut joindre

La page s’exécute dans un bac à sable, avec sa propre origine. Elle ne peut lire ni les cookies ni le reste de Parallax, et `localStorage` lève une exception : conservez donc dans les paramètres de l’élément tout ce qui doit durer.

Elle ne peut charger et récupérer des ressources que depuis les hôtes listés dans ses `permissions`, en `https`. Les scripts et styles en ligne ainsi que les adresses `data:` et `blob:` fonctionnent ; tout le reste est bloqué, y compris les images et les polices d’autres sites. Un plugin qui ne liste aucun hôte fonctionne hors ligne et dans les présentations exportées.

## Faire des essais

Ouvrez `dist/sandbox.html` seul dans un navigateur. `window.parallax` n’y existe pas : partez donc de vos valeurs par défaut quand il est absent, comme le fait Exoplanet plot. Testez ce que vous pouvez sous forme de simples fonctions ; les tests d’Exoplanet plot vérifient aussi `dist/` par rapport à ses sources, et le manifeste par rapport à ces règles.

## Publier

1. Ajoutez au commit un tag portant la version, par exemple `v1.0.0`, et poussez le tag.
2. Dans l’éditeur, ouvrez **Plugins › Parcourir les plugins… › Publier**. Collez l’adresse du dépôt, choisissez **Rechercher**, sélectionnez le tag et choisissez **Importer**. Si le plugin enfreint une règle, l’importation est refusée et chaque règle enfreinte est listée.
3. Un administrateur vérifie la version. Il voit son commit, les hôtes qu’elle peut joindre, ses fichiers, les modifications depuis sa dernière version approuvée, et le plugin en fonctionnement avec ses paramètres par défaut. **Vos importations**, sous **Publier**, indique son statut et les éventuelles remarques laissées.

Une fois une version approuvée, le plugin apparaît dans la galerie et sous **Parcourir**.

## Nouvelles versions

Modifiez la version dans `parallax-plugin.json`, compilez, committez, ajoutez le tag et poussez-le. Chaque nuit, Parallax recherche de nouveaux tags de version dans les dépôts des plugins listés et les importe pour vérification ; pour qu’une version soit vérifiée plus tôt, importez-la vous-même sous **Publier**.

Les présentations conservent la version avec laquelle leurs éléments ont été insérés. Lorsqu’une version plus récente est approuvée, l’éditeur la propose à quiconque ouvre une présentation qui utilise le plugin : faites donc en sorte que les paramètres d’une version restent lisibles par la suivante, en ajoutant de nouveaux paramètres avec des valeurs par défaut plutôt qu’en renommant les anciens.
