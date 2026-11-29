"""Build a separate Blender courier model and review-only animation GLBs.

Run with:
  blender --background --python tools/blender/build_saigon_courier.py

The script writes a source .blend plus one standalone GLB per clip. It does not
change or import anything into the playable game.
"""

from pathlib import Path
import json
import struct
import bpy
from math import radians

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "artwork" / "characters" / "saigon-courier"
REVIEW = OUT / "review"
REVIEW.mkdir(parents=True, exist_ok=True)


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for datablocks in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.actions, bpy.data.armatures):
        for block in list(datablocks):
            if block.users == 0:
                datablocks.remove(block)


def material(name, color, roughness=0.8, metallic=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1.0)
    mat.use_nodes = True
    principled = next((node for node in mat.node_tree.nodes if node.bl_idname == "ShaderNodeBsdfPrincipled"), None)
    if principled is None:
        principled = mat.node_tree.nodes.new("ShaderNodeBsdfPrincipled")
        output = next((node for node in mat.node_tree.nodes if node.bl_idname == "ShaderNodeOutputMaterial"), None)
        if output is None:
            output = mat.node_tree.nodes.new("ShaderNodeOutputMaterial")
        mat.node_tree.links.new(principled.outputs["BSDF"], output.inputs["Surface"])
    principled.inputs["Base Color"].default_value = (*color, 1.0)
    principled.inputs["Roughness"].default_value = roughness
    principled.inputs["Metallic"].default_value = metallic
    return mat


def ellipsoid(name, location, scale, mat, bone, segments=16, rings=10):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.data.name = f"{name} mesh"
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    vg = obj.vertex_groups.new(name=bone)
    vg.add(list(range(len(obj.data.vertices))), 1.0, "REPLACE")
    mod = obj.modifiers.new("Courier armature", "ARMATURE")
    mod.object = ARMATURE
    obj.parent = ARMATURE
    obj.matrix_parent_inverse = ARMATURE.matrix_world.inverted()
    return obj


def box(name, location, scale, mat, bone, bevel=0.025):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.data.name = f"{name} mesh"
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new("Soft edges", "BEVEL")
        mod.width = bevel
        mod.segments = 2
    vg = obj.vertex_groups.new(name=bone)
    vg.add(list(range(len(obj.data.vertices))), 1.0, "REPLACE")
    arm_mod = obj.modifiers.new("Courier armature", "ARMATURE")
    arm_mod.object = ARMATURE
    obj.parent = ARMATURE
    obj.matrix_parent_inverse = ARMATURE.matrix_world.inverted()
    return obj


def make_rig():
    global ARMATURE
    arm_data = bpy.data.armatures.new("Courier humanoid rig")
    ARMATURE = bpy.data.objects.new("Courier_Rig", arm_data)
    bpy.context.collection.objects.link(ARMATURE)
    bpy.context.view_layer.objects.active = ARMATURE
    ARMATURE.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bones = {}

    def bone(name, head, tail, parent=None, connected=False):
        b = arm_data.edit_bones.new(name)
        b.head = head
        b.tail = tail
        if parent:
            b.parent = arm_data.edit_bones[parent]
            b.use_connect = connected
        bones[name] = b

    bone("Root", (0, 0, 0.02), (0, 0, 0.35))
    bone("Hips", (0, 0, 0.82), (0, 0, 1.0), "Root")
    bone("Spine", (0, 0, 0.96), (0, 0, 1.34), "Hips")
    bone("Neck", (0, 0, 1.34), (0, 0, 1.49), "Spine", True)
    bone("Head", (0, 0, 1.46), (0, 0, 1.68), "Neck")

    for side, sign in (("L", 1), ("R", -1)):
        bone(f"UpperArm.{side}", (sign * 0.23, 0, 1.34), (sign * 0.48, 0, 1.23), "Spine")
        bone(f"Forearm.{side}", (sign * 0.48, 0, 1.23), (sign * 0.68, 0, 1.06), f"UpperArm.{side}", True)
        bone(f"Hand.{side}", (sign * 0.68, 0, 1.06), (sign * 0.75, -0.03, 1.0), f"Forearm.{side}", True)
        bone(f"Thigh.{side}", (sign * 0.12, 0, 0.91), (sign * 0.14, 0, 0.51), "Hips")
        bone(f"Shin.{side}", (sign * 0.14, 0, 0.51), (sign * 0.14, 0, 0.13), f"Thigh.{side}", True)
        bone(f"Foot.{side}", (sign * 0.14, 0, 0.13), (sign * 0.14, -0.17, 0.08), f"Shin.{side}")

    bpy.ops.object.mode_set(mode="OBJECT")
    ARMATURE.show_in_front = True
    ARMATURE.display_type = "WIRE"
    return bones


def make_character():
    green = material("Jacket - vivid courier green", (0.012, 0.37, 0.19), 0.82)
    helmet_green = material("Helmet - matching green", (0.018, 0.43, 0.24), 0.32)
    black = material("Helmet and collar trim - black", (0.018, 0.027, 0.027), 0.72)
    white = material("Jacket details - soft white", (0.88, 0.91, 0.86), 0.82)
    skin = material("Warm medium skin", (0.51, 0.29, 0.18), 0.87)
    pants = material("Dark teal trousers", (0.055, 0.105, 0.115), 0.9)
    shoes = material("Shoes", (0.035, 0.04, 0.04), 0.76)
    eye = material("Eyes", (0.012, 0.01, 0.008), 0.45)

    # Relaxed stylized silhouette, entirely green across both shoulders.
    ellipsoid("Jacket torso", (0, 0, 1.19), (0.285, 0.19, 0.345), green, "Spine")
    ellipsoid("Pelvis", (0, 0, 0.88), (0.22, 0.17, 0.18), pants, "Hips")
    ellipsoid("Neck", (0, 0, 1.48), (0.09, 0.085, 0.12), skin, "Neck")
    ellipsoid("Face", (0, -0.005, 1.59), (0.17, 0.16, 0.205), skin, "Head")
    # Simple readable eyes face Blender's -Y forward direction.
    for side in (-1, 1):
        ellipsoid(f"Eye.{side}", (side * 0.063, -0.151, 1.615), (0.018, 0.014, 0.023), eye, "Head", 12, 8)

    # Matching open-face helmet: green shell, black rim, small forward peak.
    ellipsoid("Green helmet shell", (0, 0.005, 1.755), (0.235, 0.24, 0.155), helmet_green, "Head", 20, 12)
    ellipsoid("Helmet black lower rim", (0, -0.004, 1.682), (0.239, 0.236, 0.034), black, "Head", 20, 8)
    ellipsoid("Helmet front peak", (0, -0.205, 1.704), (0.19, 0.09, 0.035), helmet_green, "Head", 16, 8)

    # Black collar and central zipper, chest badge, and white sleeve piping.
    ellipsoid("Black jacket collar", (0, 0, 1.48), (0.125, 0.12, 0.055), black, "Spine")
    box("Jacket zipper", (0, -0.192, 1.19), (0.018, 0.012, 0.48), black, "Spine", 0.006)
    for side in (-1, 1):
        ellipsoid(f"White sleeve piping.{side}", (side * 0.575, -0.112, 1.145), (0.115, 0.012, 0.015), white, f"Forearm.{ 'L' if side > 0 else 'R' }", 12, 8)
    ellipsoid("White chest badge", (-0.15, -0.185, 1.265), (0.054, 0.014, 0.054), white, "Spine", 16, 10)
    ellipsoid("Green badge mark", (-0.15, -0.201, 1.265), (0.012, 0.009, 0.033), green, "Spine", 10, 8)

    for side, sign in (("L", 1), ("R", -1)):
        ellipsoid(f"Green upper sleeve.{side}", (sign * 0.355, 0, 1.285), (0.19, 0.14, 0.115), green, f"UpperArm.{side}")
        ellipsoid(f"Green forearm sleeve.{side}", (sign * 0.575, 0, 1.145), (0.155, 0.112, 0.09), green, f"Forearm.{side}")
        ellipsoid(f"Hand.{side}", (sign * 0.722, -0.015, 1.02), (0.072, 0.064, 0.075), skin, f"Hand.{side}")
        ellipsoid(f"Trousers upper.{side}", (sign * 0.12, 0, 0.69), (0.125, 0.14, 0.245), pants, f"Thigh.{side}")
        ellipsoid(f"Trousers lower.{side}", (sign * 0.14, 0, 0.31), (0.09, 0.11, 0.215), pants, f"Shin.{side}")
        ellipsoid(f"Shoe.{side}", (sign * 0.14, -0.065, 0.095), (0.105, 0.19, 0.07), shoes, f"Foot.{side}")


def animate_action(name, keys, frame_end, cyclic=False):
    action = bpy.data.actions.new(name)
    ARMATURE.animation_data_create()
    ARMATURE.animation_data.action = action
    for frame, pose in keys:
        for bone_name, rotations in pose.items():
            pb = ARMATURE.pose.bones[bone_name]
            pb.rotation_mode = "XYZ"
            for axis, value in rotations.items():
                pb.rotation_euler[axis] = value
            pb.keyframe_insert(data_path="rotation_euler", frame=frame, group=bone_name)
    # Actions are keyed through Blender 5's layered Action API. Looping clips
    # explicitly repeat their first pose at the final frame for seamless review.
    action.use_fake_user = True
    return action


def make_actions():
    def k(leg=0.0, arm=0.0, torso=0.0, head=0.0, reach=0.0):
        return {
            "Thigh.L": {0: leg}, "Thigh.R": {0: -leg},
            "UpperArm.L": {2: arm + reach}, "UpperArm.R": {2: -arm},
            "Spine": {0: torso}, "Head": {0: head},
        }

    return [
        animate_action("Idle", [
            (1, k()), (7, k(leg=0.008, arm=0.01, torso=0.012, head=-0.008)),
            (13, k()), (19, k(leg=-0.008, arm=-0.01, torso=-0.008, head=0.008)), (25, k()),
        ], 25, True),
        animate_action("Walk", [
            (1, k(leg=0.52, arm=-0.2)), (6, k(leg=0, arm=0)),
            (11, k(leg=-0.52, arm=0.2)), (16, k(leg=0, arm=0)), (21, k(leg=0.52, arm=-0.2)),
        ], 21, True),
        animate_action("Run", [
            (1, k(leg=0.78, arm=-0.38, torso=-0.08)), (5, k(leg=0, arm=0, torso=-0.08)),
            (9, k(leg=-0.78, arm=0.38, torso=-0.08)), (13, k(leg=0, arm=0, torso=-0.08)),
            (17, k(leg=0.78, arm=-0.38, torso=-0.08)),
        ], 17, True),
        animate_action("ReadNotice", [
            (1, k()), (8, k(torso=-0.07, head=0.15, reach=-0.28)),
            (15, k(torso=-0.08, head=0.12, reach=-0.3)), (22, k(torso=0.01, head=0.02, reach=0)),
            (30, k()),
        ], 30, False),
    ]


def export_one_action(action):
    ARMATURE.animation_data.action = action
    bpy.ops.object.select_all(action="DESELECT")
    ARMATURE.select_set(True)
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH":
            obj.select_set(True)
    bpy.context.view_layer.objects.active = ARMATURE
    slug = {"ReadNotice": "read-notice"}.get(action.name, action.name.lower().replace(" ", "-"))
    dest = REVIEW / f"{slug}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(dest),
        export_format="GLB",
        use_selection=True,
        export_animations=True,
        export_animation_mode="ACTIVE_ACTIONS",
        export_yup=True,
        export_apply=True,
        export_skins=True,
        export_materials="EXPORT",
    )
    data = dest.read_bytes()
    json_length, json_type = struct.unpack_from("<II", data, 12)
    if json_type != 0x4E4F534A:
        raise RuntimeError(f"No JSON chunk in exported GLB: {dest}")
    gltf = json.loads(data[20:20 + json_length].decode("utf-8"))
    if gltf.get("animations"):
        gltf["animations"][0]["name"] = action.name
    json_chunk = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    json_chunk += b" " * ((-len(json_chunk)) % 4)
    remaining_chunks = data[20 + json_length:]
    new_total = 12 + 8 + len(json_chunk) + len(remaining_chunks)
    dest.write_bytes(struct.pack("<III", 0x46546C67, 2, new_total)
                     + struct.pack("<II", len(json_chunk), json_type)
                     + json_chunk + remaining_chunks)
    print(f"Wrote animation review file: {dest}")


def main():
    clear_scene()
    for stale in REVIEW.glob("*.glb"):
        stale.unlink()
    make_rig()
    make_character()
    actions = make_actions()
    ARMATURE.animation_data.action = actions[0]
    bpy.context.scene.frame_end = 30
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "saigon_courier_source.blend"))
    for action in actions:
        export_one_action(action)
    print("Courier source and isolated animation previews generated.")


main()
