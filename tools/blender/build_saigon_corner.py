"""Create a reviewable Blender interpretation of the approved Saigon corner blockout.

Run with: blender --background --python tools/blender/build_saigon_corner.py
This is an original reconstruction from the project's code blockout and visual guide;
it is not an import or modification of a source .blend file.
"""

from pathlib import Path
import math
import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "artwork" / "blender"
OUT_DIR.mkdir(parents=True, exist_ok=True)
BLEND_PATH = OUT_DIR / "saigon_corner_refined.blend"
RENDER_PATH = OUT_DIR / "saigon_corner_review.png"

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
for datablocks in (bpy.data.materials, bpy.data.curves, bpy.data.cameras, bpy.data.lights):
    for datablock in list(datablocks):
        if datablock.users == 0:
            datablocks.remove(datablock)

scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 24
scene.cycles.use_denoising = True
scene.render.resolution_x = 1440
scene.render.resolution_y = 1000
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.film_transparent = False
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.world.color = (0.19, 0.23, 0.22)
scene.render.filepath = str(RENDER_PATH)


def material(name, color, roughness=0.84, texture=0.0, metallic=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    shader = next((node for node in nodes if node.type == "BSDF_PRINCIPLED"), None)
    output = next((node for node in nodes if node.type == "OUTPUT_MATERIAL"), None)
    shader = shader or nodes.new("ShaderNodeBsdfPrincipled")
    output = output or nodes.new("ShaderNodeOutputMaterial")
    if not any(link.from_node == shader and link.to_node == output for link in links):
        links.new(shader.outputs["BSDF"], output.inputs["Surface"])
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metallic
    if texture > 0:
        tex = nodes.new("ShaderNodeTexNoise")
        tex.inputs["Scale"].default_value = 3.2
        tex.inputs["Detail"].default_value = 2.0
        tex.inputs["Roughness"].default_value = 0.72
        ramp = nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = 0.27
        ramp.color_ramp.elements[0].color = (*(component * 0.78 for component in color), 1)
        ramp.color_ramp.elements[1].position = 0.74
        ramp.color_ramp.elements[1].color = (*(min(1.0, component * 1.15 + 0.025) for component in color), 1)
        links.new(tex.outputs["Fac"], ramp.inputs["Fac"])
        links.new(ramp.outputs["Color"], shader.inputs["Base Color"])
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = texture * 0.55
        bump.inputs["Distance"].default_value = 0.045
        links.new(tex.outputs["Fac"], bump.inputs["Height"])
        links.new(bump.outputs["Normal"], shader.inputs["Normal"])
    return mat


plaster = material("Paint • warm worn lime plaster", (0.60, 0.47, 0.32), texture=0.18)
upper = material("Paint • sunlit ochre upper story", (0.72, 0.59, 0.41), texture=0.12)
teal = material("Paint • oxidized shop teal", (0.075, 0.22, 0.21), texture=0.08)
deep_teal = material("Paint • shadowed teal", (0.035, 0.09, 0.09))
clay = material("Paint • faded terracotta", (0.55, 0.20, 0.12), texture=0.08)
cream = material("Paint • aged ivory", (0.83, 0.73, 0.55), texture=0.05)
dark = material("Paint • deep recess", (0.045, 0.055, 0.05))
roof = material("Paint • weathered roof tile", (0.19, 0.17, 0.14), texture=0.11)
road = material("Paint • asphalt brushwork", (0.14, 0.17, 0.17), texture=0.24)
pavement = material("Paint • warm stone", (0.52, 0.45, 0.34), texture=0.15)
wood = material("Paint • old timber", (0.27, 0.19, 0.12), texture=0.1)
metal = material("Paint • aged iron", (0.13, 0.16, 0.15), roughness=0.48, metallic=0.34)
glass = material("Paint • bottle green glass", (0.085, 0.19, 0.18), roughness=0.25)
paper = [material(f"Flyer paper {i}", c, texture=0.08) for i, c in enumerate([
    (0.79, 0.67, 0.46), (0.74, 0.73, 0.59), (0.60, 0.32, 0.21), (0.56, 0.63, 0.57)
])]
leaf_mats = [material("Leaf • deep green", (0.13, 0.24, 0.14)), material("Leaf • sunlit green", (0.28, 0.38, 0.18))]


def cube(name, loc, scale, mat, bevel=0.035):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if mat:
        obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new("Soft chipped edges", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        obj.modifiers.new("Weighted corner normals", "WEIGHTED_NORMAL")
    return obj


def uv_sphere(name, loc, scale, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return obj


def cylinder(name, loc, radius, depth, mat, vertices=12, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth,
                                       location=loc, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(mat)
    bevel = obj.modifiers.new("Soft worn edge", "BEVEL")
    bevel.width = min(radius * 0.13, 0.035)
    bevel.segments = 2
    obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
    return obj


def torus(name, loc, major, minor, mat, rotation=(math.pi / 2, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=24,
                                    minor_segments=8, location=loc, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(mat)
    return obj


def text_obj(name, body, loc, size, mat, rotation=(math.pi / 2, 0, 0), align="CENTER"):
    curve = bpy.data.curves.new(name, "FONT")
    curve.body = body
    curve.size = size
    curve.align_x = align
    curve.extrude = 0.001
    obj = bpy.data.objects.new(name, curve)
    scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rotation
    obj.data.materials.append(mat)
    return obj


# Street plane and raised, continuous sidewalk keep the playable route unambiguous.
cube("Road • broad dark value plane", (0, -5.8, -0.24), (23, 15, 0.42), road, 0.08)
cube("Sidewalk • continuous foreground path", (0, -2.0, 0.0), (20, 2.4, 0.32), pavement, 0.06)
for i in range(20):
    x = -9.5 + i
    cube(f"Curb stone {i:02}", (x, -3.25, 0.16), (0.93, 0.34, 0.35), cream if i % 4 else pavement, 0.045)
    if i % 2 == 0:
        cube(f"Pavement joint {i:02}", (x, -2.0, 0.168), (0.018, 2.0, 0.008), wood, 0.0)
for x in (-7.8, -2.7, 2.7, 7.8):
    cube(f"Worn ochre road dash {x}", (x, -6.8, -0.012), (1.4, 0.11, 0.018), cream, 0.01)

# Main shophouse massing: two readable bays with a distinctive shaded shopfront.
cube("Main shophouse • ground floor", (-0.7, 2.65, 2.0), (11.6, 1.55, 4.0), plaster, 0.055)
cube("Main shophouse • upper story", (-0.7, 2.72, 5.7), (11.6, 1.5, 3.35), upper, 0.05)
cube("Deep eave shadow band", (-0.7, 1.88, 4.05), (12.0, 0.18, 0.26), dark, 0.025)
cube("Tile roof slab", (-0.7, 2.68, 7.5), (12.1, 2.1, 0.24), roof, 0.06)
for x in [i * 0.34 - 6.5 for i in range(36)]:
    cube(f"Roof tile brush line {x:.2f}", (x, 1.68, 7.52), (0.045, 1.78, 0.035), wood, 0.012)

# Ground floor portals and shutters.
for center, label, signmat, awning_a, awning_b in [
    (-3.55, "TẠP HÓA", clay, clay, cream),
    (2.2, "CÀ PHÊ", teal, teal, cream),
]:
    cube(f"Shop {label} recess", (center, 1.84, 1.72), (4.85, 0.10, 2.7), dark, 0.02)
    cube(f"Shop {label} roller shutter", (center - 0.75, 1.76, 1.46), (2.35, 0.12, 2.25), deep_teal, 0.02)
    for slat in range(11):
        cube(f"Shutter slat {label} {slat}", (center - 0.75, 1.675, 0.5 + slat * 0.18), (2.22, 0.025, 0.025), teal, 0.007)
    cube(f"Shop {label} doorway", (center + 1.35, 1.76, 1.45), (1.18, 0.16, 2.55), wood, 0.035)
    cube(f"Shop {label} door glass", (center + 1.35, 1.665, 1.64), (0.76, 0.035, 1.3), glass, 0.02)
    cube(f"Shop {label} transom", (center + 1.35, 1.66, 2.4), (0.78, 0.04, 0.23), cream, 0.01)
    cube(f"Shop sign board {label}", (center, 1.68, 3.38), (4.75, 0.25, 0.58), signmat, 0.025)
    text_obj(f"Readable Vietnamese sign {label}", label, (center, 1.535, 3.35), 0.38, cream)
    for stripe in range(10):
        width = 0.46
        cube(f"Striped awning {label} {stripe}", (center - 2.07 + stripe * width, 1.0, 3.03),
             (width + 0.015, 1.25, 0.16), awning_a if stripe % 2 == 0 else awning_b, 0.025)
    cube(f"Awning valance {label}", (center, 0.39, 2.92), (4.62, 0.10, 0.20), awning_b, 0.035)

# Upper floor windows, shutters, balcony line and potted accents.
for i, x in enumerate((-5.0, -2.2, 0.6, 3.4)):
    cube(f"Window shadow {i}", (x, 1.90, 5.9), (1.82, 0.13, 1.75), wood, 0.025)
    cube(f"Window glass {i}", (x, 1.81, 5.9), (1.55, 0.06, 1.48), glass, 0.02)
    for side in (-1, 1):
        cube(f"Green shutter {i}.{side}", (x + side * 0.70, 1.70, 5.9), (0.20, 0.11, 1.55), teal, 0.025)
    cube(f"Window lintel {i}", (x, 1.69, 6.82), (2.02, 0.24, 0.15), cream, 0.025)
    cube(f"Balcony rail top {i}", (x, 1.34, 4.66), (2.25, 0.09, 0.09), metal, 0.025)
    for post in range(7):
        cube(f"Balcony baluster {i}.{post}", (x - 1.0 + post * 0.34, 1.34, 4.39), (0.045, 0.05, 0.53), metal, 0.012)

# Alley cut-through on the right with a distinct cool, deep value and visible steps.
cube("Alley return wall", (6.2, 4.1, 3.5), (1.35, 6.2, 7.0), material("Alley plaster", (0.30, 0.34, 0.30), texture=0.14), 0.04)
cube("Alley dark portal", (5.1, 1.70, 1.75), (1.3, 0.14, 3.0), dark, 0.01)
cube("Alley cool depth wall", (5.1, 4.85, 2.2), (1.25, 0.14, 4.1), deep_teal, 0.01)
cube("Alley lane stone path", (5.55, -2.35, 0.0), (1.45, 6.8, 0.14), pavement, 0.025)
for i in range(8):
    cube(f"Alley paving joint {i}", (5.55, -5.45 + i * 0.82, 0.078), (1.34, 0.025, 0.012), wood, 0.003)
# Street-facing details turn the return wall into a readable, inhabited alley edge.
for i, y in enumerate((2.1, 4.15, 6.0)):
    cube(f"Return wall window recess {i}", (6.90, y, 4.45), (0.08, 1.22, 1.55), dark, 0.025)
    cube(f"Return wall louver {i}", (6.955, y, 4.45), (0.045, 0.99, 1.28), teal if i != 1 else clay, 0.015)
    for slat in range(6):
        cube(f"Return wall shutter slat {i}.{slat}", (6.982, y, 3.97 + slat * 0.18), (0.02, 0.92, 0.028), cream, 0.006)
cube("Alley service door", (6.91, 1.05, 1.48), (0.08, 1.18, 2.65), wood, 0.035)
cube("Alley service door inset", (6.965, 1.05, 1.56), (0.035, 0.76, 1.62), teal, 0.025)
cube("Alley door lintel", (6.98, 1.05, 2.92), (0.18, 1.42, 0.16), cream, 0.02)
cube("Alley layered flyer board", (6.95, 5.05, 1.88), (0.08, 1.55, 1.34), wood, 0.025)
for i, (y, z, sy, sz) in enumerate(((4.55, 2.05, .45, .82), (5.02, 2.15, .48, .98), (5.56, 1.96, .48, .76), (5.12, 1.48, .86, .42))):
    cube(f"Alley flyer {i}", (7.005, y, z), (0.025, sy, sz), paper[i % len(paper)], 0.005)
    cube(f"Alley flyer ink {i}", (7.023, y, z + sz * .2), (0.012, sy * .62, 0.035), clay if i % 2 == 0 else teal, 0.002)
for step in range(4):
    cube(f"Alley threshold step {step}", (4.8, 0.10 + step * 0.08, -2.55 - step * 0.34),
         (1.65 - step * 0.1, 0.18, 0.48), pavement, 0.035)
text_obj("Alley marker", "HẺM 12", (5.04, 1.58, 3.12), 0.24, cream)

# Layered, torn paper posters clustered at eye level; marks remain abstract, readable only as graphic shapes.
poster_specs = [(-5.45, 1.2, 0.56, 0.92), (-4.81, 1.35, 0.72, 1.12), (-4.05, 1.17, 0.52, 0.82),
                (-3.49, 1.32, 0.68, 1.05), (-4.85, 0.56, 0.85, 0.42), (-3.96, 0.55, 0.66, 0.50)]
for i, (x, z, w, h) in enumerate(poster_specs):
    cube(f"Flyer paper layer {i}", (x, 1.64 - i * 0.008, z), (w, 0.045, h), paper[i % len(paper)], 0.006)
    cube(f"Flyer headline brush {i}", (x - w * 0.06, 1.606 - i * 0.008, z + h * 0.24), (w * 0.7, 0.018, h * 0.07),
         clay if i % 2 == 0 else teal, 0.002)
    for line in range(3):
        cube(f"Flyer ink line {i}.{line}", (x - w * 0.03, 1.603 - i * 0.008, z + h * (0.04 - line * 0.12)),
             (w * (0.55 - line * 0.06), 0.012, 0.018), wood, 0.001)

# Stoops, low plastic stools, crates and pots establish scale and lived-in routine.
for i, x in enumerate((-6.0, -5.25, -4.5, -2.6)):
    cube(f"Street stool seat {i}", (x, -1.04, 0.43), (0.42, 0.38, 0.11), clay if i % 2 == 0 else teal, 0.04)
    for dx in (-0.14, 0.14):
        for dy in (-0.11, 0.11):
            cube(f"Street stool leg {i}.{dx}.{dy}", (x + dx, -1.04 + dy, 0.22), (0.045, 0.045, 0.36), metal, 0.012)
for i, x in enumerate((3.4, 4.25)):
    cube(f"Market crate {i}", (x, -0.85, 0.50 + i * 0.55), (0.74, 0.68, 0.82), wood, 0.045)
    for slat in range(4):
        cube(f"Crate face grain {i}.{slat}", (x - 0.27 + slat * 0.18, -1.20, 0.50 + i * 0.55), (0.025, 0.02, 0.67), cream, 0.008)

for i, x in enumerate((-0.8, 2.8, 7.4)):
    cylinder(f"Terracotta planter {i}", (x, -1.18, 0.47), 0.33, 0.68, clay, 9)
    cylinder(f"Planter dark soil {i}", (x, -1.18, 0.83), 0.275, 0.06, dark, 12)
    for leaf in range(7):
        angle = leaf * math.tau / 7
        leaf_obj = uv_sphere(f"Planter leaf {i}.{leaf}",
            (x + math.cos(angle) * 0.22, -1.18 + math.sin(angle) * 0.18, 1.20 + (leaf % 3) * 0.08),
            (0.13, 0.11, 0.46), leaf_mats[leaf % 2])
        leaf_obj.rotation_euler[1] = math.cos(angle) * 0.32
        leaf_obj.rotation_euler[0] = math.sin(angle) * 0.30

# Parked scooter with legible wheel/body/seat silhouette, kept out of the route.
sx, sy = -8.1, -4.2
for x in (sx - 0.72, sx + 0.72):
    torus("Scooter rubber wheel", (x, sy, 0.43), 0.30, 0.07, dark)
    cylinder("Wheel hub", (x, sy - 0.02, 0.43), 0.095, 0.10, metal, 12, (math.pi/2, 0, 0))
cube("Scooter curved body", (sx, sy, 0.78), (1.42, 0.39, 0.42), teal, 0.15)
cube("Scooter seat", (sx - 0.12, sy, 1.08), (0.76, 0.35, 0.16), dark, 0.07)
cube("Scooter front cowling", (sx + 0.59, sy, 0.86), (0.38, 0.43, 0.62), cream, 0.12)
uv_sphere("Scooter headlamp", (sx + 0.80, sy - 0.225, 0.96), (0.15, 0.055, 0.13), cream)
cylinder("Scooter steering stem", (sx + 0.57, sy, 1.25), 0.035, 0.55, metal, 10, (0, 0.20, 0))
cube("Scooter handlebars", (sx + 0.57, sy, 1.48), (0.64, 0.07, 0.06), metal, 0.025)

# Wall-mounted air conditioners and hanging power lines.
for i, x in enumerate((-5.4, 3.6, 7.2)):
    cube(f"Air conditioner casing {i}", (x, 1.70, 4.22 if i < 2 else 5.2), (0.92, 0.55, 0.48), cream, 0.05)
    torus(f"Air conditioner fan guard {i}", (x, 1.39, 4.22 if i < 2 else 5.2), 0.15, 0.018, metal, (math.pi/2, 0, 0))
for i, y in enumerate((1.1, 1.55, 2.05)):
    points = [(-10, y, 8.2 + (i % 2) * .25), (-5, y - .18, 7.85), (0, y + .04, 8.0), (5, y - .15, 7.72), (10, y, 7.95)]
    curve = bpy.data.curves.new(f"Overhead cable curve {i}", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 0.018 if i == 0 else 0.012
    curve.bevel_resolution = 2
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for bp, p in zip(spline.bezier_points, points):
        bp.co = p
        bp.handle_left_type = "AUTO"
        bp.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(f"Overhead cable {i}", curve)
    scene.collection.objects.link(obj)
    obj.data.materials.append(metal)

# Warm/cool light split and an oblique, high gameplay-distance camera.
world = bpy.data.worlds.new("Saigon dusk • blue ambient") if not bpy.data.worlds else bpy.data.worlds[0]
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.22, 0.32, 0.34, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.28

sun_data = bpy.data.lights.new("Late afternoon warm sun", "AREA")
sun_data.energy = 1150
sun_data.shape = "DISK"
sun_data.size = 8
sun = bpy.data.objects.new("Late afternoon warm sun", sun_data)
scene.collection.objects.link(sun)
sun.location = (-7, -8, 13)
sun.rotation_euler = (math.radians(24), math.radians(-28), math.radians(-28))

fill_data = bpy.data.lights.new("Cool alley bounce", "AREA")
fill_data.energy = 420
fill_data.color = (0.50, 0.72, 0.78)
fill_data.shape = "DISK"
fill_data.size = 7
fill = bpy.data.objects.new("Cool alley bounce", fill_data)
scene.collection.objects.link(fill)
fill.location = (5, 1, 8)
fill.rotation_euler = (Vector((2, 0, 2.0)) - fill.location).to_track_quat("-Z", "Y").to_euler()

camera_data = bpy.data.cameras.new("Gameplay • high oblique")
camera = bpy.data.objects.new("Gameplay • high oblique", camera_data)
scene.collection.objects.link(camera)
camera.location = (13.5, -18.5, 17.5)
target = Vector((0.0, -0.1, 2.6))
camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
camera_data.type = "ORTHO"
camera_data.ortho_scale = 20.8
scene.camera = camera

# Subtle atmosphere only; local contrast and the doorway remain readable.
scene.render.image_settings.color_depth = "8"
scene.world.color = (0.2, 0.25, 0.24)
scene.render.filepath = str(RENDER_PATH)
scene.render.resolution_percentage = 100
scene.render.resolution_x = 1440
scene.render.resolution_y = 1000
scene.camera.data.lens = 50
scene.render.use_file_extension = True

# A tidy collection hierarchy makes later edits in Blender straightforward.
root = scene.collection
for name in ("Architecture", "Street and route", "Posters and signs", "Street props", "Lighting and camera"):
    coll = bpy.data.collections.new(name)
    root.children.link(coll)
# Reclassify objects by name while keeping generated scene objects in root only briefly.
for obj in list(scene.objects):
    n = obj.name.lower()
    if obj.type in {"LIGHT", "CAMERA"} or "cable" in n:
        target_coll = bpy.data.collections["Lighting and camera"]
    elif "flyer" in n or "poster" in n or "sign" in n or "readable vietnamese" in n:
        target_coll = bpy.data.collections["Posters and signs"]
    elif any(word in n for word in ("road", "sidewalk", "curb", "pavement", "alley threshold", "dash")):
        target_coll = bpy.data.collections["Street and route"]
    elif any(word in n for word in ("stool", "crate", "planter", "scooter", "air conditioner", "wheel hub")):
        target_coll = bpy.data.collections["Street props"]
    else:
        target_coll = bpy.data.collections["Architecture"]
    for coll in list(obj.users_collection):
        coll.objects.unlink(obj)
    target_coll.objects.link(obj)

# Save an editable scene and render a review frame.
bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_PATH))
bpy.ops.render.render(write_still=True)
print(f"SAVED_BLEND={BLEND_PATH}")
print(f"SAVED_RENDER={RENDER_PATH}")
