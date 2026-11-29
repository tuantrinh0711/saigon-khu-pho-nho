# Asset Pipeline

## Current state

No imported game-specific model assets are installed in the runtime and `src/assets/AssetManifest.ts` remains empty. `AssetLoader` provides asynchronous GLTF, texture, and audio decoding through Three.js loaders. `WebAudioService` adds on-demand effect loading, declared URL fallbacks, a bounded decoded-buffer LRU cache, and voice limits; `BrowserVideoPlayer` handles metadata-preloaded HTML video sources when explicitly prepared. No media is globally preloaded, and no long-form music stream manager is implemented. The Bootstrap scene remains code-created with canvas textures; the playable explorer is a small code-created rounded character with procedural limb swing, not the Blender scene or a skeletal asset. A separate Blender review reconstruction exists under `artwork/blender/`; it is not loaded by the game, not registered in the manifest, and not optimized or validated as a runtime asset. See [VISUAL_QUALITY_AND_RENDERING.md](VISUAL_QUALITY_AND_RENDERING.md) for its rubric, authoring command, and limitations, and [AUDIO_VIDEO_OPTIMIZATION.md](AUDIO_VIDEO_OPTIMIZATION.md) for media details.

## Adding an asset

1. Approve the asset's role, license/source, target visual quality, and intended device range.
2. Store source files separately from optimized game exports when a source workflow exists.
3. Export glTF/GLB for models, with named objects/materials and animation clips where needed. Use texture formats and compression only after target-browser compatibility is checked.
4. Add an asset definition with a stable ID and public path to the manifest.
5. Load asynchronously through the asset layer, show a player-readable loading/failure state where the asset blocks play, and provide a safe fallback where possible.
6. Dispose geometries, materials, textures, audio buffers, and object URLs when their owning scene or cache entry is released.
7. Verify appearance, animation, memory, download size, and loading behavior on target devices.

## Blender review scene

`artwork/blender/saigon_corner_refined.blend` is an editable review reconstruction of the current procedural street-corner blockout. Rebuild it from the project root with `blender --background --python tools/blender/build_saigon_corner.py`; it writes the `.blend` and a 1440×1000 review PNG under `artwork/blender/`. The script uses Blender built-ins and is meant for art-direction iteration. Keep its `.blend` source and rebuild script together. Do not import the whole scene into gameplay as-is: first approve the art, merge/group static meshes as appropriate, create separate collision, export glTF/GLB, add an approved manifest entry, then check Three.js materials, lights, camera-distance readability, asset size, and draw calls. Keep the runtime code-created blockout until that review/integration work is done.

Do not commit secrets or depend on private file URLs. Document attribution and licenses alongside each externally sourced asset.
