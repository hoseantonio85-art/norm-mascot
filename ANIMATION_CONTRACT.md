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

## Change workflow

Read this contract, the current manifests and component source before changing any animation. Update this contract and relevant manifests when a preset/state/API changes; verify frame size, transparency, alignment, transitions, reduced motion and playback at real UI sizes. Only after visual QA and explicit acceptance mark a candidate stable or hand off a patch. Link to the authoritative implementation from the consuming prototype and product decision log rather than duplicating technical specifications. Historical prototypes and renders are references, not competing sources of truth.
