---
source: 692eeb26904e
---

# Collaborateurs IA

Donnez à une application de chat IA, comme Claude ou ChatGPT, un lien vers l’une de vos présentations : l’IA y travaille avec vous pendant que vous lui parlez. « Que manque-t-il à cet exposé ? », « transforme mon plan en diapositives », « resserre la diapositive 4 ». Elle apparaît dans la présentation comme un autre éditeur, et ses modifications s’affichent au fur et à mesure. Les liens de collaborateur IA font partie de la version cloud de Parallax.

## Créer un lien

1. Ouvrez la présentation et cliquez sur **Partager**, à côté de **Présenter** en haut à droite.
2. Choisissez **Lien de collaborateur IA…**.
3. Donnez un nom au lien, par exemple « Claude », et choisissez sa durée de validité : 7, 30 ou 90 jours, ou illimitée.
4. Cliquez sur **Créer le lien**, puis sur **Copier**.

Le lien n’est affiché qu’une seule fois. Si vous le perdez, créez-en un nouveau et révoquez l’ancien.

## Ajouter le lien à votre application IA

| Application | Où mettre le lien |
|-----|---------------------|
| Claude (claude.ai et Claude Desktop) | **Customize › Connectors › Add › Add custom connector**. Collez le lien et choisissez **No sign-in**. |
| Claude Code | `claude mcp add --transport http parallax <link>` |
| ChatGPT (sur le web) | **Plugins › + › Add custom MCP server**. Collez le lien comme **Server URL**, choisissez **No authentication** et créez-le en tant que plugin. |
| Autres applications | Toute application qui accepte un serveur MCP distant par son URL, sans authentification. |

Quelques points à savoir :

- L’offre gratuite de Claude permet un seul connecteur personnalisé, donc une seule présentation à la fois.
- Avec les offres Claude Team et Enterprise, seul un Owner peut ajouter des connecteurs, et ils sont ajoutés pour toute l’organisation. Ajoutez plutôt les liens à un compte personnel.
- L’offre gratuite de ChatGPT permet aussi d’ajouter un lien comme plugin. Tapez **@** et choisissez le plugin dans chaque message où vous voulez l’utiliser. Dans les espaces de travail Business et Enterprise, seuls les administrateurs peuvent ajouter des plugins.
- Collé directement dans un message du chat, le lien ouvre une page présentant la présentation sous forme de texte : l’IA peut la lire, mais pas s’y connecter.

## Ce que l’IA peut faire

Une fois le lien ajouté, l’IA dispose d’outils pour lire la présentation et pour la modifier :

| Outil | Ce qu’il fait |
|------|--------------|
| `get_deck` | Lit le plan : pour chaque diapositive, son numéro, son titre, sa disposition, ses minutes, son contenu, ainsi qu’un résumé de ses notes de plan et de ses notes de l’orateur |
| `get_slide` | Lit une diapositive en entier : chaque élément avec sa position et sa taille, son texte, l’action déclenchée par un clic, et des avertissements pour tout ce qui dépasse des bords de la diapositive ou se chevauche |
| `get_theme` | Lit le thème : ses couleurs, ses polices et ses styles de texte, la feuille de style de la présentation avec les règles écartées, et ce qu’une feuille de style peut cibler |
| `render_slide` | Voit une diapositive sous forme d’image, telle qu’elle apparaît en présentation avec toutes ses étapes affichées, pour vérifier le résultat de ses modifications |
| `render_deck` | Voit toutes les diapositives à la fois, en petit et numérotées, pour passer en revue toute une présentation d’un seul coup d’œil |
| `check_deck` | Liste les problèmes de chaque diapositive sans les afficher : texte qui dépasse des bords ou se chevauche, diapositives sans titre ou trop chargées en mots, texte trop petit, images sans texte alternatif, citations, notes de l’orateur et minutes manquantes |
| `show_deck` | Vous montre la présentation dans le chat, en direct, dans les applications qui le permettent (voir ci-dessous) ; ailleurs, vous donne un lien pour l’ouvrir dans l’éditeur |
| `list_datasets` | Lit les jeux de données liés à la présentation (**Outils › Jeux de données…**) : leurs colonnes, leurs tailles et leurs premières lignes |
| `add_slide`, `update_slide` | Ajoute une diapositive avec une disposition, ou en modifie une : sa disposition, son titre, son sous-titre et son texte, ses notes de l’orateur, ses minutes et son arrière-plan |
| `move_slide`, `delete_slide` | Déplace ou supprime une diapositive |
| `add_element`, `update_element`, `delete_element` | Ajoute une zone de texte, une forme, un graphique, une équation, un tableau, un bloc de code, une image LaTeX ou TikZ, une frise chronologique, un sondage du public, une intégration HTML ou un schéma ; déplace, redimensionne ou supprime n’importe quel élément ; modifie le contenu de l’un d’eux |
| `add_image`, `request_upload` | Ajoute une image, avec texte alternatif : depuis une adresse web publique, sous forme d’un petit fichier qu’elle crée elle-même, ou depuis un fichier envoyé à une adresse d’import à usage unique (Claude Code l’envoie avec `curl`). Les images sont conservées avec les fichiers importés de la présentation, dans l’espace de stockage de son propriétaire. Un fichier de données envoyé de la même façon devient un jeu de données |
| `add_dataset` | Ajoute des données (CSV, TSV ou JSON) à vos jeux de données, liées à la présentation pour que ses graphiques puissent les tracer. Elle ne remplace jamais l’un de vos jeux de données : un nom déjà utilisé reçoit `_2` |
| `get_element_guide` | Lit comment décrire un graphique ou un schéma : ses champs, ses modèles et un exemple |
| `update_outline` | Modifie les notes de plan, les minutes et la section d’une diapositive, jamais son contenu |
| `update_deck` | Modifie le titre, le thème, la police, les styles de texte (la taille des titres, des intertitres et du corps de texte, ainsi que la police et la graisse des intertitres), les couleurs propres à la présentation et sa feuille de style (comme les onglets Personnaliser et CSS du panneau Thèmes), la transition et la durée de l’exposé |
| `import_beamer` | Transforme une source LaTeX Beamer en diapositives, comme **Fichier › Importer › LaTeX Beamer…**, avec les références qu’elle cite |
| `apply_edits` | Effectue plusieurs de ces modifications à la fois, toutes ou aucune |

L’IA remplit les diapositives via leurs dispositions : son texte se place aux emplacements de la disposition et se réduit pour tenir. Elle écrit en Markdown, avec `$…$` pour les maths et `[@key]` pour les citations. Les annotations que vous avez dessinées pendant une présentation et vos répétitions ne sont jamais lues ni modifiées.

Outre le texte, l’IA peut ajouter et modifier des graphiques (2D et 3D, curseurs, champs de vecteurs et données issues de vos jeux de données), des équations aux parties annotées, des tableaux, du code, des images LaTeX et TikZ, des frises chronologiques, des visionneuses d’images (zoom profond et comparaison), des intégrations HTML avec votre propre JavaScript (un tracé JSXGraph ou D3, par exemple), des schémas de circuits, de Feynman, de logique, de forces, de Venn, de chronogrammes, d’optique, de géométrie et de réseaux de neurones, des diagrammes de Gantt, de la notation musicale, le tableau périodique et les harmoniques sphériques. Ses graphiques et schémas sont vérifiés comme le font leurs éditeurs, si bien qu’une erreur est détectée avant d’atteindre la diapositive, et elle peut regarder une diapositive pour voir le résultat. Les schémas partent souvent des mêmes modèles que ceux proposés par leurs éditeurs.

Une intégration HTML écrite par l’IA s’exécute isolée du reste de la présentation, comme celle que vous collez vous-même. L’IA peut ajouter des images, mais pas de vidéos, de molécules ni de plugins : elle les décrit, et c’est vous qui les ajoutez. Elle peut toutefois les déplacer et les redimensionner. Modifier une zone de texte remplace tout son texte : les couleurs et tailles définies à la main à l’intérieur sont perdues.

## La regarder travailler

Pendant que l’IA travaille, elle apparaît parmi les avatars en haut de l’éditeur, sous le nom du lien avec une icône de robot, sur la diapositive où elle travaille. Cliquez dessus pour aller à cette diapositive. Les éléments qu’elle vient de modifier sont entourés avec son nom. Elle quitte les avatars deux minutes après avoir terminé.

Ses modifications parviennent immédiatement à toutes les copies ouvertes de la présentation, comme celles des autres éditeurs.

Vous pouvez aussi suivre son travail dans le chat. Dans les applications qui affichent les MCP Apps, dont claude.ai et ChatGPT, l’outil `show_deck` de l’IA ouvre la présentation dans une visionneuse sous son message. Quelques secondes après chaque modification, la visionneuse se recharge sur la diapositive modifiée par l’IA. Décochez **Suivre les modifications** pour rester sur la diapositive affichée. L’IA sait quelle diapositive vous regardez : « raccourcis ce titre » désigne donc cette diapositive. **Ouvrir dans l’éditeur** ouvre la présentation dans Parallax, et **Plein écran** remplit la fenêtre du chat, lorsque l’application le permet. La visionneuse affiche la présentation telle qu’elle est présentée, depuis un lien qui cesse de fonctionner au bout d’une demi-heure ; elle en obtient un nouveau d’elle-même. Elle cesse de suivre les modifications si le lien est révoqué.

Certaines applications ne permettent pas à la visionneuse d’afficher des pages de parallax-presentations.com dans le chat ; c’est le cas de Claude pour la plupart des connecteurs que vous ajoutez vous-même. La visionneuse dessine alors la présentation elle-même, à partir des mêmes fichiers. Les éléments qui affichent une autre page dans un cadre, comme les plugins et les sites web intégrés, y restent vides ; **Ouvrir dans l’éditeur** les affiche.

- **Annuler une session.** Avant la première modification de l’IA après une demi-heure sans aucune, une version nommée « Avant les modifications de Claude » (avec le nom du lien) est enregistrée. Pour annuler la session, restaurez cette version dans **Historique**. Chaque présentation conserve les cinq plus récentes de ces versions.
- **Ce que vous êtes en train de saisir vous appartient.** L’IA ne peut pas modifier une zone de texte dans laquelle vous tapez, ni un élément dont vous avez l’éditeur ouvert. Elle sait qui l’utilise, et peut donc attendre ou travailler sur autre chose.

## Gérer les liens

Choisissez à nouveau **Partager › Lien de collaborateur IA…** pour voir tous les liens vers la présentation, leur date d’expiration et leur dernière utilisation.

| Pour | Faites ceci |
|----|---------|
| Prolonger un lien de 30 jours | Cliquez sur son bouton de renouvellement. Le lien reste le même. |
| Désactiver un lien | Cliquez sur son bouton de révocation. L’application IA perd immédiatement l’accès. |

Une présentation peut avoir jusqu’à 10 liens. Seul le propriétaire peut les créer, les renouveler ou les révoquer ; les éditeurs ne les voient pas.

## Garder les liens privés

Toute personne qui possède un lien peut lire et modifier la présentation grâce à lui : traitez-le comme un mot de passe. Ne le collez nulle part en public, et révoquez-le quand vous avez terminé. Les liens qui expirent sont le choix le plus sûr.

Si une application IA indique que le lien ne fonctionne pas, c’est qu’il a été révoqué ou a expiré, ou que la présentation a été supprimée. Créez-en un nouveau.
