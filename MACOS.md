# Hidra — Hydra Launcher en macOS · informe de ingeniería inversa y plan de port

> **Hidra** es el nombre de nuestra build para macOS, derivada de
> [Hydra Launcher](https://hydralauncher.gg) (MIT, © 2024 Los Broxas). Nombre e
> icono propios; sin afiliación con el proyecto original. Detalle legal en
> [FORK-NOTICE.md](FORK-NOTICE.md).

> **Objetivo:** ejecutar Hydra Launcher (4.4.1, MIT) en macOS sin disponer de un Mac,
> usando **REA** (`morluto/rea`) como cadena de herramientas de análisis y
> **GitHub Actions** (runners `macos-15` / `macos-15-intel`) como mano de obra.
>
> **Estado:** pipeline de compilación escrito y validado sintácticamente.
> Falta ejecutarlo (los tiempos de libtorrent son de 30–90 min por arquitectura).

---

## Base legal de este fork

Este trabajo parte del código de **Hydra Launcher** (MIT, © 2024 Los Broxas) para
construir nuestra propia build para macOS, una plataforma que el proyecto
original no publica. Cumplimos la MIT conservando `LICENSE` y los avisos de
copyright, y publicamos nuestros cambios bajo la misma licencia. **No hay
afiliación** con el proyecto original.

El fork no añade ninguna capacidad de elusión: no rompe DRM, no incluye claves,
cracks ni contenido con copyright, y no evita pagos ni licencias. Solo corrige
suposiciones de plataforma (rutas, binarios auxiliares, empaquetado y firma).

Antes de distribuir públicamente hay que revisar **[FORK-NOTICE.md](FORK-NOTICE.md)**:
inventario de terceros (`legendary` es GPL-3.0, UnRAR y 7-Zip tienen
restricciones), la recomendación de no usar el nombre ni el logo oficiales, y la
lista de comprobación.

---

## 0. Resumen ejecutivo

El port a macOS **no está en cero**. El upstream ya dejó el andamiaje puesto y sin
probar. De las tres piezas que faltan, ninguna es de reescritura: son dos de
empaquetado y una de firma.

| # | Bloqueo | Dónde | Coste |
|---|---|---|---|
| **B1** | No existe puente libtorrent prebuilt para `*-osx` | `native/torrent-bridge/prebuilt/` solo tiene `x64-linux` y `x64-windows-static` | Alto en tiempo (compila Boost+OpenSSL+libtorrent con vcpkg), nulo en código |
| **B2** | Rutas de código con supuestos Windows | 316 menciones a `win32` frente a 49 a `"darwin"` en `src/` | Medio, localizado |
| **B3** | Sin firma ni notarización | `electron-builder.yml` → `mac.notarize: false`, `CSC` ausente | Medio; bloquea auto-update y primera apertura |

Números del análisis estático sobre `src/`:

```
win32                    316
"linux"                  294
"darwin"                  49
".exe"                  1051
winreg                     3
sound-play                 8
png-to-ico                 4
```

La desproporción `win32` (316) vs `"darwin"` (49) es el verdadero trabajo del port,
no la compilación.

---

## 1. Cómo está construido Hydra

No es "una app de Electron" sin más. Son **cinco** artefactos que se empaquetan juntos:

| Capa | Tecnología | Ruta | Qué hace |
|---|---|---|---|
| Renderer | React 18 + Redux + Vite | `src/renderer/` | UI |
| Main | Electron 41 + TypeScript | `src/main/` | Procesos, descargas, biblioteca, IPC |
| Preload | `@electron-toolkit/preload` | `src/preload/` | Puente IPC |
| Addon nativo | **Rust** (`hydra-native`) | `native/hydra-native/` | UnRAR, capturas, ventanas |
| Puente torrent | **C++ + libtorrent** vía vcpkg/CMake | `native/torrent-bridge/` | Motor P2P |
| Helpers externos | Binarios descargados en `postinstall` | `legendary/`, `ludusavi/`, `binaries/7zz*` | Epic Games, guardado en nube, extracción 7-Zip |

El `postinstall` (`package.json:23`) encadena: `build:native` → `install-app-deps` →
`scripts/postinstall.cjs` (ludusavi) → `prepare:legendary` (binario de Epic).

---

## 2. Método

`REA` quedó instalado y verificado en local:

```
rea --version              → 6.10.1
rea mcp doctor             → healthy: true
                              tools: 263 expected / 263 observed
                              protocol: 2025-11-25
```

REA aporta dos cosas aquí:

1. **`analyze-javascript-application`** — reconstrucción estática de fronteras Electron
   (main/preload/renderer, IPC y módulos), sin Hopper ni Ghidra, así que corre en Windows.
2. **`native_*` / `apple_*`** — cuando el objetivo sea un binario Mach-O real
   (p. ej. inspeccionar el `.app` resultante o el `legendary` de macOS), REA tiene
   `NativeMacOSProvider`, lector Mach-O, `dyld`, `codesign`, `lipo` y trazador LLDB.
   Nada de eso se puede ejecutar desde Windows; es material para un runner macOS.

El análisis de este informe combina: lectura del árbol real, `grep` estructurado y
contraste con los scripts de empaquetado.

### 2.1 Resultado del análisis estático de REA

`rea analyze-javascript-application ./hydra-launcher` completó el inventario de
todo el árbol:

| Métrica | Valor |
|---|---|
| Archivos relevantes | 2.531 |
| Archivos JS/TS parseados | 2.470 |
| Texto leído | 17,3 MB |
| Nodos AST visitados | 1.727.976 |
| Hallazgos | 32.480 |
| **Fallos de parseo** | **0** |
| Fuentes examinadas completas / limitadas / no examinadas | 2.460 / 10 / 0 |

Frontera Electron medida:

| Métrica | Valor |
|---|---|
| `BrowserWindow` creadas | 2 |
| Preload entrypoints | 1 |
| Operaciones IPC | 44 |
| Canales IPC literales | 43 |
| Canales IPC dinámicos | 1 |
| Handlers en `main` | 44 |
| Validaciones de `sender` observadas | 7 |
| Registros de protocolo | 6 |
| `contextBridge` detectado | 0 (usa `@electron-toolkit/preload`) |
| Semántica Electron | `partial` |

Lectura para el port: **la superficie IPC está entera en `main`, con 44 handlers y
43 canales literales**. Ningún canal es específico de Windows, así que el port a
macOS **no necesita añadir IPC**: solo cambiar lo que cada handler hace cuando
toca el sistema operativo. Eso confirma que el coste está en `src/main`, no en el
renderer ni en el contrato entre procesos.


---

## 3. Lo que **ya** funciona en macOS (con evidencia)

| Pieza | Evidencia | Comentario |
|---|---|---|
| Sección `mac` completa en el empaquetador | `electron-builder.yml` → `mac:`, `dmg:` | entitlements, `NSCameraUsageDescription`, etc. |
| Icono de app | `build/icon.icns` | listo |
| Entitlements | `build/entitlements.mac.plist`, `build/entitlements.legendary.mac.plist` | incluye el específico de PyInstaller para `legendary` |
| Hook de firma para el helper | `scripts/legendary-mac-sign.cjs` | y **no falla si no hay certificado** (devuelve temprano) |
| 7-Zip para macOS | `binaries/7zz` (5,8 MB) | ya en el repo |
| Selección del binario 7-Zip por SO | `src/main/services/7zip.ts:10-12` | `darwin → 7zz` |
| `legendary` para macOS | `src/shared/legendary-manifest.json` → `darwin.x64` y `darwin.arm64` | URL + sha256 reales |
| `ludusavi` para macOS | `scripts/postinstall.cjs` → `ludusavi-...-mac.tar.gz` | descarga y `chmod 755` |
| Addon Rust como `.dylib` | `scripts/build-native-addon.cjs` → `darwin: libhydra_native.dylib` | |
| Compilación del puente torrent | `scripts/build-torrent-bridge.cjs` → `darwin: "osx"` | triplets `x64-osx` / `arm64-osx` |
| Ruta de Steam en macOS | `src/main/services/steam.ts:38-45` | `~/Library/Application Support/Steam` |
| Emuladores `.app` de macOS | `src/main/services/emulators/macos-app-bundle.ts` | Classics ya entiende bundles |
| Gestión de ventanas | `src/main/services/window-manager.ts:1585` | rama `darwin` presente |
| RPATH del puente torrent | `native/torrent-bridge/CMakeLists.txt:16-17` | `if(APPLE)` → `INSTALL_RPATH "@loader_path"` |
| Auto-instalación de updates | `src/main/services/update-manager.ts:25` | desactivada a propósito en macOS |

Conclusión: alguien ya escribió el camino de macOS y **nunca lo ejecutó en CI**
(`.github/workflows/build.yml` solo tiene `windows-2022` y `ubuntu-latest`).

---

## 4. Los tres bloqueos

### B1 — No hay puente libtorrent prebuilt para macOS

`scripts/torrent-bridge-prebuilt.cjs` busca un bundle en
`native/torrent-bridge/prebuilt/<triplet>/` y solo encuentra:

```
x64-linux
x64-windows-static
```

En macOS `getBundleProblem()` devuelve *"there is no prebuilt torrent bridge for
arm64-osx"* y el `postinstall` cae a compilar libtorrent + Boost + OpenSSL + WebRTC
desde vcpkg. Funciona, pero cuesta **30–90 minutos por arquitectura** y necesita
`cmake`, `ninja`, `pkg-config`, `autoconf`, `automake`, `libtool`.

**Solución (ya implementada en el workflow):** un job que corre
`node scripts/torrent-bridge-prebuilt.cjs update` en `macos-15` y sube
`native/torrent-bridge/prebuilt/arm64-osx` como artefacto. Al commitearlo, cualquier
`yarn install` posterior en Mac pasa a ser una copia de archivos.

> Nota importante: `verify()` de ese script falla si **cualquier** bundle está
> desactualizado. Al añadir `arm64-osx` hay que commitear también `x64-osx`, o
> el job `verify` del repo se pondrá rojo.

### B2 — Código con supuestos Windows

Los puntos que rompen funcionalidad (no el arranque) en macOS:

| Archivo:línea | Efecto en macOS |
|---|---|
| `src/main/services/native-addon.ts:554-556` | `getWindowsForegroundWindow()` devuelve `null` |
| `src/main/services/screenshots/foreground-game.ts:211` | sin ventana en primer plano → **no hay seguimiento de tiempo jugado ni detección de juego activo** |
| `src/main/services/screenshots/index.ts:127` | capturas solo `win32`/`linux` → **capturas deshabilitadas** |
| `src/main/helpers/installer-target-directories.ts:143` | `[]` en macOS → **no detecta juegos instalados por un instalador** (corregido, ver §7) |
| `src/main/services/game-files-manager.ts:1236` | escaneo de archivos de juego limitado a `win32`/`linux` |
| `src/main/services/windows-window-bounds.ts:14,31` | sin geometría de ventana |
| `src/main/services/epic/*` | `windows-process-job`, `winreg`, rutas `C:\` |
| `src/main/main.ts:249` | `CommonRedistManager` (DirectX/VCRedist) solo Windows — inocuo, se salta |

Ninguno de estos impide arrancar. Todos degradan funciones.

### B3 — Firma, notarización y actualizaciones

- `electron-builder.yml` → `mac.notarize: false`.
- Sin `CSC_LINK`/`APPLE_ID`, el `.app` sale sin firmar. En Apple Silicon un bundle
  sin firma **no se ejecuta**: macOS lo mata al lanzar.
- `enableEmbeddedAsarIntegrityValidation: true` (fuse) necesita firma para validarse.
- `electron-updater` en macOS usa Squirrel.Mac y **rechaza** actualizaciones si la
  firma del bundle nuevo no coincide con la del instalado. Por eso
  `update-manager.ts:25` desactiva la auto-instalación en macOS.

Camino sin cuenta de desarrollador (Apple Developer Program, 99 USD/año):
firma **ad-hoc** (`codesign --sign -`) + el usuario quita el atributo de cuarentena.
Suficiente para uso propio y para el pipeline; insuficiente para distribución pública.

---

## 5. Alcance real: qué podrás hacer en un Mac

Sin adornos, porque aquí se decide si el proyecto sirve:

**Funcionará**
- Catálogo, búsqueda, reseñas, perfiles, logros (servicios HTTP).
- **Descargas P2P** completas (libtorrent compila nativo).
- Extracción automática con `7zz`.
- Biblioteca, colecciones, carátulas, SteamGridDB.
- Importar biblioteca de Steam (`~/Library/Application Support/Steam`).
- **Hydra Classics**: emuladores nativos `.app` (Dolphin, PPSSPP, DuckStation…).
- Hydra Cloud (guardados) — es HTTP.

**Funcionará a medias**
- **Epic Games**: `legendary` tiene binario macOS firmado por el upstream, pero los
  juegos de Epic son Windows; instalarlos en Mac no sirve sin Wine.
- Hidra de escritorio: `create-desktop-shortcuts` soporta macOS, pero apunta a `.exe`.

**No funcionará (o requiere trabajo adicional)**
- **Lanzar juegos de Windows** (la mayoría del catálogo). No existe Proton en macOS.
  Alternativas externas: CrossOver, Whisky, o Apple Game Porting Toolkit. Hydra
  tendría que aprender a invocarlas.
- **Capturas de pantalla** de juego (`screenshots/index.ts:127`).
- **Tiempo jugado / detección de juego activo** (depende del addon Windows).
- **Auto-update** (B3).
- **Wine/Proton/umu, Winetricks, GameMode, MangoHud**: son rutas Linux.

Esto es una propiedad del producto, no del port: Hydra es un lanzador de juegos de PC.
El port entrega **la app funcionando en Mac**; jugar títulos de Windows en Mac es un
problema aparte que ni el upstream resuelve.

---

## 6. Compilar sin Mac — el pipeline

Archivo: `.github/workflows/macos-build.yml` (validado como YAML).

```
jobs:
  package                        macos-15 (arm64) + macos-15-intel (x64)
  smoke                          monta el DMG y arranca la app 20 s
  publish-torrent-bridge-prebuilt  (solo manual) regenera el bundle
```

Secuencia real de `package`:

1. `actions/setup-node` con **22.21.0** (la misma versión que el CI del upstream) + caché de yarn.
2. `dtolnay/rust-toolchain@stable`.
3. `brew install cmake ninja pkg-config autoconf automake libtool`.
4. `actions/cache` sobre `.cache/hydra` (árbol vcpkg instalado) y
   `native/hydra-native/target` (Cargo), con clave derivada de `vcpkg.json`,
   `CMakeLists.txt`, `build-torrent-bridge.cjs` y `Cargo.lock`.
5. `yarn install --frozen-lockfile` → dispara `postinstall` completo.
6. Verificación explícita de que existen `hydra-native.node`, `torrent-dependencies.json`,
   `legendary/darwin/<arch>/legendary` y `ludusavi/ludusavi`, y de que el addon **carga
   bajo Electron** (`ELECTRON_RUN_AS_NODE=1`). Esta es la puerta que atrapa
   incompatibilidades de ABI.
7. `yarn electron-vite build` y `yarn typecheck`.
8. `electron-builder --mac --<arch> --dir` → `.app`.
9. Firma **ad-hoc** con `build/entitlements.mac.plist` y `codesign --verify --deep --strict`.
10. `electron-builder --mac dmg zip --prepackaged <app>` → instaladores.
11. Monta el DMG y **verifica la firma del `.app` dentro del DMG**.

Artefactos: `hydra-macos-arm64` y `hydra-macos-x64` (`.dmg`, `.zip`, `*.yml`, `*.blockmap`).

Tiempos esperados: **60–120 min** por arquitectura la primera vez (libtorrent);
**8–15 min** con la caché caliente.

### Cómo lanzarlo

```bash
git checkout -b macos
git add .github/workflows/macos-build.yml
git commit -m "ci: build Hydra for macOS on Apple runners"
git push -u origin macos
```

Luego, en GitHub → **Actions → macOS build → Run workflow**. Para regenerar el puente:

```bash
# descarga el artefacto torrent-bridge-prebuilt-arm64-osx y colócalo en
native/torrent-bridge/prebuilt/arm64-osx/
```

---

## 7. Cambio de código incluido

`src/main/helpers/installer-target-directories.ts`

Antes, macOS devolvía `[]`: tras ejecutar un instalador, Hydra no encontraba el juego.

```diff
-  if (process.platform === "linux") {
+  // Wine prefixes are not a Linux-only layout: Wine and its macOS front ends
+  // (CrossOver, Whisky, Game Porting Toolkit wrappers) all create drive_c.
+  if (process.platform === "linux" || process.platform === "darwin") {
     return getWinePrefixTargetDirectories(winePrefixPath);
   }
```

Motivo: `getWinePrefixTargetDirectories()` ya resuelve `WINEPREFIX` o `~/.wine/drive_c`,
que es exactamente el layout que crean CrossOver/Whisky en macOS. Es el único cambio
de comportamiento que se puede justificar sin poder ejecutar la app.

---

## 8. Cómo instalarlo en un Mac

```bash
# 1. Quitar la cuarentena (build no notarizada)
xattr -cr /Applications/Hydra.app

# 2. Si Gatekeeper sigue bloqueando, firma ad-hoc local
codesign --force --deep --sign - /Applications/Hydra.app

# 3. Abrir
open /Applications/Hydra.app
```

Si el pipeline falla en el paso `smoke`, el log `hydra-macos-<arch>-startup-log`
contiene el stack del proceso principal.

---

## 9. Siguientes pasos, por orden de retorno

1. **Ejecutar el workflow** y leer el resultado. Todo el resto depende de ese dato:
   hoy no sabemos si el `main` arranca en macOS.
2. Commitear los bundles `arm64-osx` y `x64-osx` → instalaciones de 90 min a 2 min.
3. Sustituir el seguimiento de ventana en primer plano por una implementación macOS
   (`NSWorkspace.frontmostApplication` vía el addon Rust) para recuperar tiempo jugado.
4. Capturas en macOS: `ScreenCaptureKit` desde el addon Rust.
5. Si se quiere distribuir: certificado Developer ID + notarización + reactivar
   `autoUpdater` en macOS.
6. Lanzamiento de juegos Windows: integrar Whisky/CrossOver/GPTK como "runtime"
   equivalente a Proton.

---

## Anexo — comandos REA útiles

```bash
# Fronteras Electron del árbol de Hydra (main / preload / renderer, IPC)
rea analyze-javascript-application ./hydra-launcher --json

# Solo los archivos que interesan al port
rea analyze-javascript-application ./hydra-launcher \
  --source-path src/main/main.ts \
  --source-path src/main/services/native-addon.ts \
  --json

# En un runner macOS, sobre el .app empaquetado:
rea analyze-javascript-application "/Applications/Hydra.app/Contents/Resources/app.asar" --json
```
