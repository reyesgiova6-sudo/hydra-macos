# Hidra para macOS

Instalador **no oficial**, compilado desde el código fuente abierto de
[Hydra Launcher](https://github.com/hydralauncher/hydra) (MIT, © 2024 Los Broxas)
en runners macOS de GitHub Actions.

Hidra es nuestro nombre para esta build. No está afiliada al proyecto original.

---

## 1. Elige el archivo de **tu** Mac

| Tu Mac | Archivo |
|---|---|
| Chip **Apple M1 / M2 / M3 / M4** | `Hidra-…-macOS-arm64.dmg` |
| Procesador **Intel** | `Hidra-…-macOS-x64.dmg` |

Para saber cuál tienes: menú  → **Acerca de este Mac**.
Si dice *Chip: Apple M…* → **arm64**. Si dice *Procesador: Intel* → **x64**.

## 2. Instala

1. Abre el `.dmg` que descargaste.
2. Arrastra **Hidra** a la carpeta **Aplicaciones**.
3. **Todavía no lo abras.**

## 3. Quita el bloqueo de macOS (una sola vez)

La app está firmada de forma local (*ad-hoc*), no notarizada por Apple. Por eso
macOS le pone una marca de cuarentena al descargarla. Abre **Terminal**
(Spotlight → escribe `Terminal`) y pega esta línea:

```bash
xattr -cr /Applications/Hidra.app
```

Pulsa Enter. No muestra nada si sale bien.

Ahora sí: abre **Hidra** desde Aplicaciones.

## Si aparece «Hidra está dañada» o «no se puede abrir»

Ejecuta también:

```bash
codesign --force --deep --sign - /Applications/Hidra.app
```

y vuelve a abrirlo.

---

## Qué funciona y qué no en macOS

Funciona: catálogo, biblioteca, descargas P2P, extracción, carátulas, Steam
import, logros, Hydra Cloud y Classics con emuladores nativos.

**Los juegos de Windows no arrancan solos en Mac.** No existe Proton en macOS.
Para jugarlos hace falta un entorno externo como CrossOver, Whisky o Apple Game
Porting Toolkit.

Capturas de pantalla de juego, tiempo jugado automático y actualizaciones
automáticas están desactivados en esta build.

## Si algo falla

Abre un issue con:

```bash
sw_vers
uname -m
```

y el log de arranque que adjunta el workflow en *Actions → macOS build*.

---

## Créditos

Hidra existe gracias a:

- **Hydra Launcher** — Los Broxas · sitio oficial: https://hydralauncher.gg
  · código: https://github.com/hydralauncher/hydra · licencia MIT (© 2024 Los Broxas)
- **Electron, React, Vite** y el resto del ecosistema de código abierto.
- **libtorrent (Rasterbar)**, **Boost** y **OpenSSL** en el motor torrent.
- **legendary** (GPL-3.0) para Epic Games y **ludusavi** para copias de guardado.
- **7-Zip** para la extracción de archivos.

Si te gusta el proyecto original, apóyalo: https://hydralauncher.gg

## Aviso legal — build no oficial

Esta es una **compilación no oficial de macOS**, hecha a partir del código fuente
de [Hydra Launcher](https://github.com/hydralauncher/hydra), publicado bajo
licencia **MIT (© 2024 Los Broxas)**. No está afiliada, patrocinada ni aprobada
por Hydralauncher ni por Los Broxas, y no habla en su nombre.

«Hydra» y su logotipo son marcas de sus titulares; la licencia MIT cubre el
código, no las marcas. El nombre **Hidra** y el icono de esta build son propios.

Esta build **no incluye ni permite** elusión de DRM, cracks, claves de activación,
juegos con copyright ni evasión de pagos o licencias. Es el mismo código
compilado, con correcciones de plataforma para macOS.

Úsala solo con software que poseas o estés autorizado a usar. Se entrega «tal
cual», sin garantía de ningún tipo. El detalle completo está en `FORK-NOTICE.md`
del repositorio.

Compilado con `electron-builder`.
