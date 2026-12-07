---
source: f59558649e51
---

# Harmoniques sphériques

Placez des harmoniques sphériques Yₗᵐ, et leurs sommes, sur une diapositive : sous forme de lobes, de sphère colorée, de surface en vibration, de carte du ciel ou de tableau complet de ℓ et m. Faites-en tourner une en la faisant glisser pendant la présentation, lancez sa rotation ou son mouvement en onde, et parcourez des images qui se transforment de l’une à l’autre.

## Ajouter une harmonique

Ouvrez **Schémas** dans la barre d’outils et cliquez sur **Harmoniques sphériques**. Un Y₂¹ complexe apparaît sur la diapositive, dessiné en lobes colorés selon la phase, avec des couleurs adaptées à l’arrière-plan de la diapositive. Tout le reste se règle dans le panneau de droite. **Partir de** propose des images toutes prêtes : les cinq orbitales d en étapes, les tableaux réel et complexe jusqu’à ℓ = 3, des lignes nodales sur une sphère, une étoile qui vibre, un hybride sp³ construit terme par terme, une calotte polaire dont la limite de bande augmente étape par étape, et une carte du ciel aléatoire.

Une fois l’élément sélectionné, **faites-le glisser sur le canevas pour le faire tourner**, l’axe z restant vertical. **Garder cette vue** enregistre cet angle comme angle de départ ; **Réinitialiser la vue** revient à l’angle par défaut. Pour déplacer l’élément, faites-le glisser avant de le sélectionner, ou utilisez les touches fléchées.

## La fonction

| Fonction | Ce que c’est |
|---|---|
| **Une seule** | Une seule harmonique : choisissez ℓ et m, ainsi que la **Forme**. **Complexe** donne Yₗᵐ ; **Réelle** donne les harmoniques réelles que les chimistes dessinent comme orbitales, nommées s, p_x, d_xy, f_xyz… jusqu’à ℓ = 3. |
| **Somme** | Une somme que vous saisissez, comme `(s + p_x + p_y + p_z)/2` ou `Y(2,1) - i Y(2,-1)`. |
| **Calotte** | Un disque sur la sphère (1 à l’intérieur, 0 à l’extérieur) centré en (θ₀, φ₀) et de rayon α, limité à ℓ ≤ ℓmax. Son bord présente des oscillations (le phénomène de Gibbs), de plus en plus fines à mesure que ℓmax augmente. |
| **Ciel aléatoire** | Un champ aléatoire de spectre de puissance Cℓ ∝ ℓ⁻ⁿ jusqu’à ℓmax, comme une carte du fond diffus cosmologique. **Nouveau tirage** en choisit un autre. Augmenter ℓmax ajoute des détails sans déplacer les grandes structures. |

Dans une somme saisie :

- `Y(2,1)` est complexe ou réelle, selon le réglage **Forme** ; `Y_2^1` et `Y_{2}^{-1}` sont toujours complexes ; `Y_{2,-1}` est toujours réelle.
- Les noms d’orbitales sont réels : `s`, `p_x`, `p_y`, `p_z`, `d_xy`, `d_yz`, `d_z2` (ou `d_{z^2}`), `d_xz`, `d_x2-y2`, ainsi que les orbitales f comme `f_xyz` et `f_z3`.
- Les coefficients peuvent être des décimaux, des fractions, `i`, `sqrt(2)` et `pi`, et peuvent multiplier une parenthèse : `(s + p_z)/sqrt(2)`.

La ligne sous le champ indique comment la somme a été interprétée. Un produit de deux harmoniques n’est pas accepté, car ce n’est pas une somme d’harmoniques sans coefficients de Clebsch–Gordan, pas plus qu’un nombre seul.

## L’affichage

**Afficher** choisit ce qui est dessiné : la valeur **f** elle-même (avec son signe si elle est réelle, colorée selon la phase si elle est complexe), sa partie réelle ou imaginaire, |f| ou |f|².

| Vue | Ce qu’elle dessine |
|---|---|
| **Lobes** | r = \|f(θ, φ)\|, l’image des manuels, colorée selon le signe, ou selon la phase si f est complexe. |
| **Sphère** | La sphère unité colorée selon f, avec ses lignes nodales. |
| **Déformation** | r = 1 + εf : une étoile, une goutte ou un noyau en vibration. **Amplitude** règle ε. |
| **Carte** | Une carte en projection de Mollweide ou plate carrée. Cochez **Longitude croissante vers la gauche** pour une carte du ciel. |
| **Tableau** | Toutes les harmoniques jusqu’à ℓ = 1 à 5, une ligne par ℓ, en lobes ou en sphères. |

Les couleurs dépendent de la nature de la valeur. Les valeurs réelles sont orange quand elles sont positives et bleues quand elles sont négatives, en passant par le gris dans les vues sphère, déformation et carte, pour que les nœuds se lisent comme des zéros. Les valeurs complexes sont colorées selon la phase sur un cercle de teintes, en partant du même orange à la phase 0 pour arriver au bleu à π ; sur la sphère et la carte, les couleurs s’assombrissent vers |f| = 0. La **Légende des couleurs** dans le coin indique le schéma utilisé.

**Mouvement** la met en **Rotation** autour de l’axe z, ou la fait bouger en **Onde**, multipliée par e^(−iωt) : un Yₗᵐ complexe se propage autour de l’axe, et une harmonique réelle reste stationnaire. Si la réduction des animations est activée dans les paramètres du système, elle reste immobile.

**Étiquette** affiche le nom en haut à gauche, ou le nom et sa formule exacte. **Lignes nodales**, **Axes** et **Légende des couleurs** peuvent être désactivés.

## La formule

Sous les réglages, le panneau affiche la forme analytique exacte d’une harmonique seule selon les conventions en vigueur, par exemple

Y₂¹(θ, φ) = −½ √(15/2π) sin θ cos θ e^(iφ)

Une harmonique réelle reçoit aussi sa forme cartésienne, comme d_xy = ½ √(15/π) xy/r², et le nombre de ses nœuds. **Copier le TeX** copie la formule. **Copier le Python** copie un script qui dessine la même image avec NumPy, SciPy et Matplotlib.

## Conventions

θ est l’angle polaire mesuré depuis +z et φ l’azimut mesuré depuis +x, comme dans les ouvrages de physique et dans `sph_harm_y` de SciPy. Sous **Conventions** :

- **Phase de Condon–Shortley** (activée par défaut) est le facteur (−1)ᵐ appliqué à Yₗᵐ pour m > 0. Désactivez-la pour que Yₗ⁻ᵐ soit le conjugué complexe de Yₗᵐ, comme en géodésie et dans certains ouvrages de chimie.
- **Normalisation** : orthonormée (∫|Y|² dΩ = 1, comme en mécanique quantique), 4π (géodésie), semi-normalisée de Schmidt (4π/(2ℓ + 1), géomagnétisme) ou non normalisée (Pₗᵐ(cos θ) e^(imφ)).

Les harmoniques réelles valent √2 (−1)ᵐ Re Yₗᵐ pour m > 0 et √2 (−1)ᵐ Im Yₗ^|m| pour m < 0, de sorte que le lobe positif de p_x se trouve sur +x quelle que soit la convention de phase. Une harmonique seule est toujours dessinée à l’échelle pour tenir dans le cadre ; les conventions changent sa formule, ainsi que les poids des termes d’une somme.

## Étapes

Chaque étape est une image complète : sa fonction, sa vue, ce qu’elle affiche, son mouvement et son angle, avec une légende en dessous. La bande d’étapes du panneau choisit celle que les réglages modifient, et le canevas l’affiche.

- **Ajouter une étape** place une copie de l’image actuelle après celle-ci, à modifier. **↑** et **↓** réordonnent les étapes, et **Retirer** en supprime une.
- **Construire** crée une séquence complète à partir de l’image actuelle : chaque m pour son ℓ ; ℓ = 0, 1, … jusqu’au sien ; des limites de bande 1, 2, 4, … pour une calotte ou un ciel ; ou une somme un terme à la fois, normalisée au fur et à mesure.
- **Première étape à l’étape de diapositive** place les étapes parmi les autres animations de la diapositive.

Passer à une étape transforme progressivement l’image en la suivante. Entre une carte et une vue 3D, ou vers et depuis un tableau, elle passe plutôt par un fondu.

## Impression et export

- **PDF** : l’image telle qu’elle s’ouvre et à chaque étape, immobile, au double de la résolution de l’écran.
- **HTML hors ligne** : fonctionne comme en présentation, sans connexion internet.
- **PowerPoint (.pptx)** : une image telle qu’elle s’ouvre, avec son nom en texte brut.

Elle est dessinée avec WebGL 2, pris en charge par les navigateurs actuels. Là où il est désactivé, l’élément l’indique. Le glisser la fait tourner, elle ne peut donc pas avoir sa propre action au clic ; le clic ou le survol d’un autre élément peut toujours l’afficher ou la masquer.
