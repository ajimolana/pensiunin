"""Builds the Pensiunin turtle in Blender and renders it.

    blender --background --factory-startup --python scripts/mascot.py -- <out_dir> [view or pose ...]

Writes mascot/turtle.blend and one transparent PNG per requested view or pose.
Sizes come from the turnaround drawings: 1 unit = 100 px of the 1024 px front view.
"""

import math
import sys
from pathlib import Path

import bpy
import numpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent.parent

DOME_BASE, DOME_TOP = 1.7, 5.65
DOME_RX, DOME_RY = 3.74, 3.15
HEAD_C, HEAD_R, HEAD_N = Vector((0, -3.5, 2.02)), (2.55, 1.85, 1.96), 2.25


def linear(hex_color):
    def channel(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4

    return tuple(channel(int(hex_color[i : i + 2], 16)) for i in (0, 2, 4))


def ramp(stops, z):
    """Color at height z from [(z, "rrggbb"), ...] sorted by z."""
    if z <= stops[0][0]:
        return linear(stops[0][1])
    for (z0, c0), (z1, c1) in zip(stops, stops[1:]):
        if z <= z1:
            t = (z - z0) / (z1 - z0)
            return tuple(a + (b - a) * t for a, b in zip(linear(c0), linear(c1)))
    return linear(stops[-1][1])


SHELL = [(1.7, "0298ae"), (3.4, "04c3cd"), (5.6, "4df2f4")]
RIM = [(0.6, "046c72"), (1.9, "0c969b")]
SKIN = [(0.0, "7fd6b2"), (1.6, "a9eed3"), (3.9, "d2fcea")]


def material(name, color=None, roughness=0.55):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Specular IOR Level"].default_value = 0.3
    if color:
        bsdf.inputs["Base Color"].default_value = (*linear(color), 1)
    else:
        attr = mat.node_tree.nodes.new("ShaderNodeAttribute")
        attr.attribute_name = "col"
        mat.node_tree.links.new(attr.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


def mesh_object(name, verts, faces, mat, colors=None, parent=None):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.polygons.foreach_set("use_smooth", [True] * len(faces))
    if colors:
        attr = mesh.color_attributes.new("col", "FLOAT_COLOR", "POINT")
        attr.data.foreach_set("color", [v for c in colors for v in (*c, 1)])
    mesh.materials.append(mat)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    if parent:
        obj.parent = parent
        obj.matrix_parent_inverse = parent.matrix_world.inverted()
    return obj


def surface(rows, cols, point):
    """A grid closed around the vertical axis; point(u, v) with u, v in 0..1."""
    verts = [point(c / cols, r / rows) for r in range(rows + 1) for c in range(cols)]
    faces = [
        (r * cols + c, r * cols + (c + 1) % cols, (r + 1) * cols + (c + 1) % cols, (r + 1) * cols + c)
        for r in range(rows)
        for c in range(cols)
    ]
    return verts, faces


def blob(name, center, radii, mat, n=2.0, floor=None, parent=None, spin=0.0):
    """A superellipsoid, optionally flattened where it rests on the floor."""

    def point(u, v):
        a, b = u * math.tau, (v - 0.5) * math.pi
        d = (math.cos(b) * math.cos(a), math.cos(b) * math.sin(a), math.sin(b))
        k = sum(abs(x / r) ** n for x, r in zip(d, radii)) ** (-1 / n)
        x, y, z = (x * k for x in d)
        x, y = x * math.cos(spin) - y * math.sin(spin), x * math.sin(spin) + y * math.cos(spin)
        p = Vector((x, y, z)) + Vector(center)
        if floor is not None:
            p.z = max(p.z, floor)
        return p

    verts, faces = surface(64, 96, point)
    return mesh_object(name, verts, faces, mat, [ramp(SKIN, p.z) for p in verts], parent)


# --- shell ---------------------------------------------------------------


def dome_point(a, up):
    """Point on the shell dome: angle a around it, up from 0 (base) to pi/2 (top)."""
    r = max(math.cos(up), 0) ** 0.94
    z = DOME_BASE + (DOME_TOP - DOME_BASE) * math.sin(up)
    return Vector((DOME_RX * r * math.cos(a), DOME_RY * r * math.sin(a), z))


def on_dome(x, y):
    """The dome point above (x, y)."""
    a = math.atan2(y / DOME_RY, x / DOME_RX)
    r = min(math.hypot(x / DOME_RX, y / DOME_RY), 1)
    return dome_point(a, math.acos(r ** (1 / 0.94)))


def seam_points(steps=220):
    """A turtle's plates: a hexagon on top, and a seam from each corner down to the rim."""
    crown = math.radians(53)  # how far up the dome the hexagon's corners sit
    azimuths = [math.radians(a) for a in (0, 52, 128, 180, 232, 308)]  # -90 faces the viewer
    corners = [dome_point(a, crown) for a in azimuths]
    points = []
    for a, start, end in zip(azimuths, corners, corners[1:] + corners[:1]):
        for i in range(steps + 1):
            t = i / steps
            points.append(dome_point(a, crown * (1 - t)))
            points.append(on_dome(*start.lerp(end, t).xy))
    return points


def build_shell(mat):
    seams = seam_points()
    cells = {}
    for p in seams:
        cells.setdefault(tuple(int(math.floor(v / 0.3)) for v in p), []).append(p)

    def seam_distance(p):
        base = [int(math.floor(v / 0.3)) for v in p]
        near = (
            q
            for i in (-1, 0, 1)
            for j in (-1, 0, 1)
            for k in (-1, 0, 1)
            for q in cells.get((base[0] + i, base[1] + j, base[2] + k), ())
        )
        return min(((p - q).length for q in near), default=1.0)

    colors = []

    def point(u, v):
        p = dome_point(u * math.tau, v * math.pi / 2)
        d = seam_distance(p)
        shoulder = max(0, 1 - d / 0.24) ** 2
        groove = max(0, 1 - d / 0.07)
        shade = 1 - 0.38 * groove
        colors.append(tuple(c * shade for c in ramp(SHELL, p.z)))
        inward = Vector((p.x, p.y, p.z - DOME_BASE)).normalized()
        return p - inward * (0.09 * shoulder + 0.04 * groove)

    verts, faces = surface(300, 600, point)
    mesh_object("shell", verts, faces, mat, colors)

    # The rim: a rounded band around the foot of the dome.
    def rim(u, v):
        a, b = u * math.tau, (v - 0.5) * math.pi
        out = math.copysign(abs(math.cos(b)) ** 0.5, math.cos(b))
        up = math.copysign(abs(math.sin(b)) ** 0.7, math.sin(b))
        return Vector(((DOME_RX + 0.17) * out * math.cos(a), (DOME_RY + 0.17) * out * math.sin(a), 1.25 + 0.6 * up))

    verts, faces = surface(48, 240, rim)
    mesh_object("rim", verts, faces, mat, [ramp(RIM, p.z) for p in verts])


def inside_shell(p):
    up = math.asin(min(max((p.z - DOME_BASE) / (DOME_TOP - DOME_BASE), 0), 1))
    return math.hypot(p.x / DOME_RX, p.y / DOME_RY) <= math.cos(up) ** 0.94


def junction(around):
    """Where the head's surface enters the shell, at this angle around the head."""
    for step in range(401):
        along = math.pi / 2 - math.pi * step / 400  # from the nose to the back of the head
        d = (math.cos(along) * math.cos(around), -math.sin(along), math.cos(along) * math.sin(around))
        k = sum(abs(x / r) ** HEAD_N for x, r in zip(d, HEAD_R)) ** (-1 / HEAD_N)
        p = HEAD_C + Vector(d) * k
        if inside_shell(p):
            return p


def build_collar(mat):
    """The edge of the shell's front opening: it keeps head and shell two separate things."""
    steps = 160
    path = [junction(math.radians(-25 + 230 * i / steps)) for i in range(steps + 1)]  # over the head
    path = [p for p in path if p]
    last = len(path) - 1

    # carry one frame along the path so the tube never twists
    frames, side = [], Vector((0, 1, 0))
    for i, p in enumerate(path):
        along = (path[min(i + 1, last)] - path[max(i - 1, 0)]).normalized()
        side = (side - along * side.dot(along)).normalized()
        frames.append((p, side.copy(), along.cross(side)))

    def tube(u, v):
        p, a, b = frames[round(v * last)]
        radius = 0.24 * min(1, 0.3 + 14 * min(v, 1 - v))  # rounded off at both ends
        return p + (a * math.cos(u * math.tau) + b * math.sin(u * math.tau)) * radius

    verts, faces = surface(last, 32, tube)
    mesh_object("collar", verts, faces, mat, [ramp(RIM, p.z) for p in verts])


# --- face ----------------------------------------------------------------


def on_face(x, z, lift=0.0):
    a, b, c = HEAD_R
    inside = max(1 - abs(x / a) ** HEAD_N - abs((z - HEAD_C.z) / c) ** HEAD_N, 0)
    return Vector((x, HEAD_C.y - b * inside ** (1 / HEAD_N) - lift, z))


def bezier(p0, p1, p2, p3, steps):
    for i in range(steps + 1):
        t = i / steps
        yield tuple(
            (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t**2 * c + t**3 * d
            for a, b, c, d in zip(p0, p1, p2, p3)
        )


def stroke(name, points, mat, parent, radius=0.115):
    """A rounded line drawn on the face through (x, z) control points."""
    path = [on_face(x, z, 0.02) for x, z in bezier(*points, steps=40)]
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth, curve.bevel_resolution = radius, 8
    spline = curve.splines.new("POLY")
    spline.points.add(len(path) - 1)
    for sp, p in zip(spline.points, path):
        sp.co = (*p, 1)
    curve.materials.append(mat)
    line = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(line)
    line.parent = parent
    line.matrix_parent_inverse = parent.matrix_world.inverted()
    ends = [line]
    for p in (path[0], path[-1]):
        ends.append(ball(name + "_cap", p, (radius,) * 3, mat, parent))
    return ends


def ball(name, center, radii, mat, parent):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=center)
    obj = bpy.context.object
    obj.name, obj.scale = name, radii
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    obj.parent = parent
    obj.matrix_parent_inverse = parent.matrix_world.inverted()
    return obj


def patch(name, cx, cz, rx, rz, mat, parent, half=False):
    """An oval painted onto the face; half keeps the lower half only."""
    verts = [on_face(cx, cz, 0.035)]
    rings, cols = 8, 48
    for r in range(1, rings + 1):
        for c in range(cols):
            t, a = r / rings, c / cols * math.tau
            lift = 0.035 if r < rings else 0.0
            verts.append(on_face(cx + rx * t * math.cos(a), cz + rz * t * (min(math.sin(a), 0) if half else math.sin(a)), lift))
    faces = [(0, 1 + c, 1 + (c + 1) % cols) for c in range(cols)]
    for r in range(rings - 1):
        a, b = 1 + r * cols, 1 + (r + 1) * cols
        faces += [(a + c, b + c, b + (c + 1) % cols, a + (c + 1) % cols) for c in range(cols)]
    return mesh_object(name, verts, faces, mat, parent=parent)


def build_face(head):
    ink = material("ink", "1c2030", 0.45)
    blush = material("blush", "ff9f86", 0.6)
    eyes = {"happy": [], "calm": [], "open": []}
    for side in (-1, 1):
        x = lambda v: side * v
        eyes["happy"] += stroke("eye_happy", ((x(1.86), 1.9), (x(1.62), 2.36), (x(1.08), 2.36), (x(0.86), 1.9)), ink, head)
        eyes["calm"] += stroke("eye_calm", ((x(1.82), 2.18), (x(1.58), 1.86), (x(1.12), 1.86), (x(0.9), 2.18)), ink, head)
        eyes["open"].append(ball("eye_open", on_face(x(1.35), 2.12, -0.02), (0.27, 0.13, 0.36), ink, head))
        eyes["open"].append(ball("eye_glint", on_face(x(1.35) - 0.08, 2.27, 0.13), (0.08,) * 3, material("glint", "ffffff"), head))
        patch("blush", x(1.82), 1.45, 0.37, 0.22, blush, head)
    mouths = {
        "smile": stroke("mouth_smile", ((-0.52, 1.56), (-0.25, 1.22), (0.27, 1.22), (0.54, 1.56)), ink, head, 0.095),
        "flat": stroke("mouth_flat", ((-0.3, 1.38), (-0.1, 1.33), (0.12, 1.33), (0.32, 1.38)), ink, head, 0.085),
        "open": [patch("mouth_open", 0, 1.55, 0.48, 0.52, ink, head, half=True)]
        + stroke("mouth_open", ((-0.46, 1.55), (-0.15, 1.55), (0.15, 1.55), (0.46, 1.55)), ink, head, 0.065),
    }
    return eyes, mouths


# --- character -----------------------------------------------------------


def empty(name, at):
    obj = bpy.data.objects.new(name, None)
    obj.location = at
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.update()
    return obj


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    shell_mat, skin = material("shell", roughness=0.68), material("skin")
    rig = {}
    build_shell(shell_mat)
    build_collar(shell_mat)
    blob("belly", (0, 0, 0.75), (3.2, 2.75, 0.55), skin, 2.4)
    blob("tail", (0, 3.25, 0.72), (0.47, 0.5, 0.55), skin)
    # Each limb hangs from an empty at its joint, so a pose is just a rotation.
    rig["head"] = empty("head_joint", (0, -2.6, 1.4))
    blob("head", HEAD_C, HEAD_R, skin, HEAD_N, floor=0.1, parent=rig["head"])
    for side, tag in ((-1, "left"), (1, "right")):
        # "left" is the viewer's left.
        rig["front_" + tag] = empty("front_" + tag + "_joint", (side * 2.25, -2.1, 0.9))
        blob("foot_front_" + tag, (side * 2.82, -2.7, 0.62), (1.05, 1.1, 0.72), skin, 2.2, 0.0, rig["front_" + tag], side * 0.3)
        blob("foot_back_" + tag, (side * 2.85, 1.9, 0.55), (0.98, 0.98, 0.66), skin, 2.2, 0.0, spin=-side * 0.3)
    rig["eyes"], rig["mouths"] = build_face(rig["head"])
    return rig


# Head tilt (x: nod, y: roll, z: turn) and the raised right foot, in degrees.
POSES = {
    "relaxed": {"eyes": "happy", "mouth": "smile"},
    "calculating": {"eyes": "open", "mouth": "flat", "head": (-9, -11, 8)},
    "enough": {"eyes": "happy", "mouth": "open", "head": (-6, 9, -6), "wave": (-12, -58, 0), "lift": 1.25},
    "cheering": {"eyes": "open", "mouth": "smile", "head": (-5, 7, -10), "wave": (-8, -35, 0), "lift": 0.7},
}


def apply_pose(rig, name):
    pose = POSES[name]
    for group, chosen in ((rig["eyes"], pose["eyes"]), (rig["mouths"], pose["mouth"])):
        for key, objects in group.items():
            for obj in objects:
                obj.hide_render = obj.hide_viewport = key != chosen
    rig["head"].rotation_euler = [math.radians(v) for v in pose.get("head", (0, 0, 0))]
    foot = rig["front_right"]
    foot.rotation_euler = [math.radians(v) for v in pose.get("wave", (0, 0, 0))]
    foot.location = (2.25 + 0.45 * bool(pose.get("lift")), -2.1 - 0.5 * bool(pose.get("lift")), 0.9 + pose.get("lift", 0))


# --- studio --------------------------------------------------------------

# name: (azimuth, elevation) in degrees; azimuth 0 faces the turtle.
VIEWS = {"front": (0, 7), "left": (90, 4), "back": (180, 6), "top": (0, 90), "angle": (-32, 18)}


def studio():
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 64
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.resolution_x = scene.render.resolution_y = 1024
    scene.view_settings.view_transform = "Standard"

    world = scene.world = bpy.data.worlds.new("studio")
    world.use_nodes = True
    background = world.node_tree.nodes["Background"]
    background.inputs["Color"].default_value = (1, 1, 1, 1)
    background.inputs["Strength"].default_value = 0.66

    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy, sun.angle = 1.25, math.radians(45)
    light = bpy.data.objects.new("sun", sun)
    light.rotation_euler = (math.radians(32), math.radians(-24), 0)
    scene.collection.objects.link(light)

    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -0.02))
    floor = bpy.context.object
    floor.name, floor.is_shadow_catcher = "floor", True

    camera = bpy.data.cameras.new("camera")
    camera.type, camera.ortho_scale = "ORTHO", 10.4
    cam = bpy.data.objects.new("camera", camera)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return cam


def aim(cam, view):
    azimuth, elevation = (math.radians(v) for v in VIEWS[view])
    target = Vector((0, -0.8 if view in ("left", "top", "angle") else 0, 2.75))
    direction = Vector(
        (math.sin(azimuth) * math.cos(elevation), -math.cos(azimuth) * math.cos(elevation), math.sin(elevation))
    )
    key = bpy.data.objects["sun"]
    key.rotation_euler.z = azimuth  # the key light stays over the camera's left shoulder
    cam.location = target + direction * 40
    cam.rotation_euler = (math.pi / 2 - elevation, 0, azimuth)


def soften_shadow(path):
    """The shadow is the only near-black see-through part; thin it out."""
    image = bpy.data.images.load(path)
    rgba = numpy.empty(len(image.pixels), dtype=numpy.float32)
    image.pixels.foreach_get(rgba)
    px = rgba.reshape(-1, 4)
    shadow = px[:, :3].max(axis=1) < 0.08
    px[shadow, 3] = numpy.maximum(px[shadow, 3] - 0.06, 0) * 0.45  # and drop the faint wash
    image.pixels.foreach_set(rgba)
    image.save()
    bpy.data.images.remove(image)


LAYERS = {
    "1_back": ("foot_back", "tail", "belly"),
    "2_shell": ("shell", "rim", "collar"),
    "3_head": ("head",),
    "4_face": ("eye", "mouth", "blush"),
    "5_feet": ("foot_front",),
}


def render_layers(out):
    scene = bpy.context.scene
    parts = [o for o in scene.objects if o.type in ("MESH", "CURVE") and o.name != "floor"]
    shown = {o.name: o.hide_render for o in parts}
    bpy.data.objects["floor"].hide_render = True
    for layer, prefixes in LAYERS.items():
        for o in parts:
            o.hide_render = shown[o.name] or not o.name.startswith(prefixes)
        scene.render.filepath = str(Path(out) / f"{layer}.png")
        bpy.ops.render.render(write_still=True)
    for o in parts:
        o.hide_render = shown[o.name]


def main():
    out, *wanted = sys.argv[sys.argv.index("--") + 1 :]
    rig = build()
    cam = studio()
    apply_pose(rig, "relaxed")
    aim(cam, "front")
    (ROOT / "mascot").mkdir(exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0  # no .blend1 backups
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "mascot" / "turtle.blend"), compress=True)
    for name in wanted:
        if name == "layers":
            apply_pose(rig, "relaxed")
            aim(cam, "front")
            render_layers(ROOT / "mascot" / "layers")
            continue
        apply_pose(rig, name if name in POSES else "relaxed")
        aim(cam, name if name in VIEWS else "front")
        bpy.context.scene.render.filepath = str(Path(out) / f"{name}.png")
        bpy.data.objects["floor"].hide_render = name == "top"
        bpy.ops.render.render(write_still=True)
        soften_shadow(bpy.context.scene.render.filepath)


main()
