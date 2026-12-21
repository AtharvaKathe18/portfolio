# Matchday assets

- `dressing-room.webp`, `trophy-gallery.webp`, `stadium-crowd.webp`: original AI-generated artwork for this portfolio.
- `footballer.glb`: the textured footballer already referenced by this repository, with a new skeletal rig and local hosting so the match does not depend on the original CDN. Original source: https://cdn.mint.gg/owned-artifacts/f8e3a85c67d0aeec016a7f5951b5f1f8b0e2f8665fe1ca0ecccb8a28505b272c . The previous implementation identified the asset as CC0; its license has not been independently verified here.
- The AK/07 crest, match interface, goal net, simulated ball trajectory, field geometry and opponent animations are original implementations.

This is an independent fan-inspired portfolio, not an officially licensed club or football video game. The in-game character name is Ronaldo; the portfolio belongs to Atharva Kathe.

## Penalty visual and animation upgrade

- `night-arena.webp` and `grass-diffuse.webp`: original generated stadium panorama and turf texture, respectively; not footage or screenshots from an existing football game.
- `src/components/game/penalty-motion.json`: skeletal retarget of Carnegie Mellon University Graphics Lab Motion Capture Database, subject 10 trial 03 (soccer kick). Database: https://mocap.cs.cmu.edu/ . BVH conversion: https://github.com/una-dinosauria/cmu-mocap/blob/master/data/010/10_03.bvh . The data was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. Reproducible retargeting script: `scripts/bake-penalty-motion.mjs`.
- `keeper-motion.json`: original full-body goalkeeper dive keyframes, baked by `scripts/bake-keeper-motion.mjs`. Keeper uses a recolored version of the existing local skinned character and new hand-attached glove meshes.
