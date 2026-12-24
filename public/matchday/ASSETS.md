# Matchday assets

- `dressing-room.webp`, `trophy-gallery.webp`, `stadium-crowd.webp`: original AI-generated artwork for this portfolio.
- `footballer.glb`: the textured footballer already referenced by this repository, with a new skeletal rig and local hosting so the match does not depend on the original CDN. Original source: https://cdn.mint.gg/owned-artifacts/f8e3a85c67d0aeec016a7f5951b5f1f8b0e2f8665fe1ca0ecccb8a28505b272c . The previous implementation identified the asset as CC0; its license has not been independently verified here.
- The AK/07 crest, match interface, goal net, simulated ball trajectory, field geometry and opponent animations are original implementations.

This is an independent fan-inspired portfolio, not an officially licensed club or football video game. The in-game character name is Ronaldo; the portfolio belongs to Atharva Kathe.

## Penalty visual and animation upgrade

- `night-arena.webp` and `grass-diffuse.webp`: original generated stadium panorama and turf texture, respectively; not footage or screenshots from an existing football game.
- `src/components/game/penalty-motion.json`: skeletal retarget of Carnegie Mellon University Graphics Lab Motion Capture Database, subject 10 trial 03 (soccer kick). Database: https://mocap.cs.cmu.edu/ . BVH conversion: https://github.com/una-dinosauria/cmu-mocap/blob/master/data/010/10_03.bvh . The data was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. Reproducible retargeting script: `scripts/bake-penalty-motion.mjs`.
- `keeper-motion.json`: original full-body goalkeeper dive keyframes, baked by `scripts/bake-keeper-motion.mjs`. Keeper uses a recolored version of the existing local skinned character and new hand-attached glove meshes.

## Soccer Pack motion-capture upgrade

- Anderson Rohr, [Free mocap pack 05: Soccer](https://andersonrohr.gumroad.com/l/mocap_pack5): supplied by the portfolio owner. The creator permits free personal and commercial projects and prohibits redistribution as a standalone pack. The original ZIP, FBX files and source joint samples are not included. Only game-specific retargeted motion clips in `src/components/game/soccer-pack-motion.json` are included: two penalty strikes, a side-jump save (mirrored), low saves (mirrored), a center block and a goal celebration. The original authored full-stretch dive remains for extreme corners. Scripts `sample-soccer-fbx.py` and `bake-soccer-pack.mjs` reproduce the conversion using Blender and Three.js.
- Certificate PDFs and their first-page preview images are supplied/authorized by the portfolio owner for display and download on the portfolio.

## Replacement anatomical athlete

- `athlete.glb`: new game-specific athlete generated in Blender 4.3 using the [MakeHuman CC0 base mesh, morphs and anatomical weights](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md) and the [MakeHuman CC0 system asset pack](https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip). Includes adapted short04 hair, young male skin, brown eyes, eyebrows, casualsuit06 jersey, fitted athletic shorts and shoes06. The outfit and glove meshes were adapted for this portfolio. The model is a generic original athlete, not a scan or likeness of Cristiano Ronaldo.
- `scripts/build-athletic-footballer.py` rebuilds the asset with symmetric limb lengths, fitted skin weights and optimized textures. The penalty and keeper animations have been re-baked for the new skeleton; the previous mesh is no longer used for gameplay.

## Desktop match renderer

- `turf-color.webp`, `turf-normal.webp`, `turf-roughness.webp`: optimized texture maps from [ambientCG Grass 005](https://ambientcg.com/view?id=Grass005), CC0. The field markings and mowing variation are generated in the material, with actual instanced grass blades in the playable foreground.
- Original rounded-rectangle stadium tier, concourse, rail, roof truss and floodlight geometry generated in `MatchArena.tsx`. The previously generated crowd photograph is mapped to raked seating surfaces rather than a single flat wall. The ball uses original modeled spherical pentagon/hexagon panels.
- Native-resolution HDR render pass, bloom, antialiasing, environmental lighting and dynamic shadow maps are powered by Three.js. Desktop defaults to Ultra; Balanced reduces rendering work while retaining the same match.


## Career card and portrait polish

- Original runtime bind-pose refinement of the existing generic MakeHuman athlete: subtle jaw, cheek and nose proportions, skin material pore relief and localized color/roughness with darker hair. No third-party likeness has been added; neither the athlete's skeleton nor the retargeted motion files is replaced.
- Ultra mode adds higher-resolution shadows, up to 2x device-pixel rendering and an edge-aware detail pass after antialiasing. A front-facing celebration camera and pre-kick idle movement are added to the existing motion-capture playback.
- Original accessible career-card celebration dialog and collectible gallery use the portfolio's existing project and certificate assets.
