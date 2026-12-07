---
source: a1524ba1be90
---

# 설치 및 자체 호스팅

Parallax는 Docker, 데스크톱 앱 또는 Node.js로 소스에서 직접 실행할 수 있습니다.

## 방법 1: Docker(권장)

Parallax를 상시 실행되는 서버로 운영하려면 Docker가 가장 쉽습니다.

### 사전 요구 사항

- [Docker](https://docs.docker.com/get-docker/) 및 Docker Compose 설치

### 단계

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
docker compose up -d
```

그런 다음 브라우저에서 **http://localhost:3002**를 엽니다.

자체 호스팅 편집기에는 로그인 기능이 없으므로 이 컴퓨터에서만 열 수 있습니다. 편집기에 접속할 수 있는 사람은 누구나 모든 프레젠테이션을 읽고 변경할 수 있으며, 연결해 둔 GitHub 및 Zotero 계정도 사용할 수 있습니다. 그래도 네트워크에 공개하려면 `docker-compose.yml`에서 다음과 같이 합니다.

1. `"127.0.0.1:3002:3002"`를 `"3002:3002"`로 바꿉니다.
2. 그 아래의 `environment` 줄 주석을 해제하고, 사람들이 접속할 때 입력할 이름이나 주소를 `PARALLAX_ALLOWED_HOSTS`에 나열합니다(예: `localhost,192.168.1.20`). 서버는 그 밖의 이름을 모두 거부하므로, 다른 웹사이트가 브라우저를 통해 서버에 접근할 수 없습니다.

### 유용한 Docker 명령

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

### 데이터 보존

| 컨테이너 내부 경로 | Docker 볼륨 | 저장 내용 |
|---|---|---|
| `/app/server/data` | `parallax-selfhosted-data` | 프레젠테이션, 템플릿, 버전 기록 및 설정 |
| `/app/server/uploads` | `parallax-selfhosted-uploads` | 업로드한 이미지, 동영상 및 기타 파일 |

볼륨은 컨테이너를 중지하거나 다시 빌드해도 유지되며 `docker compose down`을 실행해도 마찬가지입니다. 하지만 `docker compose down -v`를 실행하면 삭제됩니다.

---

## 방법 2: 데스크톱 앱(Electron)

데스크톱 앱은 편집기와 서버를 하나의 독립 실행형 애플리케이션으로 묶은 것으로, Docker나 Node.js가 필요 없습니다.

### Linux: 패키지 관리자로 설치

이 방법으로 설치하면 Parallax가 시스템의 다른 패키지와 함께 업데이트됩니다.

**Ubuntu, Debian, Linux Mint**(Ubuntu 22.04 또는 Debian 12 이상):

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

**Arch Linux:** 아직 패키지가 없으므로 [AppImage](#linux-appimage)를 사용하세요. FUSE 2가 필요합니다.

```bash
sudo pacman -S fuse2
```

AppImage를 업데이트하려면 Releases 페이지에서 새 버전을 다운로드하세요.

APT 및 RPM 저장소는 `DB2A DD58 7A04 3936 5354 2FDE 33AC 80B1 6F45 03EE`(Parallax Packages) 키로 서명되어 있습니다. APT 소스 파일에는 이 키가 포함되어 있으며, dnf와 zypper는 처음 설치할 때 키를 표시하고 신뢰할지 묻습니다.

### 다운로드

[Releases 페이지](https://github.com/jbirky/parallax-presentations/releases)로 이동하여 사용 중인 플랫폼용 설치 프로그램을 다운로드합니다.

| 플랫폼 | 파일 |
|---|---|
| Linux(Debian/Ubuntu) | `parallax_x.x.x_amd64.deb` |
| Linux(Fedora/openSUSE) | `parallax-x.x.x.x86_64.rpm` |
| Linux(AppImage) | `Parallax-x.x.x-x86_64.AppImage` |
| macOS(Apple silicon) | `Parallax-x.x.x-arm64.dmg` |
| Windows | `Parallax.Setup.x.x.x.exe` |

### Linux .deb

```bash
sudo apt install ./parallax_*.deb
# Then launch from your application menu or run:
parallax
```

패키지 이름은 `parallax`이므로 `sudo apt remove parallax`로 제거할 수 있습니다. 이 패키지는 이전 버전에서 설치되던 `revealjs-editor` 패키지를 대체하며, 기존 프레젠테이션은 그대로 유지됩니다.

### Linux AppImage

```bash
chmod +x Parallax-*.AppImage
./Parallax-*.AppImage
```

::: warning Ubuntu 24.04 이상
프레젠테이션에서는 작성자의 코드가 실행될 수 있으므로, 앱은 모든 페이지를 Chromium 샌드박스에서 실행합니다. Ubuntu 24.04 이상에서는 샌드박스에 AppArmor 프로필이 필요한데, .deb는 이를 설치하지만 AppImage는 설치할 수 없어서 AppImage가 시작 단계에서 멈춥니다. 대신 .deb를 설치하세요.
:::

### macOS

.dmg 파일을 열고 Parallax를 응용 프로그램 폴더로 드래그합니다. 앱이 아직 Apple Developer ID로 서명되지 않았기 때문에, 처음 열 때 macOS에서 악성 코드가 있는지 확인할 수 없다는 메시지가 표시됩니다. **완료**를 클릭한 다음 **시스템 설정 → 개인정보 보호 및 보안**을 열고, 아래로 스크롤하여 Parallax에 관한 메시지를 찾은 뒤 **그래도 열기**를 클릭합니다. 그 이후로는 정상적으로 열립니다.

다운로드 파일은 Apple silicon(M1 이상)을 탑재한 Mac용입니다.

### Windows

설치 프로그램을 실행합니다. 아직 코드 서명 인증서로 서명되지 않았기 때문에 Windows SmartScreen에서 인식할 수 없는 앱이라는 경고가 표시될 수 있습니다. **추가 정보**를 클릭한 다음 **실행**을 클릭하세요.

::: tip
데스크톱 앱을 처음 실행하면 편집기 창과 함께 포트 3002에서 로컬 서버가 시작됩니다. 브라우저에서 `http://localhost:3002`로 편집기에 접속할 수도 있습니다.
:::

---

## 방법 3: 소스에서 Node.js로 실행

개발자나 편집기를 직접 사용자 지정하려는 분을 위한 방법입니다.

### 사전 요구 사항

- Node.js 22 및 npm

### 단계

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
npm install
```

### 개발 모드(핫 리로드)

```bash
npm run dev
```

Vite HMR이 적용된 편집기가 `http://localhost:5173`에서 열립니다.

### 프로덕션 모드

```bash
npm run build
npm start
```

빌드된 앱을 `http://localhost:3002`에서 이 컴퓨터에만 제공합니다. 네트워크에 공개하려면 `PARALLAX_HOST=0.0.0.0`을 설정하고, `PARALLAX_ALLOWED_HOSTS`에 사람들이 사용할 이름이나 주소를 지정하세요(예: `localhost,192.168.1.20`). 이때 접속할 수 있는 사람은 누구나 앱에서 무엇이든 할 수 있다는 점에 유의하세요.

### 데이터 보존

프레젠테이션은 `server/data/`에, 업로드한 파일은 `server/uploads/`에 저장됩니다.

::: warning
소스에서 실행하는 경우 `server/data/`와 `server/uploads/`를 반드시 백업하세요. 두 폴더 모두 git으로 추적되지 않습니다.
:::
