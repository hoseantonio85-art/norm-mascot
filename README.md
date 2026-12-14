# Norm Studio

[Открыть актуальный плейграунд](https://hoseantonio85-art.github.io/norm-mascot/) — V5.3. Главная и `playground.html` открывают актуальную версию; версии выбираются в шапке. На мобильном — одно превью, горизонтальный ряд эмоций, настройки по кнопке. [Сравнение S/M/L](https://hoseantonio85-art.github.io/norm-mascot/emotions-v5.2-compare.html) сохранено. Правила обновлений: [AGENTS.md](AGENTS.md).

**Canonical technical reference:** [Animation contract — identity, sizes, alignment, states and compatibility](ANIMATION_CONTRACT.md). Read it before creating or integrating any new animation.

V1 — экспериментальный покадровый маскот: 144 кадра, 24 FPS, 6 секунд, три оригинальных lossless WebP-атласа.

- `frame-lab.html` — лаборатория с масштабами 64/150/400 px, паузой, скоростью, покадровым просмотром и темой.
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
- [Frame Lab](https://hoseantonio85-art.github.io/norm-mascot/frame-lab.html)

## S preset — small UI mascot

`<norm-mascot preset="s" size="53"></norm-mascot>` displays the 96px sprite in a 53px frame (40px optical silhouette). Set preset before mounting. Default remains L (V1). S defaults to ping-pong; 72 sampled frames, 18 FPS, 7.89s round trip, WebP quality 95, 225,578 bytes in two atlases, alpha preserved. See [standalone S preview](https://hoseantonio85-art.github.io/norm-mascot/small.html). Rebuild using `python scripts/build-small.py` with Pillow 11.3.0. All original V1 assets remain unchanged.

## Hover V2 — opt-in experiment

[Hover Lab (S/M/L)](https://hoseantonio85-art.github.io/norm-mascot/hover.html) · [TO-BE V9](https://hoseantonio85-art.github.io/chat-ui/to-be/?v=9)

The original idle module and original V1/S WebP atlases are unchanged. `lib/norm-hover.js` is an optional layer that uses the actual current raster pose, locally interpolates the original eye pixels, draws the white chevrons and rose cheek glow, and adds a small delighted shimmy. Pointer exit eases back to the exact frozen idle frame before resuming idle. Touch and reduced motion do not trigger automatic hover. Hover uses mouse input only; the Lab has explicit preview buttons.

```js
import {attachHover} from './lib/norm-hover.js';
// Call after mascot-ready. Use a fixed hover target to avoid geometry-induced enter/leave.
const hover = await attachHover(mascot, {target: slot, preset: 's'});
// hover.dispose() when removing the mascot.
```

S = 96 px (existing idle S); M = 160 px (new hover size based on V1 idle); L = 256 px (original V1 idle). Lab export generates 72 frames at 24 FPS from original frame zero in two 6x6 WebP pages per size, plus JSON. Entry 12, hold 48, exit 12. The interactive patch renders frames from the current idle pose instead of loading the fixed-pose exported atlas; this avoids switching between different poses. The export is a browser-generated build, not a precommitted binary asset. Keep the existing production idle integration intact until hover has been visually accepted.

## Layers V3 — isolated experiment

[Open Layers Lab](https://hoseantonio85-art.github.io/norm-mascot/layers.html) · [V3 module](lib/norm-layered-v3.js). Side-by-side V2/V3 comparison at S/M/L; independent SVG eyes, blink, gaze and cheek glow; hover joy; optional experimental right-hand wave; clean-body inspection and WebP/JSON export. Uses the original V1 blink frame as a one-time reconstructed master, builds body-only atlases in the browser, and keeps face registration tied to each body pose. S/L retain the established cell sizes; M is a candidate. The original idle/hover assets and modules are unchanged. V3 is lab-only, not integrated in chat or approved for frontend handoff. Browser playback/visual QA and exported asset weight remain to be verified.

## Layers V4 — original motion, independent face (experiment)

[Open Layers V4](https://hoseantonio85-art.github.io/norm-mascot/layers-v4.html) · [V4 module](lib/norm-layered-v4.js). Unlike V3, V4 retains the original V1 raster pose and frame order for all 144 frames. The near-closed-eye reference is restored once, registered to each original body pose using RGB anchors, then used to repair only local eye patches with boundary-matched color correction. All other decoded source RGB pixels and the alpha channel are verified unchanged during preparation. Independent SVG eyes follow the detected original gaze/eye anchors; hover adds a soft expression transition and small extra motion without replacing the original motion. S uses the exact original S index selection and 18 FPS ping-pong; M/L use V1 144 frames at 24 FPS. M remains experimental. The lab compares V1 and V4 in sync, allows disabling the face and frame inspection, and exports PNG lossless or WebP quality 98 plus metadata. The user-provided 16-pose reference passed local Chromium preparation (16/16 eye pairs, zero changes to alpha or RGB outside the patches); all 144 repository frames are checked by the lab when loaded, not yet independently verified in a browser by the author. No changes to the old components, V1–V3 assets or chat integration. The arm experiment remains in V3.

## Emotions V5 — independent face transitions (candidate)

[Emotion Lab](https://hoseantonio85-art.github.io/norm-mascot/emotions-v5.html) · [module](lib/norm-emotions-v5.js). V4 is visually accepted as the experimental baseline; V5 reuses its body preparation, pose indices, timing and S/M/L dimensions without modifying V4. Candidate expressions: idle, joy with blush, surprise, concern. One continuously interpolated SVG path per eye; interruption blends from the current expression. Manual selection, automatic sequence, slow transitions, freeze pose and light/dark preview. No added body motion in this experiment. Reduced motion uses static pose and instant changes. Browser playback/visual acceptance remain open. No chat or delivered library changes.

## Emotions V5.1 — glow and Magic

[Open V5.1](https://hoseantonio85-art.github.io/norm-mascot/emotions-v5.1.html) · [module](lib/norm-emotions-v5.1.js). Compare original joy with two enlarged native-glow variants, and a one-shot Magic reaction with four-point star eyes and five rising, fading stars. Manual/automatic preview, S/M/L, slow transitions, light/dark. V4 body assets and V5 remain untouched. Candidate for visual QA; no chat integration.

## Emotions V5.2 — selected joy and looping reactions

[Open V5.2](https://hoseantonio85-art.github.io/norm-mascot/emotions-v5.2.html) · [module](lib/norm-emotions-v5.2.js). Mint joy is retained; obsolete blush alternatives removed from V5.2. Magic loops, and a new heart-eye emotion emits repeated radial bursts with fewer/smaller particles below. Original V4 motion and all previous labs remain intact. Candidate for visual review; no chat integration.

## Emotions V5.3 — Sleep

[Open latest playground](https://hoseantonio85-art.github.io/norm-mascot/emotions-v5.3.html) · [compare S/M/L](https://hoseantonio85-art.github.io/norm-mascot/emotions-v5.3-compare.html) · [module](lib/norm-emotions-v5.3.js). Adds closed relaxed eyelids, a gentle light-breathing cycle and rising Z glyphs. Existing V5.2 reactions and all raster assets are retained. Lab-only candidate; browser/visual review pending.

V5.3 also includes **Smile**: a separate growing white smile arc with neutral eyes and smoother, slightly wider eye spacing for Hearts/Magic and Joy/Smile. See the current lab.

## Frontend reactions v1.0

[Integration guide](FRONTEND_REACTIONS.md) · [entry module](lib/norm-reactions.js). Native ESM controller for hover, active thinking, positive feedback and inactivity. Opt-in with background atlas preparation and original idle fallback. Integration candidate, not a production performance sign-off.

Build pre-baked reaction assets with `node scripts/bake-reactions.mjs s` (Playwright build dependency, see integration guide). The loader prefers a published prepared atlas, then falls back to background reconstruction.

Prepared S atlas published: 217898 WebP bytes plus 62598 bytes registration. Chromium smoke test passed on actual generated S assets. The prototype uses the controller in both source and published chat-ui branches; actual Pages deployment and device QA remain open.


## Mage sprite experiment — V5.3

[Маг 3D в актуальном плейграунде](https://hoseantonio85-art.github.io/norm-mascot/emotions-v5.3.html?emotion=mage) · [Покадровая лаборатория](https://hoseantonio85-art.github.io/norm-mascot/mage-preview.html). 144 растровых кадра, 24 FPS, 6 секунд, три RGBA WebP-атласа. Фон только белый. Отдельный opt-in режим, не заменяет существующие эмоции или интеграцию в чат. Исходная детализация ячейки ≈313 px; экспорт 256 px, не нативный мастер 1024. Стыки и визуальная идентичность требуют просмотра пользователем.


## Character Animation v0.8 — separate large robot experiment

[Open Santa transformation](https://hoseantonio85-art.github.io/norm-mascot/character-v0.8.html). A separate opt-in illustration track, not a new version of the simplified V5.3 UI mascot. The root and current UI lab remain V5.3; Character is available in the version picker. Four modular states: Robot Idle (4 s, 24 FPS), Robot to Wrap (25 frames, 30 FPS), Wrap to Santa (31 frames, 30 FPS), Santa Idle (looping). 512 px WebP sprites with alpha; the source atlas bytes and playback timing are preserved. Large WebP files are stored in binary parts and joined in memory before decoding. No external dependencies. Source detail is lower than the upscaled 1024 px master. Visual approval of the third module is pending; no chat integration.
