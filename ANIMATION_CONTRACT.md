# Norm UI mascot — animation contract

Updated 2026-12-09. This repository is the canonical technical source for the current simplified glass-diamond UI mascot: its raster masters, preset dimensions, optical calibration, animation states, manifests and component API. Product planning and approval history are maintained separately in Product Hub; do not copy private project context here.

## Identity and geometry (required for every state)

- Use the existing original raster body from [V1](assets/v1/animation.json), not a newly generated character or a different historical robot design.
- Within each preset keep the same square cell, optical scale, resting center, transparent padding and pivot across idle, hover and future states. Preserve alpha, silhouette, material and gradients. Intentional animation motion is allowed within the cell; no clipping or permanent size shift.
- Export all sizes from the same master motion/identity. Do not separately redraw S/M/L. Derive and verify optical calibration from actual raster alpha; frame dimensions are not the visual silhouette dimensions.
- At state boundaries return to the exact compatible pose or use a smooth registered transition. No flicker, duplicate eyes, jump, color flash or sudden scale change. Frame count and FPS may differ across states if transition continuity and performance are preserved; 70 frames is not a limit.

## Presets

| Preset | Canonical frame | Idle source | Hover V2 | Status |
| --- | --- | --- | --- | --- |
| S | 96 × 96 | [S atlas](assets/s/animation.json), 72 frames, 18 FPS | 96 × 96 | Existing supported idle preset |
| M | 160 × 160 (candidate) | V1 scaled down; no separate idle atlas | 160 × 160 | Experimental; not yet approved as a stable preset |
| L | 256 × 256 | [V1 atlas](assets/v1/animation.json), 144 frames, 24 FPS | 256 × 256 | Existing supported idle preset |

S calibration is defined by the manifest: nominal optical dimension 72 px inside the 96 px cell, centered at (48,48). For a 40 px optical target use a 53 px component box; for other targets scale proportionally. Other preset calibration must be measured, not inferred as an approved value. The existing base component exposes S and L only; M is a hover experiment using L idle as source.

## States and compatibility

- Idle: existing [component](lib/norm-mascot.js) and atlases; keep backward compatibility.
- Hover V2: [optional module](lib/norm-hover.js), original raster, inward white chevrons (> <), soft rose cheek glow, pleased micro-shimmy. Ease in/out from the current idle pose; no automatic hover on touch or reduced-motion. [Hover Lab](https://hoseantonio85-art.github.io/norm-mascot/hover.html) provides S/M/L previews and browser-generated WebP export (72 frames at 24 FPS, entry 12 / hold 48 / exit 12). Exported binary files are not yet committed. Browser playback/visual acceptance and performance QA remain open.
- Thinking and further reactions are future states, not implemented. Proposed priority: thinking over hover.
- Keep experimental changes opt-in until accepted; do not silently replace the delivered idle integration.

## V3 layered experiment (not a stable release)

- [Layers Lab](https://hoseantonio85-art.github.io/norm-mascot/layers.html) / [module](lib/norm-layered-v3.js) compare V2 and V3 in S/M/L. Derive a single body-only master from an original near-closed-eye V1 frame; restore the small eye regions once, with original alpha and all other RGB pixels preserved. This is a reconstructed master, not original unoccluded artwork. Body-only atlases use registered bob/roll poses from the same master. Independent SVG eyes, blink, gaze and cheek glow follow the matching pose; hover micro-motion applies to the shared parent. V3 idle trajectory is experimental rather than an exact copy of V1. Body master, WebP atlas and JSON export are browser-generated; no generated binary V3 assets are checked in yet.
- Optional translucent arm/wave is a distinct SVG prototype, disabled by default; it is not part of the canonical body silhouette. New arm geometry and gestures require review. Existing S and L cell dimensions are unchanged; M stays a candidate. V3 is confined to Norm Studio; do not integrate into chat or replace the delivered frontend package until the user accepts it. Visual/browser QA, performance and export sizes remain open.

## V4 original-motion experiment (2026-12-09; visually accepted as the next experimental baseline, not a stable release)

- [Layers V4](https://hoseantonio85-art.github.io/norm-mascot/layers-v4.html) / [module](lib/norm-layered-v4.js). Preserve all 144 V1 raster body poses, frame order, original movement amplitude and timing; do not generate a replacement bob/roll trajectory. S retains the source manifest's exact 72-frame sampling, 18 FPS and ping-pong loop; M/L use 144 frames at 24 FPS and the V1 repeat loop. Frame cells remain S 96, M 160 (candidate), L 256. S/M body data are scaled from the full-size master; do not claim identity to the separately compressed S atlas at the byte level.
- Prepare eye-free body frames once, before playback: detect the original eyes, restore a near-blink reference, register it to each source pose and repair only the local eye patches with boundary-matched color correction. Validate decoded source alpha and RGB outside these patches before any resampling/encoding. Use per-frame eye coordinates for the separate SVG face; maintain original motion during hover, adding only small synchronized extra movement. PNG lossless and WebP quality 98 are export options; generated atlases are not committed yet. This is a reconstructed eye-region master, not original unoccluded artwork. V1/V4 in the lab share the frame index. V3 and its optional arm experiment remain available separately.
- Quality evidence: supplied 16-pose reference was processed and rendered in local Chromium with all 16 pairs detected, zero modified alpha pixels and zero modified RGB pixels outside the repair patches. Full 144-frame preparation is validated by the lab on load; independent browser QA of those repository assets and final visual/production acceptance remain open. No V4 integration in chat or frontend package until accepted.

## Next direction — independent emotion transitions

V4 is the user-accepted visual baseline for the next experiment. Preserve its original body trajectory and timing; test face-only transitions first (joy, curiosity/surprise, concern are candidate expressions, not yet accepted). Other body animations and gestures follow after expression review. Keep chat integration and the delivered idle package unchanged; visual acceptance of V4 is not production approval. Technical QA remains open.

## V5 emotion experiment (candidate)

[Emotion Lab](https://hoseantonio85-art.github.io/norm-mascot/emotions-v5.html) / [module](lib/norm-emotions-v5.js) reuses the V4 body frames and their face anchors. Candidate expressions: idle, joy (chevrons and rose cheeks), surprise (round eyes), concern (inward-tilted eyes). Interpolate compatible SVG path coordinates, stroke width and cheek opacity from the currently displayed expression; never restart the body clock when switching. No extra body motion in this face-only comparison. Manual and automatic sequences, slowed transitions, three sizes, reduced-motion handling. V5 has not been visually accepted or independently browser-tested. Other animations follow after emotion review; do not integrate into chat yet.

## V5.1 — native glow and Magic (2026-12-10, candidate)

[Emotion Lab V5.1](https://hoseantonio85-art.github.io/norm-mascot/emotions-v5.1.html) / [module](lib/norm-emotions-v5.1.js). Preserve accepted V4 body trajectory, cells, face registration and timing. V5 idle was positively reviewed; keep it unchanged. Keep original V5 joy for comparison; candidates A/B retain white chevrons, enlarge cheek glow from SVG radii 18/10 to 26/15 and use native mint/cyan light (A) or a subtle warm core with mint/cyan halo (B). Blend gradient layer opacity continuously. Magic: two white four-point concave stars at tracked eye centers, five colored four-point particles rising and fading, small synchronized temporary body/face lift. One-shot returns to idle after 2.7 s plus transition; retriggerable; particles do not change layout or raster assets. Reduced motion/paused preview is static, no flying particles. Other V5 emotions remain available. No chat or delivered library changes. Candidate for visual review; not a stable release.

## V5.2 — selected mint joy, looping Magic and Hearts (2026-12-10, candidate)

[Emotion Lab V5.2](https://hoseantonio85-art.github.io/norm-mascot/emotions-v5.2.html) / [module](lib/norm-emotions-v5.2.js). Mint glow joy from V5.1 is selected; remove the pink and warm-core variants from the current lab/API while retaining historical V5.1 unchanged. Magic retains four-point eye stars and repeats its five rising particles every 2.7 s without automatic return to idle. Add Hearts: pale pink heart eyes on the registered face and a repeating radial burst of seven heart particles every 2.35 s, five larger upper/side particles and two smaller lower-side particles with shorter travel. Both effects stay active until changed; all particles are transparent at cycle boundaries. V4 body trajectory, size and timing unchanged; Magic retains its small additive lift. Other expressions unchanged. Lab auto sequence holds states for six seconds; reduced motion and pause suppress particle movement. Visual review and production QA pending; no chat integration.

### V5.2 upper-sparkle visibility polish

The two upper Magic particles now spawn farther outside the glass edge, use more saturated violet and mint-teal fills with restrained same-hue outlines, have larger radii (13/12 instead of 9/7) and retain opacity and scale longer. Upward travel is shortened to limit clipping in the mobile preview; the 2.7 s cycle, all other particles, eye stars, body frames and other expressions are unchanged. This is a patch to the current V5.2 lab, not a new animation version. Visual confirmation pending.

## V5.3 — Sleep (2026-12-10, candidate)

[Current Lab](https://hoseantonio85-art.github.io/norm-mascot/emotions-v5.3.html) / [module](lib/norm-emotions-v5.3.js). Add a looping sleep expression: smoothly close the two eyes into relaxed white eyelids (650 ms transition), stabilize the sleeping gaze to registered body-relative anchors, softly modulate body brightness on a 4.2 s breathing cycle, and show three staggered rising SVG Z glyphs in mint, blue and violet. Z effects fully fade before each 4.2 s loop seam; no new raster assets. Original V4 frame sequence, timing, cell sizes, silhouette and all V5.2 reactions remain unchanged; sleeping state remains active until another state is selected. Reduced motion/paused preview uses static eyelids and no moving particles or breathing modulation. New version preserves V5.2, updates latest root/playground and picker, mobile-first layout plus comparison. Not yet integrated in chat or approved for production.

### V5.3 Smile and face-spacing polish

Add `smile` as a separate persistent expression using the neutral eye pose and an independently registered white smile arc, growing in width/depth/stroke over 550 ms and shrinking on exit. Eye centers follow the original face registration; total gap grows by 2/3/4 CSS px in S/M/L preview for Hearts and Magic, and by 1/1.5/2 px for mint joy and Smile, smoothly blended across states along the registered face roll. Other states, body assets, frame sequence, particles and timing unchanged. Reduced motion and paused preview show the final expression immediately. Updated both V5.3 pages in place, with cache-busted module import. Visual acceptance pending.

## Frontend reaction controller v1.0 (2026-12-10, integration candidate)

[Integration contract](FRONTEND_REACTIONS.md) / [entry module](lib/norm-reactions.js). Reuse V5.3 expressions and V4 frames with a background worker; legacy idle remains backward compatible. Automatic states: idle, mouse hover mint joy, active thinking Magic, positive like Hearts for two cycles (4.7 s), sleep after 30 s inactivity. Thinking > love > sleep > hover > idle. Existing experimental lab URLs stay unchanged. Initial preparation uses full V1 atlas and CORS-safe worker; lightweight S idle fallback remains available. The S preset is published as two pre-baked WebP atlases (217898 bytes) and face registration manifest (62598 bytes). All 144 original V1 source frames were registered, with zero alpha or outside-patch RGB changes before scaling, and encoded S alpha was verified. The actual generated S controller passed Chromium smoke tests for hover/thinking/love/sleep/wake/reduced motion/smile/resize/cleanup and did not request V1 assets. Reproducible build and worker fallback support other presets. Target-device visual/performance and live TO-BE Pages QA remain open; this is a frontend integration candidate.

## Change workflow

Read this contract, the current manifests and component source before changing any animation. Update this contract and relevant manifests when a preset/state/API changes; verify frame size, transparency, alignment, transitions, reduced motion and playback at real UI sizes. Only after visual QA and explicit acceptance mark a candidate stable or hand off a patch. Link to the authoritative implementation from the consuming prototype and product decision log rather than duplicating technical specifications. Historical prototypes and renders are references, not competing sources of truth.

## Studio navigation and mobile layout (2026-12-10)

See the mandatory [playground UX rules](AGENTS.md#playground-ux--required-for-every-new-version). Pages root and playground point to the newest lab (currently V5.3); all older animation variants remain accessible through the version picker. The mobile UI has one large default preview, a single swipeable emotion row, and secondary settings in a dialog. S/M/L are loaded on demand, with original V5.2 simultaneous comparison retained separately. This is a presentation-only change; no changes to source assets, emotion modules, timing or production integration.


## V5.3 — Mage sprite experiment

The separate historical wizard character is an explicitly requested **lab-only** exception to the simplified V1 glass-diamond identity. It is not a new expression, does not replace V1/V4 body frames or the reaction controller, and is excluded from automatic emotion sequencing. [V5.3 Mage preview](emotions-v5.3.html?emotion=mage) · [frame lab](mage-preview.html) · [manifest](assets/mage-v1/animation.json). Nine generated 4×4 sheets provide 144 source poses, individually extracted, alpha-cleaned, registered around the face and locally temporally stabilized. The floor glow and detached particles are excluded. Export: three RGBA WebP atlases, 1536×2048, 48 cells per atlas, each 256×256; 24 FPS, 6-second repeat. Source cell size ≈313 px, not a native 1024 px master. Variations in geometry and transitions between generated sheets remain visible candidates for visual review. White background only; S/M/L draw from the same raster sequence, preserving canonical base animation presets, not claiming equivalent optical calibration to the base character. Pause, reduced motion and page visibility handled by the player. Keep historical and production animations unchanged. No SVG-based body animation; additional effects may be designed separately after visual acceptance.


## Separate Character track — v0.8 (2026-12-14)

[Character lab](character-v0.8.html) is intentionally distinct from the simplified glass-diamond UI mascot defined above. It uses the detailed robot illustration supplied for large hero animations, never replaces the V1/V4 body or the S/M/L UI presets. Robot Idle and Robot to Wrap preserve their accepted v0.5 motion and shared front-facing frame. Wrap to Santa starts on the exact wrap end frame; third-module turn remains a visual-review candidate. All state playback uses raster atlases, with only idle bob and robot blink computed in code. The published 512 px atlas bytes are losslessly transferred in binary parts; no new rendering or re-encoding. Existing UI version links and the V5.3 root remain unchanged. No production integration.
