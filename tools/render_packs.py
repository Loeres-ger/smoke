"""Renders Smoke's collector cigarette packs (closed and open) with Blender.

Run from the project root:
  blender -b --python tools/render_packs.py -- public/packs

Writes <pack>-closed.png and <pack>-open.png with a transparent background.
"""
import math
import os
import sys

import bpy

OUT_DIR = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "public/packs"

# Pack dimensions (cm): width x depth x height, lid height.
W, D, H, LID = 5.5, 2.2, 8.8, 2.3

PACKS = {
    "light-blue": {
        "name": "LIGHT BLUE",
        "body": (0.95, 0.96, 0.98),
        "band": (0.10, 0.36, 0.88),
        "accent": (0.10, 0.36, 0.88),
        "text": (0.05, 0.16, 0.45),
        "metal": 0.0,
    },
    "menthol-royal": {
        "name": "MENTHOL\nROYAL",
        "body": (0.26, 0.08, 0.52),
        "band": (0.10, 0.75, 0.55),
        "accent": (0.80, 0.80, 0.85),
        "text": (0.95, 0.95, 1.0),
        "metal": 0.0,
    },
    "golden-filter": {
        "name": "GOLDEN\nFILTER",
        "body": (0.025, 0.025, 0.03),
        "band": (0.85, 0.62, 0.18),
        "accent": (0.85, 0.62, 0.18),
        "text": (1.0, 0.82, 0.42),
        "metal": 1.0,
    },
}


def material(name, color, metallic=0.0, roughness=0.45):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    return mat


def box(name, size, location, mat, bevel=0.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        mod = obj.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 3
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def text(body, location, size, mat, extrude=0.01):
    curve = bpy.data.curves.new("label", "FONT")
    curve.body = body
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    curve.size = size
    curve.extrude = extrude
    curve.space_line = 0.85
    obj = bpy.data.objects.new("label", curve)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (math.radians(90), 0, 0)
    obj.data.materials.append(mat)
    return obj


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 64
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.resolution_x = 640
    scene.render.resolution_y = 800
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Punchy"
    scene.view_settings.exposure = 0.35
    world = bpy.data.worlds.new("world")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.35
    scene.world = world
    return scene


def lights_and_camera(scene):
    def area(name, location, energy, size):
        data = bpy.data.lights.new(name, "AREA")
        data.energy = energy
        data.size = size
        obj = bpy.data.objects.new(name, data)
        scene.collection.objects.link(obj)
        obj.location = location
        direction = obj.location.normalized()
        obj.rotation_euler = (-direction).to_track_quat("-Z", "Y").to_euler()
        obj.location = (location[0], location[1], location[2])
        return obj

    target = bpy.data.objects.new("target", None)
    scene.collection.objects.link(target)
    target.location = (0, 0, H * 0.52)

    for name, loc, energy, size in [
        ("key", (-9, -12, 16), 4200, 8),
        ("fill", (12, -8, 6), 1500, 10),
        ("rim", (2, 14, 14), 3000, 6),
    ]:
        light = area(name, loc, energy, size)
        track = light.constraints.new("TRACK_TO")
        track.target = target

    cam_data = bpy.data.cameras.new("cam")
    cam_data.lens = 86
    cam = bpy.data.objects.new("cam", cam_data)
    scene.collection.objects.link(cam)
    cam.location = (9, -26, 15)
    track = cam.constraints.new("TRACK_TO")
    track.target = target
    scene.camera = cam


def build_pack(spec, open_lid):
    body_mat = material("body", spec["body"], roughness=0.35)
    band_mat = material("band", spec["band"], metallic=spec["metal"], roughness=0.25)
    accent_mat = material("accent", spec["accent"], metallic=spec["metal"], roughness=0.25)
    text_mat = material("text", spec["text"], metallic=spec["metal"] * 0.6, roughness=0.2)
    warn_mat = material("warning", (0.97, 0.97, 0.97), roughness=0.6)
    warn_border = material("warning-border", (0.02, 0.02, 0.02), roughness=0.6)
    warn_text = material("warning-text", (0.02, 0.02, 0.02), roughness=0.6)
    foil_mat = material("foil", (0.85, 0.85, 0.88), metallic=1.0, roughness=0.2)
    cork_mat = material("cork", (0.80, 0.45, 0.16), roughness=0.7)
    paper_mat = material("paper", (0.96, 0.95, 0.92), roughness=0.6)

    body_h = H - LID
    pack = bpy.data.objects.new("pack", None)
    bpy.context.collection.objects.link(pack)

    parts = [box("body", (W, D, body_h), (0, 0, body_h / 2), body_mat)]
    front = -D / 2 - 0.012
    # Colour band, pack name and a (self-aware) warning label on the front.
    parts.append(box("band", (W + 0.01, D + 0.024, 0.7), (0, 0, body_h * 0.62), band_mat, bevel=0.02))
    parts.append(text(spec["name"], (0, front - 0.01, body_h * 0.86), 0.72, text_mat, extrude=0.02))
    parts.append(box("warn-border", (W * 0.86, 0.02, 2.25), (0, front, 1.45), warn_border, bevel=0))
    parts.append(box("warn", (W * 0.82, 0.02, 2.05), (0, front - 0.012, 1.45), warn_mat, bevel=0))
    parts.append(text("Rauchen gefährdet\nIhren Rang", (0, front - 0.03, 1.45), 0.38, warn_text, extrude=0.004))

    # Lid, hinged at the back top edge of the body.
    hinge = bpy.data.objects.new("hinge", None)
    bpy.context.collection.objects.link(hinge)
    hinge.location = (0, D / 2, body_h)
    lid = box("lid", (W + 0.03, D + 0.03, LID), (0, -D / 2, LID / 2), body_mat)
    logo = text("SMOKE", (0, -D - 0.035, LID * 0.5), 0.5, accent_mat, extrude=0.015)
    for obj in (lid, logo):
        obj.parent = hinge
    if open_lid:
        hinge.rotation_euler = (math.radians(-112), 0, 0)
        # Inner collar, foil and filters peeking out of the open pack.
        parts.append(box("collar", (W - 0.25, 0.08, 1.0), (0, -D / 2 + 0.12, body_h + 0.3), paper_mat, bevel=0.01))
        parts.append(box("foil", (W - 0.3, D - 0.3, 0.5), (0, 0.1, body_h + 0.15), foil_mat, bevel=0.03))
        for row, y in enumerate((-0.42, 0.42)):
            count = 7 if row == 0 else 6
            for i in range(count):
                x = (i - (count - 1) / 2) * 0.74
                bpy.ops.mesh.primitive_cylinder_add(radius=0.36, depth=1.4, location=(x, y + 0.1, body_h + 0.55))
                cig = bpy.context.active_object
                bpy.ops.object.shade_smooth()
                cig.data.materials.append(cork_mat)
                parts.append(cig)
    for obj in parts + [hinge]:
        if obj.parent is None:
            obj.parent = pack
    pack.rotation_euler = (0, 0, math.radians(-22))
    return pack


def render(scene, path):
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("rendered", path)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for key, spec in PACKS.items():
        for state in ("closed", "open"):
            scene = reset_scene()
            lights_and_camera(scene)
            build_pack(spec, open_lid=(state == "open"))
            render(scene, os.path.abspath(os.path.join(OUT_DIR, f"{key}-{state}.png")))


main()
