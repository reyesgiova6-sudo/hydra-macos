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

## Qué hay en esta versión

- Catálogo, biblioteca, colecciones y carátulas.
- Descargas P2P con cola, pausa y reanudación.
- Extracción automática de repacks.
- **El ejecutable se detecta solo** tras descargar: no hay que buscarlo a mano.
- Detección de la app activa en macOS.
- Aviso cuando hay una versión nueva.
- Importar biblioteca de Steam, logros y Hydra Cloud.
- Classics con emuladores nativos.

Pendiente: capturas en juego y notarización de Apple.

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
