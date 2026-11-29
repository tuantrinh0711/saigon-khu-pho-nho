# Saigon Courier Character Review

This is a Blender-generated, rigged character concept based on the green courier jacket reference. The shoulder yoke is fully green; the model keeps the black collar/zipper and slim white sleeve piping, with a matching green helmet.

## Review the animations

Start the project dev server, then open:

`http://127.0.0.1:5173/artwork/characters/saigon-courier/review/`

Choose a clip from the menu, pause or restart it, drag to orbit, and scroll to zoom. Each clip is also provided as its own standalone GLB in `review/` so it can be opened/imported separately in Blender or another glTF viewer.

| File | Clip | Intended review |
| --- | --- | --- |
| `review/idle.glb` | Idle | Breathing and small posture shifts |
| `review/walk.glb` | Walk | Looping in-place walk cycle |
| `review/run.glb` | Run | Faster in-place stride |
| `review/read-notice.glb` | ReadNotice | Short notice-reading gesture |

## Source and scope

- `saigon_courier_source.blend` contains the model, humanoid rig, and all four named actions.
- `tools/blender/build_saigon_courier.py` regenerates the Blender source and isolated GLB previews.
- The animation review assets are deliberately separate from the runtime character and are **not integrated into gameplay**. Review and approve them first.
- This is a stylized low-poly blockout made from separate weighted forms. It is a reviewable rig/animation concept, not final deformation-quality production art.
