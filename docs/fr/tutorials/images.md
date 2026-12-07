---
source: 54986a179d9b
---

# Images

Ce tutoriel explique comment insérer des images et utiliser leurs fonctions interactives : l’agrandissement au clic et le texte contextuel.

## Insérer une image

**Depuis une URL :**
1. Cliquez sur **Image** dans la barre d’outils et choisissez **Image depuis une URL…**.
2. Collez l’URL de l’image dans la boîte de dialogue et cliquez sur OK.

**En l’important :**
1. Cliquez sur **Image** dans la barre d’outils et choisissez **Importer une image…**, ou collez une image avec `Ctrl+V`, ou déposez un fichier sur la diapositive.
2. Sélectionnez un fichier sur votre ordinateur. Il est envoyé sur le serveur et inséré sur la diapositive.

## Ajuster une image

Sélectionnez une image pour afficher ses propriétés dans le panneau de droite :

- **Ajustement** : `contain` (bandes noires), `cover` (remplir et rogner), `fill` (étirer), `none` (taille d’origine)
- **Luminosité / Contraste / Niveaux de gris** : curseurs de filtre
- **Coins arrondis** : rayon de bordure réglable
- **Rogner** : double-cliquez sur l’image pour passer en mode rognage, puis faites glisser les poignées pour rogner

Pour zoomer sur une image pendant la présentation, ou en comparer deux, utilisez une [visionneuse d’images](/tutorials/image-viewer).

## Agrandir au clic

Cette fonction permet au public de cliquer sur une image pendant une présentation pour l’afficher en plein écran.

1. Sélectionnez l’élément image.
2. Dans le panneau de droite, cochez **Agrandir au clic en mode présentation**.
3. En mode présentation, le survol de l’image affiche un léger contour indigo. Un clic l’ouvre dans une visionneuse plein écran.
4. Cliquez en dehors de l’image ou appuyez sur `Escape` pour la fermer.

### Exemple de rendu

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/expand-image.html" style="width:100%;height:260px;border:none"></iframe>
</div>

## Texte contextuel

Affichez une bulle de texte lorsqu’on clique sur une image pendant la présentation.

1. Sélectionnez l’élément image.
2. Dans le panneau de droite, repérez **Texte contextuel (mode présentation)** et saisissez votre légende.
3. Choisissez la **Position** (Dessous, Centré ou Côté) et la **Taille de police**.
4. En mode présentation, un clic sur l’image affiche la zone de texte. Cliquez ailleurs ou appuyez sur `Escape` pour la fermer.

::: tip
Vous pouvez activer **à la fois** l’agrandissement au clic et le texte contextuel sur la même image. Au clic, l’image s’affiche en plein écran et le texte contextuel apparaît à côté.
:::

### Exemple de rendu

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/popup-image.html" style="width:100%;height:260px;border:none"></iframe>
</div>
