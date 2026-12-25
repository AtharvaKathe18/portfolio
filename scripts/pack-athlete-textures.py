"""Repack embedded PNG textures to lossless WebP, preserving decoded RGBA pixels."""
import io
import json
import struct
import sys
from PIL import Image

source, destination = sys.argv[1:3]
data = open(source, "rb").read()
length = struct.unpack_from("<I", data, 12)[0]
model = json.loads(data[20:20 + length])
binary = data[28 + length:]
parts = bytearray()
converted = set()
for index, view in enumerate(model["bufferViews"]):
    offset = view.get("byteOffset", 0)
    chunk = binary[offset:offset + view["byteLength"]]
    for i, image in enumerate(model.get("images", [])):
        if image.get("bufferView") != index or image.get("mimeType") != "image/png":
            continue
        original = Image.open(io.BytesIO(chunk)).convert("RGBA")
        result = io.BytesIO()
        original.save(result, format="WEBP", lossless=True, method=6, exact=True)
        encoded = result.getvalue()
        decoded = Image.open(io.BytesIO(encoded)).convert("RGBA")
        if decoded.tobytes() == original.tobytes() and len(encoded) < len(chunk):
            chunk = encoded
            image["mimeType"] = "image/webp"
            converted.add(i)
    parts.extend(b"\x00" * (-len(parts) % 4))
    view["byteOffset"] = len(parts)
    view["byteLength"] = len(chunk)
    parts.extend(chunk)
if converted:
    for texture in model.get("textures", []):
        if texture.get("source") in converted:
            texture.setdefault("extensions", {})["EXT_texture_webp"] = {"source": texture.pop("source")}
    for name in ("extensionsUsed", "extensionsRequired"):
        model.setdefault(name, []).append("EXT_texture_webp")
parts.extend(b"\x00" * (-len(parts) % 4))
model["buffers"][0]["byteLength"] = len(parts)
j = json.dumps(model, separators=(",", ":")).encode()
j += b" " * (-len(j) % 4)
glb = struct.pack("<III", 0x46546c67, 2, 28 + len(j) + len(parts))
glb += struct.pack("<II", len(j), 0x4e4f534a) + j
glb += struct.pack("<II", len(parts), 0x004e4942) + parts
open(destination, "wb").write(glb)
print(f"{len(converted)} pixel-exact texture(s), {len(data)} => {len(glb)} bytes")
