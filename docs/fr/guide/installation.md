---
source: a1524ba1be90
---

# Installation et auto-hébergement

Parallax peut s’exécuter avec Docker, en tant qu’application de bureau ou directement depuis les sources avec Node.js.

## Option 1 : Docker (recommandé)

Docker est le moyen le plus simple d’exécuter Parallax comme serveur permanent.

### Prérequis

- [Docker](https://docs.docker.com/get-docker/) et Docker Compose installés

### Étapes

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
docker compose up -d
```

Ouvrez ensuite **http://localhost:3002** dans votre navigateur.

Seul cet ordinateur peut y accéder, car l’éditeur auto-hébergé n’a pas de connexion : toute personne qui peut l’atteindre peut lire et modifier toutes les présentations, et utiliser les comptes GitHub et Zotero que vous avez connectés. Pour l’ouvrir malgré tout à votre réseau, dans `docker-compose.yml` :

1. Remplacez `"127.0.0.1:3002:3002"` par `"3002:3002"`.
2. Décommentez les lignes `environment` situées en dessous, et indiquez dans `PARALLAX_ALLOWED_HOSTS` les noms ou adresses que les utilisateurs saisiront pour y accéder (par exemple `localhost,192.168.1.20`). Le serveur refuse tout autre nom, ce qui empêche d’autres sites web de l’atteindre via votre navigateur.

### Commandes Docker utiles

```bash
# Start in background
docker compose up -d

# View logs
docker compose logs -f

# Stop
docker compose down

# Rebuild after pulling updates
git pull
docker compose up -d --build
```

### Persistance des données

| Chemin dans le conteneur | Volume Docker | Contenu |
|---|---|---|
| `/app/server/data` | `parallax-selfhosted-data` | Présentations, modèles, historique des versions et paramètres |
| `/app/server/uploads` | `parallax-selfhosted-uploads` | Images, vidéos et autres fichiers importés |

Les volumes sont conservés lorsque vous arrêtez ou reconstruisez le conteneur, y compris avec `docker compose down`, mais `docker compose down -v` les supprime.

---

## Option 2 : application de bureau (Electron)

L’application de bureau regroupe l’éditeur et le serveur dans une application autonome, sans Docker ni Node.js.

### Linux : installation avec votre gestionnaire de paquets

Installé ainsi, Parallax se met à jour avec le reste de votre système.

**Ubuntu, Debian, Linux Mint** (Ubuntu 22.04 ou Debian 12 et versions ultérieures) :

```bash
sudo curl -fsSLo /etc/apt/sources.list.d/parallax.sources https://pkg.parallax-presentations.com/apt/parallax.sources
sudo apt update
sudo apt install parallax
```

**Fedora, RHEL :**

```bash
sudo curl -fsSLo /etc/yum.repos.d/parallax.repo https://pkg.parallax-presentations.com/rpm/parallax.repo
sudo dnf install parallax
```

**openSUSE :**

```bash
sudo zypper addrepo https://pkg.parallax-presentations.com/rpm/parallax.repo
sudo zypper install parallax
```

**Arch Linux :** il n’existe pas encore de paquet, utilisez donc l’[AppImage](#linux-appimage). Elle nécessite FUSE 2 :

```bash
sudo pacman -S fuse2
```

Pour mettre à jour l’AppImage, téléchargez la nouvelle version depuis la page Releases.

Les dépôts APT et RPM sont signés avec la clé `DB2A DD58 7A04 3936 5354 2FDE 33AC 80B1 6F45 03EE` (Parallax Packages). Le fichier source APT la contient ; dnf et zypper l’affichent lors de la première installation et vous demandent de lui faire confiance.

### Téléchargement

Rendez-vous sur la [page Releases](https://github.com/jbirky/parallax-presentations/releases) et téléchargez le programme d’installation pour votre plateforme :

| Plateforme | Fichier |
|---|---|
| Linux (Debian/Ubuntu) | `parallax_x.x.x_amd64.deb` |
| Linux (Fedora/openSUSE) | `parallax-x.x.x.x86_64.rpm` |
| Linux (AppImage) | `Parallax-x.x.x-x86_64.AppImage` |
| macOS (Apple silicon) | `Parallax-x.x.x-arm64.dmg` |
| Windows | `Parallax.Setup.x.x.x.exe` |

### Linux .deb

```bash
sudo apt install ./parallax_*.deb
# Then launch from your application menu or run:
parallax
```

Le paquet s’appelle `parallax`, donc `sudo apt remove parallax` le désinstalle. Il remplace le paquet `revealjs-editor` installé par les versions précédentes, et conserve vos présentations.

### Linux AppImage

```bash
chmod +x Parallax-*.AppImage
./Parallax-*.AppImage
```

::: warning Ubuntu 24.04 et versions ultérieures
L’application exécute chaque page dans le bac à sable de Chromium, car une présentation peut exécuter le code de son auteur. Sur Ubuntu 24.04 et versions ultérieures, ce bac à sable nécessite un profil AppArmor, que le .deb installe mais qu’une AppImage ne peut pas installer : l’AppImage s’arrête donc au démarrage. Installez plutôt le .deb.
:::

### macOS

Ouvrez le .dmg et faites glisser Parallax dans Applications. L’application n’est pas encore signée avec un identifiant Apple Developer ID : la première fois que vous l’ouvrez, macOS indique qu’il ne peut pas vérifier l’absence de logiciel malveillant. Cliquez sur **Terminé**, puis ouvrez **Réglages Système → Confidentialité et sécurité**, faites défiler jusqu’au message concernant Parallax et cliquez sur **Ouvrir quand même**. Ensuite, elle s’ouvre normalement.

Le téléchargement est destiné aux Mac équipés d’Apple silicon (M1 et versions ultérieures).

### Windows

Lancez le programme d’installation. Il n’est pas encore signé avec un certificat de signature de code : Windows SmartScreen peut donc avertir qu’il ne reconnaît pas l’application. Cliquez sur **Informations complémentaires**, puis sur **Exécuter quand même**.

::: tip
Au premier lancement, l’application de bureau ouvre à la fois la fenêtre de l’éditeur et un serveur local sur le port 3002. Vous pouvez aussi accéder à l’éditeur depuis un navigateur à l’adresse `http://localhost:3002`.
:::

---

## Option 3 : Node.js depuis les sources

Pour les développeurs ou toute personne souhaitant personnaliser l’éditeur.

### Prérequis

- Node.js 22 et npm

### Étapes

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
npm install
```

### Mode développement (rechargement à chaud)

```bash
npm run dev
```

Ouvre l’éditeur à l’adresse `http://localhost:5173` avec le HMR de Vite.

### Mode production

```bash
npm run build
npm start
```

Sert l’application compilée à l’adresse `http://localhost:3002`, pour cet ordinateur uniquement. Pour l’ouvrir à votre réseau, définissez `PARALLAX_HOST=0.0.0.0` et indiquez dans `PARALLAX_ALLOWED_HOSTS` les noms ou adresses que les utilisateurs utiliseront (par exemple `localhost,192.168.1.20`), en sachant que toute personne qui peut l’atteindre peut y faire n’importe quoi.

### Persistance des données

Les présentations sont enregistrées dans `server/data/` et les fichiers importés dans `server/uploads/`.

::: warning
Lorsque vous exécutez depuis les sources, pensez à sauvegarder `server/data/` et `server/uploads/`. Aucun des deux n’est suivi par git.
:::
