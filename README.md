# Norm Studio

V1 — экспериментальный покадровый маскот: 144 кадра, 24 FPS, 6 секунд, три оригинальных lossless WebP-атласа.

- `index.html` — лаборатория с масштабами 64/150/400 px, паузой, скоростью, покадровым просмотром и темой.
- `assets/v1/` — оригинальные атласы и компактный манифест.

## GitHub Pages

Settings → Pages → Deploy from a branch → main → /(root) → Save.

V1 использует единый растровый корпус, движение глаз и наклон вместо настоящего 3D-поворота. Не финальный production-мастер.

## UI library (experimental V1)
Native Web Component, no dependencies. Run through an HTTP server or Pages.
```html
<script type="module" src="./lib/norm-mascot.js"></script>
<norm-mascot size="150"></norm-mascot>
```
Attributes: `size` (16–400 px), `speed` (0.25–3), `paused` (boolean). Methods: `play()`, `pause()`, `seek(frame)` (0–143). Events: `mascot-ready`, `mascot-error`. The assets resolve relative to the module; for production deploy the module and assets together internally. Uses shared atlas preload, visibility-based playback, and reduced-motion preference. The visual V1 asset is unchanged; only idle is available. The three atlases total about 4.1 MB compressed.
- [UI Playground](https://hoseantonio85-art.github.io/norm-mascot/playground.html)
- [Frame Lab](https://hoseantonio85-art.github.io/norm-mascot/)
