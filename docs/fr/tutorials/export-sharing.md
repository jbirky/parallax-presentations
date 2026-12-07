---
source: 16e0c5ce3a48
---

# Export et partage

Parallax propose plusieurs formats d’export pour partager votre présentation dans tous les contextes : en ligne sur le web, hors connexion lors d’une conférence ou intégrée à un document.

## Export HTML (autonome)

L’export HTML par défaut produit un **fichier `.html` autonome** qui charge reveal.js et les autres ressources depuis un CDN.

- Ouvrez votre présentation dans l’éditeur.
- Choisissez **Fichier › Exporter › HTML**.
- Enregistrez le fichier `.html` sur votre ordinateur.
- Ouvrez le fichier dans n’importe quel navigateur pour présenter.

::: tip
Le HTML autonome est le format le plus léger, car les ressources sont récupérées depuis un CDN à l’affichage. Utilisez-le si vous disposerez d’une connexion internet.
:::

## HTML hors connexion

Le HTML hors connexion intègre directement dans le fichier tous les CSS, JavaScript et polices externes, pour qu’il fonctionne **sans aucune connexion internet**.

- Choisissez **Fichier › Exporter › HTML hors connexion**.
- L’export télécharge toutes les ressources du CDN et les intègre au fichier, ce qui peut prendre quelques secondes.
- Le fichier obtenu est autonome : vous pouvez le copier sur une clé USB ou l’envoyer par e-mail.

::: tip
Utilisez le HTML hors connexion pour présenter dans un lieu de conférence où le Wi-Fi n’est pas fiable, ou pour distribuer vos diapositives à des étudiants.
:::

## Une diapositive en HTML

Choisissez **Fichier › Exporter › Cette diapositive en HTML** pour télécharger uniquement la diapositive actuelle, sous forme de page indépendante.

## Avec annotations

Si vous avez dessiné sur les diapositives pendant votre présentation, **Fichier › Exporter › Avec annotations…** exporte la présentation avec les tracés d’une séance (voir [Dessiner sur les diapositives](./drawing-on-slides.md)).

## PDF

Exportez un **PDF prêt à imprimer** via la boîte de dialogue d’impression du navigateur, avec les styles d’impression de reveal.js.

- Choisissez **Fichier › Exporter › PDF**.
- L’éditeur ouvre dans un nouvel onglet une vue optimisée pour l’impression, avec tous les fragments affichés.
- Appuyez sur **Ctrl+P** (ou Cmd+P) et choisissez « Enregistrer au format PDF » dans la boîte de dialogue d’impression.
- Réglez les marges sur « Aucune » pour un meilleur résultat.

::: warning
L’export PDF repose sur le moteur d’impression du navigateur. Les mises en page complexes, les polices personnalisées ou les schémas TikZ peuvent s’afficher légèrement différemment qu’à l’écran. Vérifiez l’aperçu avant impression.
:::

## PPTX (PowerPoint)

Exportez un **fichier `.pptx` compatible PowerPoint** pour le modifier dans Microsoft Office, Google Slides ou LibreOffice Impress.

- Choisissez **Fichier › Exporter › PowerPoint (.pptx)**.
- Le texte, les images et les formes simples sont exportés en éléments PowerPoint modifiables.
- Les images conservent leur rognage et leur ajustement. Une image liée depuis un autre site peut ne pas autoriser sa copie ; l’éditeur indique celles qui ont été omises. Importez-les plutôt dans la présentation.
- Les éléments complexes, comme les blocs LaTeX, sont convertis en images dans le PPTX.

## Liens de partage

Générez une **URL de partage** que d’autres personnes peuvent ouvrir pour voir votre présentation directement dans leur navigateur, sans rien installer.

- Cliquez sur **Partager** (à côté de **Présenter**) → **Lien de partage…**.
- Cliquez sur **Activer le partage**, puis sur le lien pour le copier. Toute personne disposant du lien peut voir la présentation en mode présentation, en lecture seule.
- **Désactiver le partage** rend le lien inactif. Un nouveau partage crée un nouveau lien.
- Pour permettre à quelqu’un de modifier la présentation, choisissez **Partager** → **Éditeurs…** et envoyez-lui un lien d’invitation (voir [Modifier à plusieurs](./editing-with-others.md)).

::: tip
Le partage n’existe que dans la version cloud sur parallax-presentations.com. La version auto-hébergée et l’application de bureau conservent tout sur votre ordinateur : partagez plutôt un fichier HTML exporté.
:::

## Synchronisation et hébergement GitHub

Envoyez vos présentations vers un **dépôt GitHub** et hébergez-les gratuitement avec **GitHub Pages**, sans configurer d’hébergement séparé.

### Configurer GitHub

1. Ouvrez une présentation, cliquez sur **Synchroniser** en haut à droite (à côté de **Partager**) et choisissez **GitHub…**.
2. Saisissez le **propriétaire du dépôt** (votre nom d’utilisateur ou votre organisation) et le **nom du dépôt**.
3. Créez un [jeton d’accès personnel](https://github.com/settings/tokens) avec la portée `repo` et collez-le dans le champ du jeton.
4. Vous pouvez indiquer une **URL Pages** si vous utilisez un domaine personnalisé (par ex. `https://yoursite.com/presentations`). Si ce champ est vide, la valeur par défaut est `https://<owner>.github.io/<repo>`.
5. Cliquez sur **Enregistrer les paramètres**.

Cette configuration est enregistrée une seule fois et réutilisée pour toutes vos présentations.

### Envoyer une présentation

1. Choisissez **Synchroniser › GitHub…**, saisissez si vous le souhaitez un message de commit, puis cliquez sur **Pousser vers GitHub**.
2. Parallax exporte un fichier `presentation.html` autonome et le fichier brut `presentation.json` dans un dossier portant le titre de votre présentation. Les tracés dessinés pendant la présentation ne sont pas inclus.
3. Toutes les images et ressources utilisées dans la présentation sont envoyées avec le HTML dans un sous-dossier `assets/`.
4. Un fichier `README.md` est généré automatiquement à la racine du dépôt, avec des liens vers toutes vos présentations envoyées.

Chaque envoi crée un nouveau commit : vous disposez ainsi de l’historique complet des versions de chaque présentation du dépôt.

### Héberger sur GitHub Pages

Une fois vos présentations envoyées, vous pouvez les publier comme site web avec GitHub Pages :

1. Ouvrez votre dépôt sur GitHub → **Settings → Pages**.
2. Sous **Source**, sélectionnez la branche (généralement `main`) et le dossier (`/ (root)`).
3. Cliquez sur **Save**. GitHub publie votre site en une ou deux minutes.
4. Vos présentations sont alors en ligne à l’adresse `https://<owner>.github.io/<repo>/<folder>/presentation.html`.

Le `README.md` généré automatiquement contient des liens directs vers chaque présentation. Vous pouvez les partager avec n’importe qui : ils s’ouvrent instantanément dans tout navigateur, sans connexion à un compte ni logiciel à installer.

::: tip
Si un dépôt contient plusieurs présentations, chacune a son propre dossier. Envoyez-en autant que vous voulez : l’index du README se met à jour automatiquement à chaque envoi.
:::

### Historique des versions depuis GitHub

Parallax peut aussi récupérer l’historique des commits depuis GitHub pour parcourir et restaurer les versions précédentes d’une présentation :

- Choisissez **Fichier › Historique des versions…** dans l’éditeur.
- Parcourez les commits passés avec leur date et leur message.
- Cliquez sur une version pour la prévisualiser, puis restaurez-la si besoin.

Vous bénéficiez ainsi d’un contrôle de version basé sur git, en plus du système d’instantanés intégré.
