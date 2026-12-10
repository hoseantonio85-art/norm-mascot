# Norm Reactions v1.0 — frontend integration candidate

Use the single controller `mountNormReactions` (native ESM, no framework or npm dependency). Keep the entire `lib/` and `assets/v1/`, `assets/s/` directory structure when self-hosting. Existing `norm-mascot.js` remains backward compatible. React/Vue adapters can mount on a ref and call destroy during cleanup.

```js
import { mountNormReactions } from './lib/norm-reactions.js';
const norm = mountNormReactions(document.querySelector('#norm'), {
  preset: 's', size: 53, target: document.querySelector('#norm-hit-area'),
  activityTarget: document.querySelector('#chat'),
  sleepAfterMs: 30000, loveDurationMs: 4700
});
norm.setThinking(true); // start actual agent work
norm.setThinking(false); // complete, error, cancel, or change active conversation
norm.like(); // positive reaction added, not removal or dislike
norm.setSize(45); // responsive, preserve the current expression and clock
norm.destroy(); // unmount and remove listeners/timers
```

| State | Renderer | Trigger / exit |
|---|---|---|
| idle | idle | Default / after transient reactions |
| joy | joy-a | Mouse enters hit area / leaves; touch does not fake hover |
| thinking | magic | While active conversation is working |
| love | hearts | Positive like, 4.7 s (two loops), then resume appropriate state |
| sleep | sleep | 30 s without chat interaction, wake on input/pointer/wheel/touch |
| smile, surprise, concern | corresponding V5.3 state | Optional `setState('smile')`, release with `setState(null)` |

Automatic priority: thinking > love > sleep > hover > idle. A like during thinking queues one love reaction for completion. Thinking completion and love completion start a fresh inactivity window. A stationary mouse is not activity indefinitely; sleeping wakes on movement. User visibility resume wakes. Manual override is opt-in. `ready` resolves true when the layered renderer is ready, false on failure/destroy; `getStatus()`, `getState()`, `norm-ready`, `norm-idle-ready`, `norm-error`, `norm-state-change` expose lifecycle. No app data or telemetry transmitted.

S cell 96, 18 FPS ping-pong, 72 original sampled frames. 53 CSS px box = approximately 40 optical px; 45 = 34, 43 = 32. Keep overflow visible for particles. M is experimental. Existing V5.3 renderer and state geometry reused; no new per-emotion raster sets. The S idle fallback loads 225,578 compressed atlas bytes. The S atlas is now published in `assets/reactions/v1/s/` (two WebP pages, 217,898 bytes; 62,598-byte registration manifest). If `assets/reactions/v1/<preset>/manifest.json` exists, the component loads the pre-baked WebP atlases and registration only, verifies geometry and QA metadata, and does not download the full V1 source. Build command: `npm install --no-save playwright && npx playwright install chromium && node scripts/bake-reactions.mjs s` (optionally pass `s m l`). Build script uses the exact V4 body preparation, checks encoded alpha, and records actual transfer bytes; S is generated and published; M/L can be generated with the same script. If absent or invalid, the enhanced fallback path downloads the full V1 master (~4 MB) and prepares an exact body-only atlas in an off-main-thread module worker using OffscreenCanvas, CORS fetch and transferable ImageBitmaps; one cached promise per preset per page. The runtime worker is the fallback, not the desired final production transfer path. Browser must support module workers, blob worker CSP (worker-src blob:), cross-origin module/fetch CORS or same-origin self-hosting, OffscreenCanvas and createImageBitmap. If preparation fails, the original lightweight idle remains, never force heavy reconstruction onto UI thread. For production, publish generated body atlases and profile transfer, CPU, memory, first emotion latency on actual devices. Headless Chromium S smoke passed on the actual generated assets: hover, thinking, queued love, sleep, wake, reduced motion, smile, responsive size and cleanup; no V1 source requests. Actual TO-BE deployment and target-device visual/performance QA remain required.
