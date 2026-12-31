# Coach seat asset

An original reusable Blender-authored coach seat, exported to `public/matchday/coach-seat-v2.glb`. The scene uses GPU instances (30 positions), with the same loaded geometry and materials instead of independent model copies. The asset contains curved leather upholstery, stitched panels, a shaped squab, armrests, a rear folding tray, a fabric pouch, belt hardware, and tubular floor supports. It is fully 3D.

The leather grain is derived from the repository's existing CC0 leather albedo and height scan. The seam-free region is used, with subtle graphite dyes and a tangent-space normal map. All mesh geometry and material layouts are original. The asset is ~872 KiB, with embedded textures, no decoder or external texture requests required.

To regenerate, prepare the three 512x512 leather color textures (`charcoal.jpg`, `bolster.jpg`, `head.jpg`) and `leather-normal.png` in `XI_SEAT_DIR` using the existing scanned material. Run `XI_SEAT_DIR=/path/to/workdir blender -b --python scripts/build_coach_seat.py`. The script exports the GLB before rendering the front/rear studio views. For systems whose Blender build lacks OpenImageDenoise, the script disables denoising.
