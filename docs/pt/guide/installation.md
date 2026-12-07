---
source: a1524ba1be90
---

# Instalação e hospedagem própria

O Parallax pode ser executado via Docker, como aplicativo para desktop ou diretamente a partir do código-fonte com Node.js.

## Opção 1: Docker (recomendado)

O Docker é a forma mais fácil de executar o Parallax como um servidor permanente.

### Pré-requisitos

- [Docker](https://docs.docker.com/get-docker/) e Docker Compose instalados

### Passos

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
docker compose up -d
```

Depois, abra **http://localhost:3002** no navegador.

Só este computador consegue abri-lo, porque o editor auto-hospedado não tem login: qualquer pessoa que consiga acessá-lo pode ler e alterar todas as apresentações e usar as contas do GitHub e do Zotero que você conectou. Para abri-lo para a sua rede mesmo assim, em `docker-compose.yml`:

1. Troque `"127.0.0.1:3002:3002"` por `"3002:3002"`.
2. Descomente as linhas de `environment` logo abaixo e liste em `PARALLAX_ALLOWED_HOSTS` os nomes ou endereços que as pessoas vão digitar para acessá-lo (por exemplo, `localhost,192.168.1.20`). O servidor recusa qualquer outro nome, o que impede que outros sites o acessem pelo seu navegador.

### Comandos úteis do Docker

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

### Persistência de dados

| Caminho dentro do contêiner | Volume do Docker | O que armazena |
|---|---|---|
| `/app/server/data` | `parallax-selfhosted-data` | Apresentações, modelos, histórico de versões e configurações |
| `/app/server/uploads` | `parallax-selfhosted-uploads` | Imagens, vídeos e outros arquivos enviados |

Os volumes são mantidos quando você para ou recompila o contêiner, inclusive com `docker compose down`, mas `docker compose down -v` os exclui.

---

## Opção 2: Aplicativo para desktop (Electron)

O aplicativo para desktop reúne o editor e o servidor em um aplicativo independente — sem precisar de Docker nem Node.js.

### Linux: instalar com o gerenciador de pacotes

Instalado dessa forma, o Parallax é atualizado junto com o resto do sistema.

**Ubuntu, Debian, Linux Mint** (Ubuntu 22.04 ou Debian 12 e posteriores):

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

**Arch Linux:** ainda não há pacote, então use o [AppImage](#linux-appimage). Ele precisa do FUSE 2:

```bash
sudo pacman -S fuse2
```

Para atualizar o AppImage, baixe o novo na página de Releases.

Os repositórios APT e RPM são assinados com a chave `DB2A DD58 7A04 3936 5354 2FDE 33AC 80B1 6F45 03EE` (Parallax Packages). O arquivo de origem do APT já a inclui; o dnf e o zypper a mostram na primeira instalação e pedem que você confie nela.

### Download

Acesse a [página de Releases](https://github.com/jbirky/parallax-presentations/releases) e baixe o instalador para a sua plataforma:

| Plataforma | Arquivo |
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

O pacote se chama `parallax`, então `sudo apt remove parallax` o desinstala. Ele substitui o pacote `revealjs-editor` que versões anteriores instalavam e mantém suas apresentações.

### Linux AppImage

```bash
chmod +x Parallax-*.AppImage
./Parallax-*.AppImage
```

::: warning Ubuntu 24.04 e posteriores
O aplicativo executa todas as páginas no sandbox do Chromium, já que uma apresentação pode executar código do autor. No Ubuntu 24.04 e posteriores, o sandbox precisa de um perfil do AppArmor, que o .deb instala e um AppImage não consegue instalar; por isso, nesses sistemas o AppImage para na inicialização. Instale o .deb.
:::

### macOS

Abra o .dmg e arraste o Parallax para Aplicativos. O aplicativo ainda não é assinado com um Apple Developer ID, então na primeira vez que você o abrir o macOS dirá que não consegue verificá-lo quanto a malware. Clique em **Concluído**, depois abra **Ajustes do Sistema → Privacidade e Segurança**, role até a mensagem sobre o Parallax e clique em **Abrir Mesmo Assim**. Depois disso, ele abre normalmente.

O download é para Macs com Apple silicon (M1 e posteriores).

### Windows

Execute o instalador. Ele ainda não é assinado com um certificado de assinatura de código, então o Windows SmartScreen pode avisar que não reconhece o aplicativo: clique em **Mais informações** e depois em **Executar assim mesmo**.

::: tip
Na primeira execução, o aplicativo para desktop abre a janela do editor e um servidor local na porta 3002. Você também pode acessar o editor pelo navegador em `http://localhost:3002`.
:::

---

## Opção 3: Node.js a partir do código-fonte

Para desenvolvedores ou para quem quer personalizar o editor.

### Pré-requisitos

- Node.js 22 e npm

### Passos

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
npm install
```

### Modo de desenvolvimento (hot reload)

```bash
npm run dev
```

Abre o editor em `http://localhost:5173` com Vite HMR.

### Modo de produção

```bash
npm run build
npm start
```

Serve o aplicativo compilado em `http://localhost:3002`, apenas para este computador. Para abri-lo para a sua rede, defina `PARALLAX_HOST=0.0.0.0` e `PARALLAX_ALLOWED_HOSTS` com os nomes ou endereços que as pessoas vão usar (por exemplo, `localhost,192.168.1.20`), sabendo que qualquer pessoa que consiga acessá-lo pode fazer qualquer coisa nele.

### Persistência de dados

As apresentações são salvas em `server/data/` e os envios em `server/uploads/`.

::: warning
Ao executar a partir do código-fonte, faça backup de `server/data/` e `server/uploads/`. Nenhum dos dois é rastreado pelo git.
:::
