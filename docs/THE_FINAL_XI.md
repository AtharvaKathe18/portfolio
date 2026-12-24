# THE FINAL XI
## Architecture
The immersive routes are /, /journey and /final-xi. /portfolio is an accessible, server-rendered lightweight alternative; /matchday preserves the previous penalty-game experience.
- content.ts uses real existing JSON data and owner-supplied local PDF paths; no credential verification URLs or metadata are fabricated.
- store.ts persists scene visits, discovered trophies, completed challenges, graphics setting and camera preference with Zustand. Progress is browser-local; direct portfolio navigation is never gated.
- SceneStage dynamically loads independent environments. GSAP drives viewpoint movement and trophy/locker focus; R3F renders original geometry with material lighting, lazy imports, quality levels and resource cleanup.
- Bus, Entrance, Museum, LockerRoom, Tunnel are isolated scenes with shared architectural primitives, automatically constructed labels, glass panels and material variation. Trophy PDF previews and project details are accessible modal dialogs.
- The penalty game retains its motion-captured athlete, reactive keeper, goal/career-card system and original MatchArena. Three additional challenges reuse the pitch and athlete GLB; Rapier rigid bodies provide ball gravity, wall/post/keeper collisions and bouncing. challenge-physics.ts contains independently testable launch, swept goal detection and finishing eligibility logic.
- Free kick uses aim, power, elevation and curve, with a defensive wall. Breakaway uses WASD/arrows to dribble, pursuing defenders and a shooting line. Final Moment uses a moving cross and proximity/timing to award an opportunity to finish. The added modes have simpler animation and goalkeeper movement than the original penalty mode; this is the first playable implementation, not a finished AAA-quality game.
## Run
pnpm install
pnpm dev
pnpm run build
pnpm run typecheck
For Node 22.18+ (native TypeScript support): node --test tests/final-xi-physics.test.mjs
## Verification checklist
- Each scene can be entered in order or directly via the map.
- Click or select a trophy, observe focus and certificate detail, open/download the PDF, close and confirm discovery progress persists.
- Open a locker and verify project contributions and links.
- Reach the tunnel and verify contact/resume/social links.
- On pitch score 3/5 penalties to unlock free kicks; score two free kicks to unlock breakaway; complete breakaway and cross finish to unlock final completion.
- /portfolio works without a WebGL context and shows all real supplied content, including the working project marked in progress.
- Check balanced and ultra on dedicated GPU and low-power device; check mobile layout, keyboard, Escape and reduced motion.
## Visual scope
Original geometry and existing portfolio-owned assets, no external proprietary game branding or assets. The scene architecture and first playable challenges are an upgrade foundation. Photogrammetric interiors, expanded athlete animations, sound design, LOD and hardware-specific tuning are further production polish work rather than claimed complete features.
