---
source: a1524ba1be90
---

# Установка и размещение на своём сервере

Parallax можно запустить в Docker, как настольное приложение или прямо из исходного кода с помощью Node.js.

## Вариант 1: Docker (рекомендуется)

Docker — самый простой способ запустить Parallax как постоянно работающий сервер.

### Что нужно

- Установленные [Docker](https://docs.docker.com/get-docker/) и Docker Compose

### Шаги

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
docker compose up -d
```

Затем откройте в браузере **http://localhost:3002**.

Открыть редактор можно только с этого компьютера, потому что на своём сервере в нём нет входа в аккаунт: любой, у кого есть к нему доступ, может читать и изменять все презентации, а также пользоваться подключёнными вами аккаунтами GitHub и Zotero. Если вы всё же хотите открыть его для своей сети, внесите изменения в `docker-compose.yml`:

1. Замените `"127.0.0.1:3002:3002"` на `"3002:3002"`.
2. Раскомментируйте строки `environment` под ним и перечислите в `PARALLAX_ALLOWED_HOSTS` имена или адреса, которые люди будут вводить, чтобы открыть редактор (например, `localhost,192.168.1.20`). Сервер отклоняет любые другие имена, поэтому другие сайты не смогут обратиться к нему через ваш браузер.

### Полезные команды Docker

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

### Хранение данных

| Путь внутри контейнера | Том Docker | Что хранит |
|---|---|---|
| `/app/server/data` | `parallax-selfhosted-data` | Презентации, шаблоны, историю версий и настройки |
| `/app/server/uploads` | `parallax-selfhosted-uploads` | Загруженные изображения, видео и другие файлы |

Тома сохраняются, когда вы останавливаете или пересобираете контейнер, в том числе командой `docker compose down`, но `docker compose down -v` удаляет их.

---

## Вариант 2: настольное приложение (Electron)

Настольное приложение объединяет редактор и сервер в одну самостоятельную программу — Docker и Node.js не нужны.

### Linux: установка через менеджер пакетов

При такой установке Parallax обновляется вместе с остальной системой.

**Ubuntu, Debian, Linux Mint** (Ubuntu 22.04 или Debian 12 и новее):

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

**Arch Linux:** пакета пока нет, поэтому используйте [AppImage](#linux-appimage). Для него нужен FUSE 2:

```bash
sudo pacman -S fuse2
```

Чтобы обновить AppImage, скачайте новую версию со страницы Releases.

Репозитории APT и RPM подписаны ключом `DB2A DD58 7A04 3936 5354 2FDE 33AC 80B1 6F45 03EE` (Parallax Packages). В файле источника APT он уже есть; dnf и zypper покажут его при первой установке и попросят подтвердить доверие к нему.

### Скачивание

Перейдите на [страницу Releases](https://github.com/jbirky/parallax-presentations/releases) и скачайте установщик для своей платформы:

| Платформа | Файл |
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

Пакет называется `parallax`, поэтому удалить его можно командой `sudo apt remove parallax`. Он заменяет пакет `revealjs-editor`, который устанавливали прежние версии, и сохраняет ваши презентации.

### Linux AppImage

```bash
chmod +x Parallax-*.AppImage
./Parallax-*.AppImage
```

::: warning Ubuntu 24.04 и новее
Приложение запускает каждую страницу в песочнице Chromium, поскольку презентация может выполнять код своего автора. В Ubuntu 24.04 и новее песочнице нужен профиль AppArmor: пакет .deb его устанавливает, а AppImage не может, поэтому там AppImage останавливается при запуске. Установите вместо него .deb.
:::

### macOS

Откройте файл .dmg и перетащите Parallax в папку «Программы». Приложение пока не подписано Apple Developer ID, поэтому при первом запуске macOS сообщит, что не может проверить его на вредоносное ПО. Нажмите **Готово**, затем откройте **Системные настройки → Конфиденциальность и безопасность**, прокрутите вниз до сообщения о Parallax и нажмите **Всё равно открыть**. После этого приложение будет открываться как обычно.

Эта версия предназначена для компьютеров Mac с Apple silicon (M1 и новее).

### Windows

Запустите установщик. Он пока не подписан сертификатом подписи кода, поэтому Windows SmartScreen может предупредить, что не распознаёт приложение: нажмите **Подробнее**, затем **Выполнить в любом случае**.

::: tip
При первом запуске настольное приложение открывает окно редактора и запускает локальный сервер на порту 3002. Редактор также можно открыть в браузере по адресу `http://localhost:3002`.
:::

---

## Вариант 3: Node.js из исходного кода

Для разработчиков и тех, кто хочет изменить редактор под себя.

### Что нужно

- Node.js 22 и npm

### Шаги

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
npm install
```

### Режим разработки (горячая перезагрузка)

```bash
npm run dev
```

Открывает редактор по адресу `http://localhost:5173` с Vite HMR.

### Рабочий режим

```bash
npm run build
npm start
```

Запускает собранное приложение по адресу `http://localhost:3002` только для этого компьютера. Чтобы открыть его для своей сети, задайте `PARALLAX_HOST=0.0.0.0`, а в `PARALLAX_ALLOWED_HOSTS` укажите имена или адреса, которые будут использовать люди (например, `localhost,192.168.1.20`). Учтите, что любой, у кого есть к нему доступ, сможет делать в нём что угодно.

### Хранение данных

Презентации сохраняются в `server/data/`, а загруженные файлы — в `server/uploads/`.

::: warning
При запуске из исходного кода обязательно делайте резервные копии `server/data/` и `server/uploads/`. Ни одна из этих папок не отслеживается git.
:::
