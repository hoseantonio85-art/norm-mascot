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

S cell 96, 18 FPS ping-pong, 72 original sampled frames. 53 CSS px box = approximately 40 optical px; 45 = 34, 43 = 32. Keep overflow visible for particles. M is experimental. Existing V5.3 renderer and state geometry reused; no new per-emotion raster sets. The S idle fallback loads 225,578 compressed atlas bytes. Enhanced path currently downloads the full V1 master (~4 MB) and prepares an exact body-only atlas in an off-main-thread module worker using OffscreenCanvas, CORS fetch and transferable ImageBitmaps; one cached promise per preset per page. This is not yet a pre-baked optimized deployment bundle. Browser must support module workers, blob worker CSP (worker-src blob:), cross-origin module/fetch CORS or same-origin self-hosting, OffscreenCanvas and createImageBitmap. If preparation fails, the original lightweight idle remains, never force heavy reconstruction onto UI thread. For production, pre-export body atlas + registration manifest from accepted V4 master and profile transfer, CPU, memory, first emotion latency on actual devices. Production browser QA remains required.
