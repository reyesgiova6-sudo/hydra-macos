# Hidra para macOS

Launcher de juegos, **no oficial**, construido sobre
[Hydra Launcher](https://hydralauncher.gg) (MIT, © 2024 Los Broxas).

---

## Descarga

| Tu Mac | Archivo |
|---|---|
| **Apple Silicon** (M1 · M2 · M3 · M4) | `Hidra-…-macOS-arm64.dmg` |
| **Intel** | `Hidra-…-macOS-x64.dmg` |

Menú  → *Acerca de este Mac* si no sabes cuál tienes.

## Instalar

1. Abre el `.dmg` y arrastra **Hidra** a **Aplicaciones**.
2. En **Terminal**, una sola vez:

```bash
xattr -cr /Applications/Hidra.app
```

3. Abre Hidra.

<details>
<summary>Si dice «Hidra está dañada»</summary>

```bash
codesign --force --deep --sign - /Applications/Hidra.app
```

</details>

La app está firmada *ad-hoc*, no notarizada por Apple. Sin ese comando, macOS
bloquea lo descargado de internet.

## Juegos de Windows

**Apple Silicon**: Hidra incluye **Highball**, un motor gratuito y abierto. Al
pulsar Jugar por primera vez descarga el motor (unos 280 MB, verificado por
SHA-256), prepara un entorno propio y arranca el juego. No hace falta instalar
nada más.

**Intel** o si prefieres otra capa: Hidra detecta **CrossOver** y **Wine** y los
usa automáticamente.

Ningún juego de Windows se convierte en una app nativa: se ejecuta traducido.

## Qué mejora en esta versión

- **Veredicto real por juego.** La ficha consulta la base pública de Highball
  (CC0) y dice si corre en Apple Silicon: *verificado*, *según la comunidad* o
  *no funciona*, con el problema conocido si lo hay.
- **Panel del entorno de Windows.** Antes de jugar ves si el motor está listo y
  si D3DMetal quedó activo, en vez de descubrirlo al pulsar Jugar.
- **D3DMetal habilitado.** Se acepta la licencia de Apple y se fija el renderer
  más rápido; si falla, sigue en el de reserva y lo dice.
- **Renderer según el juego.** Cada título usa el modo que su ficha indica;
  PEAK, por ejemplo, se quedaba en blanco con DXMT y necesita DXVK.
- **Botón «Buscar automáticamente».** Si un juego ya descargado se quedó sin
  ejecutable enlazado, un botón lo detecta sin abrir el explorador de archivos.
- **Permiso de Red local explicado.** macOS ya dice para qué lo usa Hidra.
- **Errores de preparación con nombre.** Si falla la descarga del motor, el
  diálogo dice qué paso falló y no solo que algo falló.

## Qué funciona

- Catálogo, biblioteca, colecciones y carátulas.
- Descargas P2P con cola, pausa y reanudación.
- Extracción automática de repacks.
- Detección automática del ejecutable tras descargar.
- Juegos de Windows en Apple Silicon con Highball incluido (ARM).
- CrossOver y Wine detectados en Intel.
- Aviso de versión nueva y detección de la app activa.

## Qué no funciona todavía

- Capturas de pantalla en juego (requiere ScreenCaptureKit).
- Tiempo jugado automático (la app activa ya se detecta; falta unirlo al contador).
- Actualización sin diálogo (requiere firma Developer ID).
- Juegos con anticheat de kernel: no arrancan en Mac, y eso no lo arregla Hidra.

## Qué viene

1. Tiempo jugado conectado a la detección de app activa.
2. Selector de renderer por juego desde la ficha.
3. Capturas con ScreenCaptureKit, cuando haya un Mac para probarlas.
4. Historial de upstream para poder seguir las versiones de Hydra Launcher.
## Créditos

- **[Hydra Launcher](https://hydralauncher.gg)** — Los Broxas · MIT (© 2024)
- **[Highball](https://github.com/gauthierpiarrette/highball)** — GPL-3.0, motor
  de compatibilidad para Apple Silicon
- **[Wine](https://winehq.org)**, **DXMT**, **DXVK**, y el árbol de CrossOver del
  que beben esos motores
- Electron, React, Vite, libtorrent, Boost, OpenSSL, `legendary` (GPL-3.0),
  `ludusavi`, 7-Zip

## Aviso legal

Build **no oficial**, sin afiliación con Hydralauncher ni con Los Broxas.
«Hydra» y su logotipo son marcas de sus titulares; el nombre **Hidra** y su icono
son propios. No incluye DRM roto, claves, cracks ni juegos: solo compila el
código abierto para macOS. Úsala con software que poseas o estés autorizado a
usar. Se entrega «tal cual», sin garantía.
