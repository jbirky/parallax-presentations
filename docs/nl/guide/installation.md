---
source: a1524ba1be90
---

# Installeren en zelf hosten

Je kunt Parallax draaien met Docker, als desktop-app of rechtstreeks vanuit de broncode met Node.js.

## Optie 1: Docker (aanbevolen)

Met Docker draai je Parallax het makkelijkst als vaste server.

### Vereisten

- [Docker](https://docs.docker.com/get-docker/) en Docker Compose geïnstalleerd

### Stappen

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
docker compose up -d
```

Open daarna **http://localhost:3002** in je browser.

Alleen deze computer kan de editor openen, want de zelf gehoste editor heeft geen inlog: iedereen die erbij kan, kan elke presentatie lezen en wijzigen, en de GitHub- en Zotero-accounts gebruiken die je hebt gekoppeld. Wil je hem toch voor je netwerk openstellen, pas dan in `docker-compose.yml` het volgende aan:

1. Verander `"127.0.0.1:3002:3002"` in `"3002:3002"`.
2. Haal het commentaar weg bij de `environment`-regels eronder en zet in `PARALLAX_ALLOWED_HOSTS` de namen of adressen die mensen intypen om de editor te bereiken (bijvoorbeeld `localhost,192.168.1.20`). De server weigert elke andere naam, zodat andere websites hem niet via je browser kunnen bereiken.

### Handige Docker-opdrachten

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

### Gegevens bewaren

| Pad in de container | Docker-volume | Wat erin staat |
|---|---|---|
| `/app/server/data` | `parallax-selfhosted-data` | Presentaties, sjablonen, versiegeschiedenis en instellingen |
| `/app/server/uploads` | `parallax-selfhosted-uploads` | Geüploade afbeeldingen, video's en andere bestanden |

De volumes blijven bewaard als je de container stopt of opnieuw bouwt, ook met `docker compose down`, maar `docker compose down -v` verwijdert ze.

---

## Optie 2: Desktop-app (Electron)

De desktop-app bundelt de editor en de server in een losse applicatie, zonder dat je Docker of Node.js nodig hebt.

### Linux: installeren met je pakketbeheerder

Als je Parallax zo installeert, wordt het samen met de rest van je systeem bijgewerkt.

**Ubuntu, Debian, Linux Mint** (Ubuntu 22.04 of Debian 12 en nieuwer):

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

**Arch Linux:** er is nog geen pakket, dus gebruik de [AppImage](#linux-appimage). Daarvoor is FUSE 2 nodig:

```bash
sudo pacman -S fuse2
```

Om de AppImage bij te werken, download je de nieuwe versie van de Releases-pagina.

De APT- en RPM-repository's zijn ondertekend met de sleutel `DB2A DD58 7A04 3936 5354 2FDE 33AC 80B1 6F45 03EE` (Parallax Packages). Het APT-bronbestand bevat de sleutel; dnf en zypper tonen hem bij de eerste installatie en vragen of je hem vertrouwt.

### Downloaden

Ga naar de [Releases-pagina](https://github.com/jbirky/parallax-presentations/releases) en download het installatieprogramma voor je platform:

| Platform | Bestand |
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

Het pakket heet `parallax`, dus met `sudo apt remove parallax` verwijder je het. Het vervangt het pakket `revealjs-editor` dat eerdere versies installeerden, en je presentaties blijven bewaard.

### Linux AppImage

```bash
chmod +x Parallax-*.AppImage
./Parallax-*.AppImage
```

::: warning Ubuntu 24.04 en nieuwer
De app draait elke pagina in de sandbox van Chromium, omdat een presentatie code van de maker kan uitvoeren. Op Ubuntu 24.04 en nieuwer heeft de sandbox een AppArmor-profiel nodig. Het .deb-pakket installeert dat, maar een AppImage kan dat niet, dus daar stopt de AppImage bij het opstarten. Installeer in plaats daarvan het .deb-pakket.
:::

### macOS

Open het .dmg-bestand en sleep Parallax naar Apps. De app is nog niet ondertekend met een Apple Developer ID, dus de eerste keer dat je hem opent, meldt macOS dat het de app niet op malware kan controleren. Klik op **Gereed**, open dan **Systeeminstellingen → Privacy en beveiliging**, scrol omlaag naar de melding over Parallax en klik op **Toch openen**. Daarna opent de app gewoon.

De download is voor Macs met Apple silicon (M1 en nieuwer).

### Windows

Voer het installatieprogramma uit. Het is nog niet ondertekend met een certificaat voor codeondertekening, dus Windows SmartScreen kan waarschuwen dat de app niet wordt herkend: klik op **Meer informatie** en daarna op **Toch uitvoeren**.

::: tip
Bij de eerste keer starten opent de desktop-app zowel het editorvenster als een lokale server op poort 3002. Je kunt de editor ook in een browser openen via `http://localhost:3002`.
:::

---

## Optie 3: Node.js vanuit de broncode

Voor ontwikkelaars of iedereen die de editor wil aanpassen.

### Vereisten

- Node.js 22 en npm

### Stappen

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
npm install
```

### Ontwikkelmodus (hot reload)

```bash
npm run dev
```

Opent de editor op `http://localhost:5173` met Vite HMR.

### Productiemodus

```bash
npm run build
npm start
```

Serveert de gebouwde app op `http://localhost:3002`, alleen voor deze computer. Om hem voor je netwerk open te stellen, stel je `PARALLAX_HOST=0.0.0.0` in en zet je in `PARALLAX_ALLOWED_HOSTS` de namen of adressen die mensen gebruiken (bijvoorbeeld `localhost,192.168.1.20`). Houd er rekening mee dat iedereen die erbij kan, er alles mee kan doen.

### Gegevens bewaren

Presentaties worden opgeslagen in `server/data/` en uploads in `server/uploads/`.

::: warning
Maak bij gebruik vanuit de broncode een back-up van `server/data/` en `server/uploads/`. Git houdt geen van beide bij.
:::
