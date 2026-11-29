# Character Model and Animation Pipeline

This document describes how to replace the prototype's procedural explorer with an authored 3D character that has real skeletal animation.

## Goal for the first character

Start with one stylized, low-poly neighborhood explorer that fits the game's hand-painted Saigon street art direction. The first playable character only needs:

- A readable silhouette, face, hair, shirt, trousers, and shoes.
- `Idle` and `Walk` animations. Add `Run` and an interaction animation after the basic model works in the game.
- A humanoid skeleton and skin weights that deform smoothly at the shoulders, elbows, hips, and knees.
- A `.glb` file that loads in the existing Three.js project.

Keep the initial model modest in detail. Facial expression, cloth simulation, complex shaders, and many alternate outfits can come later.

## Recommended workflow

### 1. Prepare the character design

Make a front, side, and back reference or turnaround. Decide the character's proportions, clothing colors, hairstyle, footwear, and delivery bag before modeling. Keep clothing shapes distinct enough to read at the game's camera distance. Use the existing visual quality guide and reference artwork for mood and palette; do not trace or copy another game's character.

### 2. Model in Blender

1. Set Blender units and the character's intended game height; apply object scale before rigging.
2. Model a clean, connected body with enough edge loops around shoulders, elbows, hips, and knees to bend. Avoid separate box-like pieces at every joint.
3. Model hair and clothing as fitted meshes or parts of the body. Remove hidden surfaces where practical.
4. Keep the face readable with simple eyes, brows, nose, and mouth sized for the in-game camera.
5. Use a restrained material palette and simple textures. Pack textures into the exported GLB when needed.
6. Place the character upright at the world origin, facing Blender's forward direction consistently. In Three.js, verify the imported model faces the same direction the movement system expects.

### 3. Set a bind pose and rig

Use a relaxed **A-pose** or a comfortable **T-pose** as the bind pose. A-pose is often easier for shoulder deformation; either is fine if the arms are clear of the torso. The pose itself is not an animation.

Create a humanoid armature with a root/hips, spine, neck, head, clavicles, upper/lower arms, hands, upper/lower legs, and feet. Use Blender Rigify if you want an animator-friendly control rig. Export the deform skeleton and skinned mesh, not Rigify's control widgets.

Parent the mesh to the armature with automatic weights as a starting point, then inspect and fix weights manually. Test shoulder raises, elbow bends, hip rotations, and knee bends. Check that skin does not collapse, detach, or stretch excessively.

### 4. Animate and name clips

Create separate actions with clear names:

| Clip | First-pass behavior |
| --- | --- |
| `Idle` | Subtle breathing and relaxed weight shift; loop seamlessly. |
| `Walk` | Comfortable alternating stride with planted feet; loop seamlessly. |
| `Run` | Optional next step: faster stride and stronger arm swing. |
| `ReadNotice` | Optional next step: stop, look at the notice, then return to idle. |

Keep locomotion in place: do not translate the character across the scene during the walk cycle. The game movement code moves the character, while the animation changes the pose. Set loop behavior and action ranges deliberately, and remove unused actions before export.

### 5. Export a GLB

In Blender, use **File → Export → glTF 2.0** and choose `.glb`. Include the selected character mesh, armature, materials, and the named animation actions. Export only deform bones if the rig has a separate control rig. Apply transforms, include necessary modifiers, and avoid exporting cameras, lights, or unrelated scene objects.

After export, keep the source `.blend` file and exported `.glb` together in the project's asset workflow. Use a predictable path such as `public/assets/characters/explorer.glb`; do not put temporary Blender files or huge source textures in the runtime folder. Record source files and licenses in the asset manifest.

### 6. Integrate with Three.js

Load the GLB with `GLTFLoader`. Add `gltf.scene` under the player/controller transform, scale and orient it once, then create an `AnimationMixer` for the loaded scene. Resolve clips by name and use an `AnimationAction` for `Idle` and `Walk`.

On each frame, update the mixer with the frame delta. Select `Walk` while the player has meaningful movement input and `Idle` when stopped. Cross-fade between actions instead of abruptly switching. The controller should continue to own world movement, collision, facing direction, and interaction; the model/animation component should own the imported mesh and animation state.

When switching between clips, avoid creating a new mixer every frame. Reuse actions, reset them only when needed, and stop/dispose animation resources when unloading the character. Preserve the existing procedural character as a fallback until the GLB loads successfully.

### 7. Verify in the game

Check the character from the actual gameplay camera, not only in Blender:

- It stands on the ground with feet at the expected height and no unexpected offset.
- It faces the direction of travel and turns correctly in all movement directions.
- Idle and walk transition smoothly; the walk does not slide badly or drift away from the controller.
- No visible mesh tearing at shoulders, elbows, hips, knees, or clothing.
- Materials and textures load in a fresh browser session and remain readable in the game's lighting.
- Performance is acceptable for the intended PC browser target.

## Suggested milestones

1. Export a simple rigged test character and prove `Idle`/`Walk` playback in Three.js.
2. Replace the test mesh with the final stylized explorer while keeping the same skeleton and clip names.
3. Add `Run` and `ReadNotice` only after locomotion, scale, and facing are correct.
4. Add alternate outfits or more detailed facial animation only when the game needs them.

This is a production guide, not a claim that an authored Blender character has already been created. The current in-game procedural explorer remains a placeholder until a `.glb` asset is modeled, rigged, exported, and integrated.
