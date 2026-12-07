---
source: 8fc187bab00e
---

# Traduire des présentations

Une même présentation peut se lire en plusieurs langues. Vous rédigez les diapositives une seule fois, dans la **langue du contenu**, puis vous ajoutez des traductions. Chaque traduction a son propre texte et, quand les mots demandent plus de place, ses propres tailles de zones. Les diapositives elles-mêmes (leur mise en page, leurs images, leurs graphiques et leurs animations) restent communes : une modification apparaît donc dans toutes les langues.

Le public choisit une langue dans un menu à côté de **Plein écran**. Les exports, Live Present et le mode présentateur se règlent aussi sur une langue.

## Avant de commencer : la langue du contenu

Les traductions partent de la langue dans laquelle les diapositives sont rédigées.

1. Cliquez sur **Paramètres** dans la barre d’outils de l’éditeur.
2. Sous **Langue du contenu**, choisissez la langue des diapositives.

Une nouvelle présentation prend la langue dans laquelle Parallax s’affiche au moment de sa création. Ce réglage indique aussi aux lecteurs d’écran, aux moteurs de recherche, à la césure et aux polices la langue des diapositives.

## Ajouter une langue

1. Dans **Paramètres**, repérez **Traductions** et choisissez une langue sous **Ajouter une langue**.
2. La langue apparaît dans la liste avec le décompte de ses textes : à jour, brouillons, obsolètes et manquants.

Sur le site hébergé, avec l’offre Free, une présentation peut être traduite dans une seule langue. Pro et Team permettent autant de langues que vous le souhaitez. Une présentation qui compte déjà plus de langues les conserve, mais aucune autre ne peut être ajoutée avec Free. Parallax auto-hébergé et l’application de bureau n’ont pas de limite.

Chaque langue de la liste propose trois actions :

| Action | Effet |
| --- | --- |
| **Relire** | Ouvre le tableau de relecture de cette langue (voir ci-dessous) |
| **En faire la langue source** | Fait de cette langue le texte propre des diapositives. L’ancien texte source est conservé comme traduction : rien n’est perdu. Les textes sans traduction restent tels quels et apparaissent comme manquants dans l’ancienne langue |
| **Retirer** | Supprime la langue avec toutes ses traductions et tailles de zones |

## Ce que signifie le statut d’un texte

Chaque texte d’une traduction a l’un de ces quatre statuts :

| Statut | Signification |
| --- | --- |
| **Manquant** | Pas encore traduit. Le public voit le texte source à la place |
| **Brouillon** | Traduit par une machine (votre navigateur, DeepL, Google ou une IA) et pas encore relu |
| **Obsolète** | Traduit, mais le texte source a changé depuis : la traduction peut ne plus correspondre |
| **À jour** | Traduit et relu |

Quand une langue ne compte que des brouillons et aucun texte relu, le menu des langues du public la signale comme **Traduction automatique**.

## Le tableau de relecture

Le tableau de relecture liste tous les textes d’une langue dans l’ordre des diapositives, avec leur diapositive, le type d’élément qui les contient, le texte source, la traduction et son statut. Il s’ouvre sur le côté de l’éditeur, pour que la diapositive reste visible.

Pour l’ouvrir, au choix :

- Dans **Paramètres** → **Traductions**, cliquez sur **Relire** à côté d’une langue.
- Dans le sélecteur **Langue d’édition** de la barre d’outils, choisissez **Relire les traductions**, ou cliquez sur le nombre **à vérifier** à côté.

Dans le tableau :

- **Filtrez** par **Statut** (manquant, brouillon, obsolète, à jour) ou par **Diapositive**.
- **Cliquez sur une ligne** pour afficher sa diapositive dans cette langue.
- **Saisissez dans le champ de traduction** pour écrire ou corriger une traduction. Elle est enregistrée quand vous quittez le champ (ou appuyez sur Ctrl+Enter, ⌘+Enter sur Mac) et compte comme relue (**À jour**). Une traduction qui casserait son texte est refusée, avec la raison sous le champ. Par exemple, un graphique dont la source ne s’analyse plus est refusé.
- **Valider** marque un brouillon comme relu. **Valider tous les brouillons** les marque tous d’un coup.
- **Mode d’emploi** ouvre cette page.

## Traduire automatiquement

Les boutons en haut du tableau de relecture traduisent d’un coup tous les textes **manquants** et **obsolètes**. Les brouillons et les textes à jour ne sont pas touchés. Tout ce qu’écrit une machine est enregistré comme **brouillon**, à relire. Une traduction obsolète est remplacée par le nouveau brouillon.

Ce que chaque traducteur envoie et conserve :

- Les **zones de texte** sont traduites morceau par morceau. Les maths, citations et code qu’elles contiennent sont conservés tels quels.
- Les **notes de l’orateur, le titre de la présentation, les sections du pied de page, les libellés des formes et les questions et réponses des sondages** sont traduits comme du texte brut.
- Les **graphiques, schémas et partitions** sont écrits dans de petits langages propres, dont un traducteur casserait la syntaxe. Ils sont ignorés. Traduisez-les à la main dans le tableau, ou avec un chat ou un agent IA.

Pendant une traduction, le tableau affiche la progression et un bouton **Arrêter**. Ce qui a été traduit avant l’arrêt est conservé.

### Avec votre navigateur

**Traduire avec le navigateur** utilise le traducteur intégré à Chrome. Vos textes sont traduits sur votre propre ordinateur et ne sont envoyés nulle part. La première fois que vous utilisez une paire de langues, Chrome télécharge le modèle correspondant, et le tableau indique l’avancement du téléchargement.

Le bouton n’est proposé que si le navigateur dispose d’un traducteur pour les deux langues. Les autres navigateurs affichent une note à la place.

### Avec DeepL ou Google, avec votre propre clé

Vous pouvez traduire avec **DeepL** ou **Google Translate** via votre propre compte sur ce service. Vous payez directement le service, et les deux proposent un quota gratuit.

1. Dans le tableau de relecture, cliquez sur **Services de traduction**.
2. Collez votre clé à côté de **DeepL** ou **Google** et cliquez sur **Enregistrer**. Parallax vérifie d’abord la clé auprès du service et indique pourquoi si le service la refuse.
3. Un bouton **Traduire avec DeepL** ou **Traduire avec Google** apparaît. Vos clés fonctionnent dans toutes vos présentations.

Obtenir une clé :

- **DeepL :** inscrivez-vous à l’[API DeepL](https://www.deepl.com/pro-api) (l’offre gratuite traduit 500 000 caractères par mois sans frais), puis copiez la clé depuis [les clés API de votre compte](https://www.deepl.com/your-account/keys). Les clés gratuites se terminent par `:fx`.
- **Google :** dans la [console Google Cloud](https://console.cloud.google.com), créez un projet et associez-lui un compte de facturation. Les 500 000 premiers caractères par mois sont gratuits. Activez ensuite la **Cloud Translation API**, puis, sous **APIs & Services** → **Credentials**, créez une **API key**. Limitez la clé à la Cloud Translation API. Ne la limitez pas par site web : ce sont les serveurs de Parallax qui font les appels, pas votre navigateur.

Vos clés sont stockées chiffrées et ne sont plus jamais affichées ni envoyées à votre navigateur. Pour en retirer une, ouvrez **Services de traduction** et cliquez sur **Retirer**. Les textes que vous traduisez sont envoyés au service choisi, selon ses propres conditions. Rien ne lui est envoyé tant que vous n’avez pas ajouté de clé et cliqué sur son bouton.

Si une traduction s’arrête en cours de route, le tableau en indique la raison. Les causes courantes sont un quota épuisé, une clé refusée ou un service surchargé. Les textes traduits avant l’arrêt sont conservés.

### Avec un chat IA

N’importe quel chat IA peut traduire, et l’aller-retour garde chaque texte associé à sa place :

1. Cliquez sur **Copier pour un chat IA**. Cela copie des instructions et tous les textes manquants ou obsolètes, chacun avec un identifiant.
2. Collez le tout dans le chat. L’IA répond avec une ligne par texte.
3. Cliquez sur **Coller les traductions**, collez la réponse de l’IA, puis cliquez sur **Ajouter comme brouillons**.

Les textes que l’IA a mal rendus, par exemple un identifiant modifié ou un graphique qui ne s’analyse plus, sont listés comme refusés, avec la raison pour chacun. Les autres sont enregistrés comme brouillons.

### Avec un agent IA (Claude et autres applications MCP)

Si vous avez connecté une application d’IA à Parallax (voir [Agents IA : Claude et MCP](./ai-agents.md)), vous pouvez lui demander de traduire une présentation. Par exemple : « Traduis mon exposé *Taches stellaires* en espagnol. » Elle lit les textes avec `get_translatable`, les écrit comme brouillons avec `set_translations` et peut vérifier avec `check_deck` qu’aucun texte ne déborde de sa zone. Vous pouvez voir les brouillons arriver dans le tableau de relecture, puis les relire comme d’habitude.

## Modifier dans une autre langue

Le sélecteur **Langue d’édition** de la barre d’outils affiche les diapositives dans l’une de leurs traductions. Quand vous modifiez une traduction :

- Un bandeau indique la langue en cours de modification. Il permet de **Passer à** la langue source.
- Vous ne pouvez modifier que les **mots** et les **tailles et positions des zones**. Chaque langue a les siennes : une phrase allemande plus longue peut avoir une zone plus large sans rien déplacer en anglais. Toute autre action, comme ajouter une diapositive ou changer une image, est refusée, avec un rappel de revenir à la langue source.
- Un texte sélectionné affiche son statut. Vous pouvez y **Valider** un brouillon, ou **Afficher le** texte source à côté.

## Quand les diapositives changent

Si vous modifiez le texte source, ses traductions deviennent **obsolètes**. Elles ne sont pas supprimées : le public continue de voir l’ancienne traduction jusqu’à ce que vous la mettiez à jour. Pour rattraper le retard, ouvrez le tableau de relecture et, au choix, filtrez par **Obsolète** pour les corriger à la main, ou relancez un traducteur, qui ne refait que les textes manquants et obsolètes.

## Présenter et partager en plusieurs langues

**Le menu des langues du public.** Un lien partagé, une présentation d’exemple et la fenêtre **Présenter** de l’éditeur affichent un bouton de langue à côté de **Plein écran** dès que la présentation a des traductions. Choisir une langue garde le public sur la même diapositive. Un lien partagé retient le choix du visiteur pour sa prochaine visite.

**La langue d’ouverture d’un lien.** Par défaut, un lien partagé s’ouvre dans la langue du visiteur si la présentation la propose, et sinon dans la langue source. Pour qu’il s’ouvre dans une même langue pour tout le monde, ouvrez **Partager** et choisissez-la sous **S’ouvre en**. Le public peut toujours changer de langue dans le menu. Pour créer vous-même un lien vers une langue, ajoutez `?lang=` suivi du code de la langue, par exemple `?lang=es`.

**Live Present.** Les téléphones du public affichent les sondages et leurs questions dans la langue du téléphone si la présentation la propose. Tout le monde vote dans le même sondage, donc les résultats sont cumulés.

**Le mode présentateur.** Quand vous présentez dans une traduction, le mode présentateur indique **Présentation en** cette langue et affiche les notes de l’orateur dans cette langue. Utilisez **Afficher les notes en** langue source pour lire vos notes d’origine.

## Exports

Dans le menu **Exporter**, **Langue** choisit la langue des exports PDF, PowerPoint, HTML et GitHub. **HTML hors ligne, toutes les langues** crée un seul fichier qui fonctionne sans internet et propose le même menu des langues qu’un lien partagé.

## Conseils

- Les traductions vers des langues qui s’écrivent de droite à gauche, comme l’arabe et l’hébreu, sont mises en page de droite à gauche. Les polices chinoises, japonaises, coréennes et arabes sont chargées quand une diapositive en a besoin.
- Les traductions automatiques sont un point de départ. Relisez chaque brouillon sur sa diapositive, car une traduction plus longue peut déborder de sa zone. Élargissez la zone dans cette langue, ou raccourcissez le texte.
- Les traductions font partie de la présentation : elles sont enregistrées avec elle et conservées dans son historique des versions.
