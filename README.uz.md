# herdr-kit

[English](README.md) · [Русский](README.ru.md) · O‘zbekcha

Bu [KirillSachkov/herdr-kit](https://github.com/KirillSachkov/herdr-kit) loyihasining forki. herdr-kit’ni Kirill Sachkov yaratgan, unga rahmat. Fork qo‘shgan narsa: Windows’da to‘g‘ridan-to‘g‘ri ishlaydi, WSL kerak emas.

## Bu nima

[Herdr](https://herdr.dev) dasturi uchun qulay oyna. Bir vaqtda bir nechta kod agenti bilan ishlaysiz: chapda suhbatlar ro‘yxati, o‘rtada chat (Claude Code, Codex, OpenCode va boshqalar), o‘ngda fayllar, o‘zgarishlar va terminal. Herdr’ning o‘z oynasi joyida qoladi.

## O‘rnatish: bitta prompt

Istalgan agentga (Claude Code, OpenCode, Codex) shuni yozing. Windows, macOS va Linux uchun bir xil:

```text
Install herdr-kit on this computer by following https://raw.githubusercontent.com/wwLinuxx/herdr-kit-wwlinux/main/INSTALL.md
```

## O‘rnatish: qo‘lda

Avval Herdr o‘rnatilgan va kamida bir marta ochilgan bo‘lishi kerak.

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/wwLinuxx/herdr-kit-wwlinux/main/install.ps1 | iex
```

macOS (Apple Silicon) va Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/wwLinuxx/herdr-kit-wwlinux/main/install.sh | sh
```

Shu buyruqning o‘zi yangilaydi ham.

## Ko‘rinishni yoqish va qaytarish

Herdr oynasi ochiq bo‘lsin. Windows:

```powershell
& "$env:LOCALAPPDATA\Programs\herdr-app\herdr-app.exe" do layout.switch --name kit    # qaytarish: --name main
```

macOS va Linux:

```sh
herdr-app do layout.switch --name kit    # qaytarish: --name main
```

## O‘chirish

Windows:

```powershell
& "$env:USERPROFILE\.local\bin\herdr-kitd.exe" remove
```

macOS va Linux:

```sh
~/.local/bin/herdr-kitd remove
```

Suhbatlar ro‘yxati keyingi safar uchun qoladi. Uni ham o‘chirish uchun `remove --all` deb yozing. Agentlarning o‘z sessiyalari o‘chmaydi.

## Windows’da ishlamaydigan narsalar

O‘ng tomonda jonli veb-sahifa va video ochilmaydi, “Install <agent>” bandlarining ko‘pi ishlamaydi, faqat Claude Code sinab ko‘rilgan. To‘liq ro‘yxat: [docs/windows.md](docs/windows.md#what-does-not-work).

Litsenziya: [MIT](LICENSE).
