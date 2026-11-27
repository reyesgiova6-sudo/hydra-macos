# Hydra para macOS

Instalador no oficial, compilado desde el código fuente abierto de
[Hydra Launcher](https://github.com/hydralauncher/hydra) (MIT) en runners macOS
de GitHub Actions.

---

## 1. Elige el archivo de **tu** Mac

| Tu Mac | Archivo |
|---|---|
| Chip **Apple M1 / M2 / M3 / M4** | `Hydra-…-macOS-arm64.dmg` |
| Procesador **Intel** | `Hydra-…-macOS-x64.dmg` |

Para saber cuál tienes: menú  → **Acerca de este Mac**.
Si dice *Chip: Apple M…* → **arm64**. Si dice *Procesador: Intel* → **x64**.

## 2. Instala

1. Abre el `.dmg` que descargaste.
2. Arrastra **Hydra** a la carpeta **Aplicaciones**.
3. **Todavía no lo abras.**

## 3. Quita el bloqueo de macOS (una sola vez)

La app está firmada de forma local (*ad-hoc*), no notarizada por Apple. Por eso
macOS le pone una marca de cuarentena al descargarla. Abre **Terminal**
(Spotlight → escribe `Terminal`) y pega esta línea:

```bash
xattr -cr /Applications/Hydra.app
```

Pulsa Enter. No muestra nada si sale bien.

Ahora sí: abre **Hydra** desde Aplicaciones.

## Si aparece «Hydra está dañada» o «no se puede abrir»

Ejecuta también:

```bash
codesign --force --deep --sign - /Applications/Hydra.app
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

## Aviso legal — build no oficial

Esta es una **compilación no oficial de macOS**, hecha a partir del código fuente
de [Hydra Launcher](https://github.com/hydralauncher/hydra), publicado bajo
licencia **MIT (© 2024 Los Broxas)**. No está afiliada, patrocinada ni aprobada
por Hydralauncher ni por Los Broxas, y no habla en su nombre.

«Hydra» y su logotipo son marcas de sus titulares; la licencia MIT cubre el
código, no las marcas.

Esta build **no incluye ni permite** elusión de DRM, cracks, claves de activación,
juegos con copyright ni evasión de pagos o licencias. Es el mismo código
compilado, con correcciones de plataforma para macOS.

Úsala solo con software que poseas o estés autorizado a usar. Se entrega «tal
cual», sin garantía de ningún tipo. El detalle completo está en `FORK-NOTICE.md`
del repositorio.

Compilado con `electron-builder`.
