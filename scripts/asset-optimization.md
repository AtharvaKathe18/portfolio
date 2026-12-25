# Matchday assets (v1)
 
- Source model: original repository `public/matchday/athlete.glb` (retained).
- `pack-athlete-textures.py`: lossless WebP conversion if every decoded RGBA byte matches, with EXT_texture_webp metadata.
- `optimize-athlete.mjs`: bit-for-bit verified EXT_meshopt_compression of compatible geometry and index buffer views. No changes to rig, material names, UVs or physical shape.
- Build commands (Pillow and meshoptimizer are optional **offline build tools**, not application dependencies):
 
      python scripts/pack-athlete-textures.py public/matchday/athlete.glb /tmp/athlete-webp.glb
      node scripts/optimize-athlete.mjs /tmp/athlete-webp.glb public/matchday/athlete-opt-v1.glb
 
  If meshoptimizer is not installed at the project root, set MESHOPT_MODULE to the absolute path to its ESM entry.
- Balanced turf KTX2: resize original WebP maps to 512x512 with Lanczos, then Basis Universal ETC1S `basisu -ktx2 -q 220 -comp_level 3 -mipmap -file input.png -output_file output.ktx2`; add `-linear` for normal/roughness maps. Ultra retains full original 1024x1024 WebP maps. The vendor Basis transcoder from Three.js is self-hosted with its Apache-2.0 license.
- Version filenames when replacing immutable assets; never change bytes at existing v1 paths.
- Browser loader: Meshopt decoding via Drei, GPU KTX2 transcoding via locally hosted Basis with WebP fallback.
