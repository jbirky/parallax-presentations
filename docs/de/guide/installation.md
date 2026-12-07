---
source: a1524ba1be90
---

# Installieren und selbst hosten

Parallax läuft per Docker, als Desktop-App oder direkt aus dem Quellcode mit Node.js.

## Option 1: Docker (empfohlen)

Mit Docker betreibst du Parallax am einfachsten als dauerhaften Server.

### Voraussetzungen

- [Docker](https://docs.docker.com/get-docker/) und Docker Compose installiert

### Schritte

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
docker compose up -d
```

Öffne dann **http://localhost:3002** in deinem Browser.

Nur dieser Computer kann den Editor öffnen, denn der selbst gehostete Editor hat keine Anmeldung: Wer ihn erreicht, kann jede Präsentation lesen und ändern und die GitHub- und Zotero-Konten nutzen, die du verbunden hast. Wenn du ihn trotzdem für dein Netzwerk öffnen willst, gehst du in `docker-compose.yml` so vor:

1. Ändere `"127.0.0.1:3002:3002"` in `"3002:3002"`.
2. Entferne die Kommentarzeichen vor den `environment`-Zeilen darunter und trage in `PARALLAX_ALLOWED_HOSTS` die Namen oder Adressen ein, die andere eingeben, um ihn zu erreichen (zum Beispiel `localhost,192.168.1.20`). Der Server lehnt jeden anderen Namen ab. So können andere Websites ihn nicht über deinen Browser erreichen.

### Nützliche Docker-Befehle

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

### Datenspeicherung

| Pfad im Container | Docker-Volume | Was dort gespeichert wird |
|---|---|---|
| `/app/server/data` | `parallax-selfhosted-data` | Präsentationen, Vorlagen, Versionsverlauf und Einstellungen |
| `/app/server/uploads` | `parallax-selfhosted-uploads` | Hochgeladene Bilder, Videos und andere Dateien |

Die Volumes bleiben erhalten, wenn du den Container stoppst oder neu baust, auch mit `docker compose down`. `docker compose down -v` löscht sie dagegen.

---

## Option 2: Desktop-App (Electron)

Die Desktop-App bündelt Editor und Server in einer eigenständigen Anwendung – ohne Docker oder Node.js.

### Linux: mit deinem Paketmanager installieren

So installiert, wird Parallax zusammen mit dem Rest deines Systems aktualisiert.

**Ubuntu, Debian, Linux Mint** (Ubuntu 22.04 oder Debian 12 und neuer):

```bash
sudo curl -fsSLo /etc/apt/sources.list.d/parallax.sources https://pkg.parallax-presentations.com/apt/parallax.sources
sudo apt update
sudo apt install parallax
```

**Fedora, RHEL:**

```bash
sudo curl -fsSLo /etc/yum.repos.d/parallax.repo https://pkg.parallax-presentations.com/rpm/parallax.repo
sudo dnf install parallax
```

**openSUSE:**

```bash
sudo zypper addrepo https://pkg.parallax-presentations.com/rpm/parallax.repo
sudo zypper install parallax
```

**Arch Linux:** Ein Paket gibt es noch nicht, nimm also das [AppImage](#linux-appimage). Es braucht FUSE 2:

```bash
sudo pacman -S fuse2
```

Um das AppImage zu aktualisieren, lade das neue von der Releases-Seite herunter.

Die APT- und RPM-Repositories sind mit dem Schlüssel `DB2A DD58 7A04 3936 5354 2FDE 33AC 80B1 6F45 03EE` (Parallax Packages) signiert. Die APT-Quelldatei enthält ihn; dnf und zypper zeigen ihn bei der ersten Installation an und fragen, ob du ihm vertraust.

### Download

Geh auf die [Releases-Seite](https://github.com/jbirky/parallax-presentations/releases) und lade das Installationsprogramm für deine Plattform herunter:

| Plattform | Datei |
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

Das Paket heißt `parallax`, also deinstallierst du es mit `sudo apt remove parallax`. Es ersetzt das Paket `revealjs-editor`, das frühere Versionen installiert haben, und behält deine Präsentationen.

### Linux AppImage

```bash
chmod +x Parallax-*.AppImage
./Parallax-*.AppImage
```

::: warning Ubuntu 24.04 und neuer
Die App führt jede Seite in der Sandbox von Chromium aus, da eine Präsentation Code ihres Autors ausführen kann. Unter Ubuntu 24.04 und neuer braucht die Sandbox ein AppArmor-Profil, das die .deb installiert, ein AppImage aber nicht installieren kann. Dort bricht das AppImage deshalb beim Start ab. Installiere stattdessen die .deb.
:::

### macOS

Öffne die .dmg und zieh Parallax in den Ordner „Programme“. Die App ist noch nicht mit einer Apple Developer ID signiert, deshalb meldet macOS beim ersten Öffnen, dass es sie nicht auf Malware prüfen kann. Klicke auf **Fertig**, öffne dann **Systemeinstellungen → Datenschutz & Sicherheit**, scrolle nach unten zur Meldung über Parallax und klicke auf **Trotzdem öffnen**. Danach öffnet sie sich ganz normal.

Der Download ist für Macs mit Apple silicon (M1 und neuer).

### Windows

Führe das Installationsprogramm aus. Es ist noch nicht mit einem Codesignaturzertifikat signiert, deshalb warnt Windows SmartScreen eventuell, dass es die App nicht kennt: Klicke auf **Weitere Informationen** und dann auf **Trotzdem ausführen**.

::: tip
Beim ersten Start öffnet die Desktop-App sowohl das Editorfenster als auch einen lokalen Server auf Port 3002. Du kannst den Editor auch im Browser unter `http://localhost:3002` aufrufen.
:::

---

## Option 3: Node.js aus dem Quellcode

Für Entwickler und alle, die den Editor anpassen möchten.

### Voraussetzungen

- Node.js 22 und npm

### Schritte

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
npm install
```

### Entwicklungsmodus (Hot Reload)

```bash
npm run dev
```

Öffnet den Editor unter `http://localhost:5173` mit Vite HMR.

### Produktionsmodus

```bash
npm run build
npm start
```

Stellt die gebaute App unter `http://localhost:3002` bereit, nur für diesen Computer. Um sie für dein Netzwerk zu öffnen, setze `PARALLAX_HOST=0.0.0.0` und `PARALLAX_ALLOWED_HOSTS` auf die Namen oder Adressen, die andere verwenden (zum Beispiel `localhost,192.168.1.20`). Bedenke dabei, dass jeder, der sie erreicht, darin alles tun kann.

### Datenspeicherung

Präsentationen werden in `server/data/` gespeichert, Uploads in `server/uploads/`.

::: warning
Wenn du aus dem Quellcode arbeitest, sichere unbedingt `server/data/` und `server/uploads/`. Keiner der beiden Ordner wird von git erfasst.
:::
