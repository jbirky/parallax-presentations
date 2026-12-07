---
source: a1524ba1be90
---

# التثبيت والاستضافة الذاتية

يمكن تشغيل Parallax عبر Docker، أو كتطبيق سطح مكتب، أو مباشرةً من الشيفرة المصدرية باستخدام Node.js.

## الخيار 1: Docker (موصى به)

Docker هو أسهل طريقة لتشغيل Parallax كخادم دائم.

### المتطلبات المسبقة

- تثبيت [Docker](https://docs.docker.com/get-docker/) وDocker Compose

### الخطوات

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
docker compose up -d
```

ثم افتح **http://localhost:3002** في متصفحك.

لا يمكن فتحه إلا من هذا الحاسوب، لأن المحرر المستضاف ذاتيًا لا يتطلب تسجيل الدخول: فأي شخص يمكنه الوصول إليه يستطيع قراءة كل العروض التقديمية وتغييرها، واستخدام حسابَي GitHub وZotero اللذين ربطتهما. لإتاحته على شبكتك رغم ذلك، عدّل ملف `docker-compose.yml` كما يلي:

1. غيّر `"127.0.0.1:3002:3002"` إلى `"3002:3002"`.
2. أزل علامة التعليق عن أسطر `environment` الموجودة تحته، واذكر في `PARALLAX_ALLOWED_HOSTS` الأسماء أو العناوين التي سيكتبها المستخدمون للوصول إليه (مثل `localhost,192.168.1.20`). يرفض الخادم أي اسم آخر، مما يمنع المواقع الأخرى من الوصول إليه عبر متصفحك.

### أوامر Docker مفيدة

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

### استمرارية البيانات

| المسار داخل الحاوية | وحدة تخزين Docker | ما تخزّنه |
|---|---|---|
| `/app/server/data` | `parallax-selfhosted-data` | العروض التقديمية والقوالب وسجل الإصدارات والإعدادات |
| `/app/server/uploads` | `parallax-selfhosted-uploads` | الصور ومقاطع الفيديو والملفات الأخرى المرفوعة |

تُحفظ وحدات التخزين عند إيقاف الحاوية أو إعادة بنائها، بما في ذلك عند استخدام `docker compose down`، لكن الأمر `docker compose down -v` يحذفها.

---

## الخيار 2: تطبيق سطح المكتب (Electron)

يجمع تطبيق سطح المكتب المحرر والخادم في تطبيق مستقل، دون الحاجة إلى Docker أو Node.js.

### Linux: التثبيت باستخدام مدير الحزم

عند التثبيت بهذه الطريقة، يُحدَّث Parallax مع بقية نظامك.

**Ubuntu وDebian وLinux Mint** (Ubuntu 22.04 أو Debian 12 والإصدارات الأحدث):

```bash
sudo curl -fsSLo /etc/apt/sources.list.d/parallax.sources https://pkg.parallax-presentations.com/apt/parallax.sources
sudo apt update
sudo apt install parallax
```

**Fedora وRHEL:**

```bash
sudo curl -fsSLo /etc/yum.repos.d/parallax.repo https://pkg.parallax-presentations.com/rpm/parallax.repo
sudo dnf install parallax
```

**openSUSE:**

```bash
sudo zypper addrepo https://pkg.parallax-presentations.com/rpm/parallax.repo
sudo zypper install parallax
```

**Arch Linux:** لا توجد حزمة بعد، لذا استخدم [AppImage](#linux-appimage). وهو يتطلب FUSE 2:

```bash
sudo pacman -S fuse2
```

لتحديث AppImage، نزّل الإصدار الجديد من صفحة الإصدارات.

مستودعات APT وRPM موقّعة بالمفتاح `DB2A DD58 7A04 3936 5354 2FDE 33AC 80B1 6F45 03EE` (Parallax Packages). يتضمّن ملف مصدر APT هذا المفتاح، أما dnf وzypper فيعرضانه عند التثبيت الأول ويطلبان منك الوثوق به.

### التنزيل

انتقل إلى [صفحة الإصدارات](https://github.com/jbirky/parallax-presentations/releases) ونزّل المثبّت الخاص بنظامك:

| النظام | الملف |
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

اسم الحزمة `parallax`، لذا يمكنك إلغاء تثبيتها بالأمر `sudo apt remove parallax`. وهي تحل محل حزمة `revealjs-editor` التي ثبّتتها الإصدارات السابقة، وتحتفظ بعروضك التقديمية.

### Linux AppImage

```bash
chmod +x Parallax-*.AppImage
./Parallax-*.AppImage
```

::: warning Ubuntu 24.04 والإصدارات الأحدث
يشغّل التطبيق كل صفحة داخل بيئة العزل (sandbox) الخاصة بـ Chromium، لأن العرض التقديمي قد يشغّل شيفرة كتبها مؤلفه. في Ubuntu 24.04 والإصدارات الأحدث، تحتاج بيئة العزل إلى ملف تعريف AppArmor، وهو ما تثبّته حزمة ‎.deb ولا يستطيع AppImage تثبيته، لذا يتوقف AppImage هناك عند بدء التشغيل. ثبّت حزمة ‎.deb بدلًا منه.
:::

### macOS

افتح ملف ‎.dmg واسحب Parallax إلى مجلد التطبيقات. التطبيق غير موقّع بمعرّف Apple Developer ID بعد، لذا يُظهر macOS عند فتحه لأول مرة رسالة تفيد بأنه لا يستطيع التحقق من خلوّه من البرامج الضارة. انقر **تم**، ثم افتح **إعدادات النظام ← الخصوصية والأمن**، ومرّر لأسفل إلى الرسالة المتعلقة بـ Parallax، وانقر **فتح على أي حال**. بعد ذلك يُفتح التطبيق بشكل طبيعي.

هذا التنزيل مخصص لأجهزة Mac المزوّدة بمعالجات Apple silicon (‏M1 والأحدث).

### Windows

شغّل المثبّت. وهو غير موقّع بشهادة توقيع الشيفرة بعد، لذا قد يحذّرك Windows SmartScreen من أنه لا يتعرّف على التطبيق: انقر **مزيد من المعلومات**، ثم **التشغيل على أي حال**.

::: tip
عند التشغيل الأول، يفتح تطبيق سطح المكتب نافذة المحرر وخادمًا محليًا على المنفذ 3002 معًا. يمكنك أيضًا الوصول إلى المحرر من المتصفح عبر `http://localhost:3002`.
:::

---

## الخيار 3: Node.js من الشيفرة المصدرية

للمطوّرين أو لكل من يريد تخصيص المحرر.

### المتطلبات المسبقة

- Node.js 22 وnpm

### الخطوات

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
npm install
```

### وضع التطوير (إعادة التحميل الفوري)

```bash
npm run dev
```

يفتح المحرر على `http://localhost:5173` مع Vite HMR.

### وضع الإنتاج

```bash
npm run build
npm start
```

يقدّم التطبيق المبني على `http://localhost:3002`، لهذا الحاسوب فقط. لإتاحته على شبكتك، اضبط `PARALLAX_HOST=0.0.0.0` واضبط `PARALLAX_ALLOWED_HOSTS` على الأسماء أو العناوين التي سيستخدمها الآخرون (مثل `localhost,192.168.1.20`)، مع العلم أن أي شخص يمكنه الوصول إليه يستطيع فعل أي شيء فيه.

### استمرارية البيانات

تُحفظ العروض التقديمية في `server/data/` والملفات المرفوعة في `server/uploads/`.

::: warning
عند التشغيل من الشيفرة المصدرية، احرص على نسخ `server/data/` و`server/uploads/` احتياطيًا، إذ لا يتتبّع git أيًّا منهما.
:::
