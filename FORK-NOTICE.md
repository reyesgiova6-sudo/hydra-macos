# Aviso de fork — no oficial

Este repositorio **no es Hydra Launcher oficial**. Es un fork que parte del
código fuente de [Hydra Launcher](https://github.com/hydralauncher/hydra) para
construir una versión que funcione en macOS, que el proyecto original no publica.

---

## 1. Licencia y atribución (MIT)

Hydra Launcher se distribuye bajo licencia **MIT**:

```
MIT License

Copyright (c) 2024 Los Broxas
```

Esa licencia **exige conservar el aviso de copyright y el texto de permiso** en
todas las copias o partes sustanciales del software. Por eso:

- `LICENSE` se mantiene intacto en la raíz.
- Las cabeceras de copyright de los archivos originales no se eliminan.
- Los cambios propios de este fork se publican bajo la misma licencia MIT.

Cumplir la MIT permite reutilizar y modificar el código. **No** concede derechos
sobre el nombre ni sobre los logos.

## 2. Sin afiliación ni respaldo

Este fork se publica como **Hidra** para no confundirse con el proyecto original.

No está afiliado, patrocinado ni aprobado por Hydralauncher, Los Broxas ni sus
mantenedores. No hablamos en su nombre ni representamos sus intereses.

## 2.1 Créditos y enlaces al proyecto original

- Sitio oficial: **https://hydralauncher.gg**
- Código original: **https://github.com/hydralauncher/hydra**
- Autores: Los Broxas · licencia MIT (© 2024 Los Broxas)

Si el trabajo original te resulta útil, apóyalo directamente.

## 3. Marcas

«Hydra», «Hydra Launcher», su logotipo e iconos son marcas de sus titulares. La
licencia MIT cubre el código, no las marcas.

Por eso esta build se llama **Hidra**, usa un icono propio
(`build/icon-hidra.svg`) y no emplea el logo, las capturas ni los badges del
proyecto original.

**Recomendación antes de distribuir al público:** mantener el nombre propio y el
icono propio, y presentar el proyecto siempre como «basado en Hydra Launcher».

## 4. Qué NO hace y qué NO incluye este fork

Deliberadamente no se añade ninguna capacidad que pudiera considerarse elusión o
facilitación de infracción:

- No rompe DRM, cifrado ni protecciones técnicas de ningún tipo.
- No incluye claves, cracks, parches de activación ni emuladores de licencia.
- No aloja, espeja ni distribuye juegos ni contenido con copyright.
- No evita pagos, suscripciones ni sistemas de licencias de terceros.
- No altera binarios de terceros para saltarse sus restricciones.

El fork se limita a **compilar el código existente para macOS** y a corregir
suposiciones de plataforma (rutas, binarios auxiliares, empaquetado, firma).

## 5. Uso previsto

Herramienta para gestionar y ejecutar software que el usuario **posee o está
autorizado a usar**. Cada usuario es responsable del contenido que añade y de
cumplir la ley de su país.

## 5.1 Dependencia del servicio original

Hidra no tiene backend propio: usa los mismos endpoints públicos que el cliente
oficial (`api.hydralauncher.gg`, `auth.hydralauncher.gg`,
`checkout.hydralauncher.gg`). No se elude ningún control de acceso ni se accede a
datos de otras personas; cada usuario se autentica con su propia cuenta.

Consecuencia honesta: si el proyecto original cambia o bloquea esas peticiones,
las funciones que dependen de él dejan de funcionar en esta build. No es una
copia del servicio, ni un sustituto, ni una forma de saltarse sus límites.

## 6. Componentes de terceros

Este inventario es un punto de partida; **debe verificarse antes de publicar una
build**.

| Componente | Licencia | Cómo se usa |
|---|---|---|
| Hydra Launcher (código base) | MIT (© 2024 Los Broxas) | Código fuente del fork |
| Electron | MIT | Runtime de la app |
| React / React DOM | MIT | Interfaz |
| Vite / electron-vite | MIT | Compilación |
| libtorrent (Rasterbar) | BSD-3-Clause | Motor torrent, compilado en el puente C++ |
| Boost | BSL-1.0 | Dependencia de libtorrent |
| OpenSSL | Apache-2.0 | TLS del motor torrent |
| UnRAR | Licencia UnRAR (restrictiva) | Extracción RAR; el texto viaja en `native/hydra-native/LICENSE-UNRAR` |
| legendary | **GPL-3.0-or-later** | Ejecutable aparte (Epic Games), invocado como proceso externo |
| ludusavi | MIT | Copias de guardado |
| 7-Zip (`binaries/7zz`) | LGPL + restricción unRAR | Extracción de archivos |
| **Highball** (`Resources/highball/highball`) | **GPL-3.0** | Motor de juegos de Windows en Apple Silicon |
| D3DMetal (Game Porting Toolkit) | Licencia de Apple, no redistribuible | Renderer opcional; Highball lo descarga aparte |
| Rust crates | MIT / Apache-2.0 (por crate) | Addon nativo `hydra-native` |

Notas:

- **GPL-3.0 (Highball)**: el binario se distribuye dentro de la app. Por eso el
  repositorio incluye su `LICENSE`, apunta al commit exacto del que se compila
  (`HIGHBALL_COMMIT` en el workflow) y el código fuente está público en
  https://github.com/gauthierpiarrette/highball. Quien redistribuya esta build
  debe mantener esa oferta de código y no relicenciar el conjunto como MIT.
- **D3DMetal** no se redistribuye: es un componente de Apple que Highball
  descarga tras aceptar su licencia.

Notas:

- **GPL-3.0 (legendary)**: se distribuye como programa separado y se invoca por
  proceso. Si se empaqueta, hay que ofrecer su código fuente correspondiente y
  conservar su licencia; no se puede relicenciar como MIT.
- **UnRAR y 7-Zip** tienen restricciones específicas sobre uso del código de
  descompresión; no se puede presentar como software libre propio.

## 7. Checklist antes de publicar una release

- [ ] `LICENSE` presente e intacto.
- [ ] Este `FORK-NOTICE.md` incluido en el repositorio y enlazado desde el README.
- [ ] Nombre e icono propios, o mención explícita de «no oficial» en la app.
- [ ] Sin assets de marca oficiales (logos, capturas promocionales).
- [ ] Inventario de terceros verificado con un escáner (por ejemplo
      `license-checker` o `cargo license`).
- [ ] Si se empaqueta `legendary` (GPL-3.0), publicar la oferta de código fuente.
- [ ] Texto de `LICENSE-UNRAR` incluido junto al binario del addon.
- [ ] Ninguna función de elusión de DRM ni contenido con copyright en el repo.

## 8. Garantías

El software se entrega **«tal cual»**, sin garantía de ningún tipo, tal como
establece la licencia MIT. Nadie garantiza que funcione en tu equipo ni que sea
apto para un fin concreto.
