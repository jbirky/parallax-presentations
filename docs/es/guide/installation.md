---
source: a1524ba1be90
---

# Instalación y autoalojamiento

Parallax se puede ejecutar con Docker, como app de escritorio o directamente desde el código fuente con Node.js.

## Opción 1: Docker (recomendada)

Docker es la forma más fácil de ejecutar Parallax como un servidor permanente.

### Requisitos previos

- [Docker](https://docs.docker.com/get-docker/) y Docker Compose instalados

### Pasos

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
docker compose up -d
```

Luego abre **http://localhost:3002** en tu navegador.

Solo esta computadora puede abrirlo, porque el editor autoalojado no tiene inicio de sesión: cualquiera que pueda llegar a él puede leer y cambiar todas las presentaciones, y usar las cuentas de GitHub y Zotero que hayas conectado. Para abrirlo a tu red de todos modos, en `docker-compose.yml`:

1. Cambia `"127.0.0.1:3002:3002"` por `"3002:3002"`.
2. Quita el comentario de las líneas de `environment` que están debajo, y escribe en `PARALLAX_ALLOWED_HOSTS` los nombres o direcciones que la gente usará para llegar a él (por ejemplo `localhost,192.168.1.20`). El servidor rechaza cualquier otro nombre, lo que impide que otros sitios web lleguen a él a través de tu navegador.

### Comandos útiles de Docker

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

### Persistencia de datos

| Ruta dentro del contenedor | Volumen de Docker | Qué guarda |
|---|---|---|
| `/app/server/data` | `parallax-selfhosted-data` | Presentaciones, plantillas, historial de versiones y configuración |
| `/app/server/uploads` | `parallax-selfhosted-uploads` | Imágenes, videos y otros archivos subidos |

Los volúmenes se conservan cuando detienes o reconstruyes el contenedor, incluso con `docker compose down`, pero `docker compose down -v` los elimina.

---

## Opción 2: App de escritorio (Electron)

La app de escritorio incluye el editor y el servidor en una aplicación independiente: no necesitas Docker ni Node.js.

### Linux: instalar con tu administrador de paquetes

Instalado así, Parallax se actualiza junto con el resto de tu sistema.

**Ubuntu, Debian, Linux Mint** (Ubuntu 22.04 o Debian 12 y posteriores):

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

**Arch Linux:** aún no hay paquete, así que usa el [AppImage](#linux-appimage). Necesita FUSE 2:

```bash
sudo pacman -S fuse2
```

Para actualizar el AppImage, descarga el nuevo desde la página de Releases.

Los repositorios APT y RPM están firmados con la clave `DB2A DD58 7A04 3936 5354 2FDE 33AC 80B1 6F45 03EE` (Parallax Packages). El archivo de origen de APT la incluye; dnf y zypper la muestran en la primera instalación y te piden confiar en ella.

### Descarga

Ve a la [página de Releases](https://github.com/jbirky/parallax-presentations/releases) y descarga el instalador para tu plataforma:

| Plataforma | Archivo |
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

El paquete se llama `parallax`, así que `sudo apt remove parallax` lo desinstala. Reemplaza el paquete `revealjs-editor` que instalaban las versiones anteriores y conserva tus presentaciones.

### Linux AppImage

```bash
chmod +x Parallax-*.AppImage
./Parallax-*.AppImage
```

::: warning Ubuntu 24.04 y posteriores
La app ejecuta cada página en el sandbox de Chromium, ya que una presentación puede ejecutar el código de su autor. En Ubuntu 24.04 y posteriores, el sandbox necesita un perfil de AppArmor, que el .deb instala y un AppImage no puede instalar, así que ahí el AppImage se detiene al arrancar. Instala el .deb en su lugar.
:::

### macOS

Abre el .dmg y arrastra Parallax a Aplicaciones. La app aún no está firmada con un Apple Developer ID, así que la primera vez que la abras, macOS dirá que no puede comprobar si tiene malware. Haz clic en **Listo**, luego abre **Configuración del Sistema → Privacidad y seguridad**, baja hasta el mensaje sobre Parallax y haz clic en **Abrir de todos modos**. Después se abre con normalidad.

La descarga es para Mac con Apple silicon (M1 y posteriores).

### Windows

Ejecuta el instalador. Aún no está firmado con un certificado de firma de código, así que Windows SmartScreen puede avisar que no reconoce la app: haz clic en **Más información** y luego en **Ejecutar de todas formas**.

::: tip
En el primer arranque, la app de escritorio abre la ventana del editor y un servidor local en el puerto 3002. También puedes abrir el editor desde un navegador en `http://localhost:3002`.
:::

---

## Opción 3: Node.js desde el código fuente

Para desarrolladores o cualquiera que quiera personalizar el editor.

### Requisitos previos

- Node.js 22 y npm

### Pasos

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
npm install
```

### Modo de desarrollo (recarga en caliente)

```bash
npm run dev
```

Abre el editor en `http://localhost:5173` con Vite HMR.

### Modo de producción

```bash
npm run build
npm start
```

Sirve la app compilada en `http://localhost:3002`, solo para esta computadora. Para abrirla a tu red, define `PARALLAX_HOST=0.0.0.0` y `PARALLAX_ALLOWED_HOSTS` con los nombres o direcciones que usará la gente (por ejemplo `localhost,192.168.1.20`), sabiendo que cualquiera que pueda llegar a ella puede hacer cualquier cosa ahí.

### Persistencia de datos

Las presentaciones se guardan en `server/data/` y los archivos subidos en `server/uploads/`.

::: warning
Si lo ejecutas desde el código fuente, asegúrate de hacer copias de seguridad de `server/data/` y `server/uploads/`. Ninguna de las dos carpetas está bajo control de git.
:::
