<div align="center">

<img src="build/icon.png" width="128" alt="Hidra" />

<h1>Hidra</h1>

<p><strong>Hydra Launcher para macOS.</strong><br/>
Fork no oficial, compilado y empaquetado en GitHub Actions.</p>

<p>
  <a href="../../releases/latest"><img src="https://img.shields.io/github/v/release/reyesgiova6-sudo/hydra-macos?label=descarga&color=ff7a1a" alt="Última versión" /></a>
  <img src="https://img.shields.io/badge/macOS-arm64%20%7C%20x64-1b2240" alt="macOS arm64 y x64" />
  <a href="../../actions/workflows/macos-build.yml"><img src="https://img.shields.io/github/actions/workflow/status/reyesgiova6-sudo/hydra-macos/macos-build.yml?label=build" alt="Estado del build" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencia-MIT-1b2240" alt="Licencia MIT" /></a>
</p>

<p>
  <a href="../../releases/latest"><strong>⬇ Descargar</strong></a> ·
  <a href="FORK-NOTICE.md">Aviso de fork</a> ·
  <a href="MACOS.md">Informe técnico</a>
</p>

</div>

---

## Qué es esto

[Hydra Launcher](https://hydralauncher.gg) es un launcher de juegos open source
escrito en Electron, React y Rust. **Nunca publicó una build para macOS.**

Hidra es nuestro fork: toma su código (MIT) y lo compila para Mac, corrigiendo
las partes que asumían Windows. No hay binarios de terceros modificados, ni
elusión de DRM, ni contenido con copyright incluido.

## Descargar

| Tu Mac | Archivo |
|---|---|
| Chip **Apple M1 / M2 / M3 / M4** | `Hidra-…-macOS-arm64.dmg` |
| Procesador **Intel** | `Hidra-…-macOS-x64.dmg` |

Si no sabes cuál tienes: menú  → **Acerca de este Mac**.

## Instalar

1. Abre el `.dmg` y arrastra **Hidra** a **Aplicaciones**.
2. Abre **Terminal** y ejecuta una vez:
   ```bash
   xattr -cr /Applications/Hidra.app
   ```
3. Abre Hidra desde Aplicaciones.

> La app está firmada *ad-hoc*, no notarizada por Apple. Ese comando quita la
> marca de cuarentena que macOS pone a lo descargado de internet. Sin él, macOS
> dirá que la app «está dañada».

## Qué funciona

| Función | Estado |
|---|---|
| Catálogo, biblioteca, colecciones, carátulas | ✅ |
| Descargas P2P con cola, pausa y reanudación | ✅ |
| Extracción automática de repacks | ✅ |
| **Detectar el ejecutable solo** tras descargar | ✅ |
| **Lanzar `.exe` con CrossOver o Wine** | ✅ |
| **Aviso de versión nueva** desde GitHub | ✅ |
| **Saber qué app está activa** (app en primer plano) | ✅ nuevo |
| Importar biblioteca de Steam | ✅ |
| Logros, perfiles, Hydra Cloud | ✅ |
| Classics con emuladores nativos | ✅ |

## Qué no funciona (todavía)

| Función | Por qué |
|---|---|
| ❌ Juegos de Windows **sin** capa externa | No existe Proton en macOS; ver abajo |
| ❌ Capturas de pantalla en juego | Requiere ScreenCaptureKit (código nativo) |
| ⏳ Tiempo jugado automático | La app activa ya se detecta; falta conectarlo al contador |
| ❌ Actualización sin diálogo | Requiere firma Developer ID (99 USD/año) |

## Juegos de Windows en Mac

No existe Proton en macOS. Un `.exe` necesita una capa de traducción. Hidra
usa la que encuentre instalada y, si no hay ninguna, te ofrece instalar una.

| Capa | Cómo se consigue | Qué hace Hidra |
|---|---|---|
| **CrossOver** | Compra en codeweavers.com (de pago) | Lanza con `cxstart -- juego.exe` |
| **Whisky** | `brew install --cask whisky` (gratis) | Lo instala **si lo confirmas**; el juego se abre desde Whisky |
| **Wine** | Homebrew deshabilitó `wine-stable` por Gatekeeper | No se ofrece automáticamente |

Al pulsar **Jugar** sin capa instalada aparece un diálogo con tres botones:
**Instalar Whisky**, **Abrir CrossOver** o **Cancelar**. Nada se instala sin tu
confirmación.

> Hidra no puede convertir un juego de Windows en un binario de Mac. Lo que hace
> es quitar la fricción de arrancarlo.
## Compatibilidad antes de descargar

Cada ficha de juego muestra si tiene build nativa para Mac, si es solo para
Windows y qué modos en línea ofrece, leídos del `appdetails` de Steam —sin
peticiones extra y sin inventar datos.

## Actualizaciones

Al arrancar, Hidra consulta la última release de este repositorio y, si hay una
más nueva, ofrece descargarla. **No borra nada**: juegos, ajustes y datos viven
fuera del bundle, en `~/Library/Application Support`.

## Compilar tú mismo

Requisitos: macOS con Xcode Command Line Tools, Node 22, Rust y `brew`.

```bash
yarn install          # compila el puente de libtorrent y el addon Rust
yarn electron-vite build
yarn electron-builder --mac --arm64
```

O deja que lo haga GitHub: **Actions → macOS build → Run workflow**. El pipeline
compila, firma, empaqueta, monta el `.dmg` y comprueba que la app arranca sin
excepciones antes de publicar la release.

## Créditos

Hidra existe gracias a **[Hydra Launcher](https://hydralauncher.gg)**, de Los
Broxas.

- Sitio oficial: **https://hydralauncher.gg**
- Código original: **https://github.com/hydralauncher/hydra**
- Licencia del código base: MIT (© 2024 Los Broxas)

Y al resto de su ecosistema: Electron, React, Vite, libtorrent, Boost, OpenSSL,
Rust, `legendary` (GPL-3.0) y `ludusavi`.

## Aviso legal

Repositorio **no oficial**. Sin afiliación ni respaldo de Hydralauncher ni de Los
Broxas. «Hydra» y su logotipo pertenecen a sus titulares; la licencia MIT cubre
el código, no las marcas. El nombre **Hidra** y este icono son propios.

Esta build no rompe DRM, no incluye claves, cracks ni juegos, y no evita pagos ni
licencias. Úsala solo con software que poseas o estés autorizado a usar.

Lee **[FORK-NOTICE.md](FORK-NOTICE.md)** antes de redistribuir.
