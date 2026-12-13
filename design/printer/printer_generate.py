"""
Procedural vintage multifunction printer - generator for Blender 5.x.

Run either way:
    blender -b -P printer_generate.py -- --out ./build
    python printer_generate.py --out ./build          (with `pip install bpy`)

Options:  --no-render   skip the preview render
          --samples N   Cycles samples for the preview (default 160)

Writes printer.blend, printer.glb, printer_animation.glb, printer_preview.png
and textures/.  Units are metres, Z is up, the printer front faces -Y
(glTF export turns this into Y up, front facing +Z).
"""
import argparse
import math
import os
import sys

import bpy  # must come first: it provides bmesh and mathutils outside Blender
import bmesh
import numpy as np
from mathutils import Matrix, Vector

# --------------------------------------------------------------------------
# Parameters (metres). Proportions were fitted to the reference photograph.
# --------------------------------------------------------------------------
W = 0.56                      # body width
YF, YB = -0.271, 0.271        # front and back faces
Z0 = 0.008                    # underside of body (feet below)
HINGE = Vector((0.0, 0.146, 0.430))
LID_W, LID_D = 0.498, 0.449
LID_OPEN_DEG = 48.5
FPS = 30
PAPER_BONES = 56
PAPER_ROWS = 168

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
ap = argparse.ArgumentParser()
ap.add_argument("--out", default="build")
ap.add_argument("--no-render", action="store_true")
ap.add_argument("--samples", type=int, default=160)
ARGS = ap.parse_args(argv)
OUT = os.path.abspath(ARGS.out)
TEX = os.path.join(OUT, "textures")
os.makedirs(TEX, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = FPS
RNG = np.random.default_rng(7)


# --------------------------------------------------------------------------
# Textures (numpy only, so no extra packages are needed inside Blender)
# --------------------------------------------------------------------------
def fbm(h, w, beta=1.8, seed=0):
    """Tileable fractal noise in 0..1."""
    r = np.random.default_rng(seed)
    fy = np.fft.fftfreq(h)[:, None] * h
    fx = np.fft.fftfreq(w)[None, :] * w
    k = np.sqrt(fx * fx + fy * fy)
    k[0, 0] = 1
    spec = np.fft.fft2(r.standard_normal((h, w))) / k ** (beta / 1.0)
    spec[0, 0] = 0
    n = np.real(np.fft.ifft2(spec))
    lo, hi = np.percentile(n, [0.5, 99.5])
    return np.clip((n - lo) / (hi - lo), 0, 1)


def save_image(name, rgb, ext="JPEG", noncolor=False):
    """rgb: HxWx3 floats in 0..1, row 0 = top."""
    h, w = rgb.shape[:2]
    path = os.path.join(TEX, name + (".jpg" if ext == "JPEG" else ".png"))
    img = bpy.data.images.new(name + "_tmp", w, h, alpha=True)
    buf = np.ones((h, w, 4), np.float32)
    buf[..., :3] = np.clip(rgb[::-1], 0, 1)
    img.pixels.foreach_set(buf.ravel())
    img.filepath_raw = path
    img.file_format = ext
    img.save(quality=88)
    bpy.data.images.remove(img)
    out = bpy.data.images.load(path)
    out.name = name
    if noncolor:
        out.colorspace_settings.name = "Non-Color"
    out.pack()
    return out


def paint_textures(n=1024):
    blotch = fbm(n, n, 2.0, 1)
    mid = fbm(n, n, 1.2, 2)
    fine = fbm(n, n, 0.4, 3)
    alb = 0.93 - 0.11 * np.clip((blotch - 0.45) * 2, 0, 1) + 0.07 * (mid - 0.5) + 0.07 * (fine - 0.5)
    specks = (RNG.random((n, n)) > 0.9985).astype(float)
    alb -= specks * 0.3
    for _ in range(70):                                   # hairline scratches
        x, y = RNG.integers(0, n, 2)
        a = RNG.uniform(-0.3, 0.3)
        t = np.arange(RNG.integers(20, 110))
        alb[(y + (t * math.sin(a)).astype(int)) % n, (x + (t * math.cos(a)).astype(int)) % n] += RNG.choice([-0.12, 0.07])
    albedo = save_image("paint_albedo", np.dstack([alb] * 3))
    rough = np.clip(0.52 + 0.28 * (blotch - 0.5) + 0.18 * (mid - 0.5), 0, 1)
    orm = np.dstack([np.ones_like(rough), rough, np.zeros_like(rough)])
    rough_img = save_image("paint_orm", orm, noncolor=True)
    hgt = fbm(512, 512, 0.5, 4)
    dx = (np.roll(hgt, -1, 1) - np.roll(hgt, 1, 1)) * 0.35
    dy = (np.roll(hgt, 1, 0) - np.roll(hgt, -1, 0)) * 0.35
    nrm = np.dstack([-dx, -dy, np.ones_like(dx)])
    nrm /= np.linalg.norm(nrm, axis=2, keepdims=True)
    normal = save_image("paint_normal", nrm * 0.5 + 0.5, "PNG", noncolor=True)
    return albedo, rough_img, normal


def paper_texture(w=640, h=2880):
    """Red ink on paper with five original duotone pictures (slot end = top)."""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    lum = np.ones((h, w), np.float32) * 0.92                # 1 = plain red ink

    def panel(top, bot):
        t, b = int(top * h), int(bot * h)
        v = (yy[t:b] - t) / (b - t)
        u = xx[t:b] / w
        return t, b, u, v

    # 1. classical arch and column
    t, b, u, v = panel(0.075, 0.245)
    a = 0.60 + 0.25 * v
    r = np.hypot((u - 0.5) * 1.25, (v - 0.46))
    a = np.where(((r < 0.36) & (v < 0.46)) | ((np.abs(u - 0.5) < 0.288) & (v >= 0.46)), 0.20, a)
    col = (np.abs(u - 0.54) < 0.13) & (v > 0.30)
    flute = 0.55 + 0.45 * np.sin((u - 0.41) / 0.26 * math.pi) - 0.22 * (np.sin(u * 190) > 0.4)
    a = np.where(col, flute, a)
    a = np.where((np.abs(u - 0.54) < 0.19) & (np.abs(v - 0.28) < 0.028), 0.9 - 2 * np.abs(v - 0.28), a)
    lum[t:b] = a
    # 2. mountain
    t, b, u, v = panel(0.262, 0.385)
    crag = fbm(1, w, 1.3, 11)[0] - 0.5
    ridge = np.minimum(0.16 + np.abs(u - 0.56) * 1.55, 0.36 + np.abs(u - 0.20) * 1.4) + 0.13 * crag
    rock = fbm(b - t, w, 0.9, 12)
    gully = fbm(b - t, w, 1.5, 17)
    flank = np.sin((u - 0.56) / (v - 0.02 + 0.12) * 7.0 + 5 * gully)
    lit = np.where(u < 0.56 + 0.16 * (v - 0.2) + 0.12 * (gully - 0.5), 0.62, 0.14)
    m = np.clip(lit + 0.22 * flank + 0.5 * (rock - 0.5), 0.02, 0.9)
    snow = (v - ridge < 0.30 * gully) & (v < 0.55) & (flank > -0.2)
    m = np.where(snow, np.where(u < 0.56, 1.0, 0.6), m)
    sky = 0.86 - 0.30 * v + 0.08 * (fbm(b - t, w, 2.0, 18) - 0.5)
    lum[t:b] = np.where(v > ridge, m * (1 - 0.45 * np.clip(v - 0.6, 0, 1)), sky)
    # 3. window light on a wall
    t, b, u, v = panel(0.402, 0.535)
    su = u - 0.55 + (v - 0.5) * 0.45
    sv = v - 0.45 + (u - 0.5) * 0.18
    inwin = (np.abs(su) < 0.25) & (np.abs(sv) < 0.34)
    mull = (np.abs(su) < 0.012) | (np.abs(sv) < 0.018) | (np.abs(np.abs(su) - 0.125) < 0.008)
    lum[t:b] = np.where(inwin & ~mull, 0.93, 0.20 + 0.18 * (1 - v))
    # 4. eye
    t, b, u, v = panel(0.555, 0.745)
    x = (u - 0.5) / 0.40
    asp = (b - t) / w
    y = (v - 0.55) * asp / 0.40
    top = -0.42 * np.clip(1 - x * x, 0, 1) - 0.04 * x
    bot = 0.30 * np.clip(1 - x * x, 0, 1)
    skin = 0.56 + 0.45 * (fbm(b - t, w, 1.5, 13) - 0.5) - 0.3 * np.exp(-((y - top + 0.2) / 0.1) ** 2)
    a = skin
    eye = (np.abs(x) < 1) & (y > top) & (y < bot)
    a = np.where(eye, 1.02 - 0.30 * x * x - 0.5 * np.clip(top + 0.18 - y, 0, 1), a)
    ri = np.hypot(x - 0.02, y + 0.03)
    ang = np.arctan2(y + 0.03, x - 0.02)
    iris = 0.34 + 0.16 * np.sin(ang * 47) * np.sin(ang * 13 + ri * 30) - 0.2 * (ri > 0.30)
    a = np.where(eye & (ri < 0.35), iris, a)
    a = np.where(eye & (ri < 0.14), 0.04, a)
    a = np.where(eye & (np.hypot(x + 0.09, y + 0.14) < 0.055), 1.0, a)
    a = np.where((np.abs(x) < 1.02) & (np.abs(y - top) < 0.045), 0.08, a)
    lash = (np.abs(x) < 1) & (y < top) & (y > top - 0.30 * (1 - 0.6 * x * x)) & \
           (np.sin((x + (top - y) * np.sign(x + 0.15) * 0.8) * 62) > 0.55)
    a = np.where(lash, 0.10, a)
    brow = -0.95 * (1 - 0.35 * x * x) + 0.05 * x
    a = np.where((np.abs(y - brow) < 0.10 * (1 - 0.6 * np.abs(x))) & (fbm(b - t, w, 0.5, 14) > 0.42), 0.22, a)
    lum[t:b] = a
    # 5. clouds
    t, b, u, v = panel(0.765, 0.96)
    warp = fbm(b - t, w, 1.6, 15) - 0.5
    fluff = fbm(b - t, w, 1.3, 16) - 0.5
    sky = 0.16 + 0.22 * v
    asp = (b - t) / w
    for cx, cy, r, tone in [(0.13, 0.50, 0.17, 0.75), (0.31, 0.38, 0.20, 0.95), (0.50, 0.52, 0.16, 0.85),
                            (0.72, 0.42, 0.19, 0.90), (0.90, 0.60, 0.18, 0.70), (0.20, 0.78, 0.22, 0.60),
                            (0.45, 0.80, 0.24, 0.72), (0.70, 0.82, 0.23, 0.62), (0.95, 0.90, 0.20, 0.55)]:
        dx, dy = (u - cx) / r, (v - cy) * asp / r
        dist = np.hypot(dx, dy) + 1.1 * warp + 0.8 * fluff
        cover = np.clip((1.05 - dist) * 3.5, 0, 1)
        shade = np.clip(tone - 0.35 * np.clip(dy + 0.2, 0, 1) + 0.3 * fluff, 0, 1)
        sky = sky * (1 - cover) + shade * cover
    lum[t:b] = sky
    lum += (fbm(h, w, 0.5, 20) - 0.5) * 0.16                # grain
    cell = 6.0                                              # halftone screen
    px, py = (xx + yy) / math.sqrt(2) / cell, (xx - yy) / math.sqrt(2) / cell
    dot = 0.5 + 0.25 * (np.cos(px * 2 * math.pi) + np.cos(py * 2 * math.pi))
    tone = np.clip(lum, 0, 1)
    ht = np.clip((tone - dot) * 2.5 + 0.5, 0, 1)
    tone = np.clip(0.55 * tone + 0.45 * ht, 0, 1)[..., None]
    dark = np.array([0.10, 0.012, 0.01])
    red = np.array([0.80, 0.075, 0.045])
    rgb = dark + (red - dark) * tone
    hi = np.clip((tone - 0.93) / 0.07, 0, 1)
    rgb = rgb * (1 - hi) + np.array([0.93, 0.30, 0.22]) * hi
    return save_image("paper_print", rgb)


# --------------------------------------------------------------------------
# Materials
# --------------------------------------------------------------------------
ALBEDO, ORM, NORMAL = paint_textures()
PAPER_IMG = paper_texture()
MATS = {}


def srgb(v):
    return ((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92


def material(name, col, rough, metal=0.0, textured=False, image=None, alpha=1.0,
             emit=None, emit_strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    lin = [srgb(c) for c in col] + [1.0]
    bsdf.inputs["Base Color"].default_value = lin
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    m.diffuse_color = lin

    def tex(img):
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = img
        return n

    if textured:
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
        mix.inputs[0].default_value = 1.0
        nt.links.new(tex(ALBEDO).outputs["Color"], mix.inputs[6])
        mix.inputs[7].default_value = lin
        nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
        sep = nt.nodes.new("ShaderNodeSeparateColor")
        nt.links.new(tex(ORM).outputs["Color"], sep.inputs["Color"])
        nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = 0.35
        nt.links.new(tex(NORMAL).outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    if image:
        nt.links.new(tex(image).outputs["Color"], bsdf.inputs["Base Color"])
    if alpha < 1:
        bsdf.inputs["Alpha"].default_value = alpha
        m.surface_render_method = "BLENDED"
    if emit:
        bsdf.inputs["Emission Color"].default_value = [srgb(c) for c in emit] + [1.0]
        bsdf.inputs["Emission Strength"].default_value = emit_strength
    MATS[name] = m
    return m


material("Body_Paint", (0.78, 0.77, 0.74), 0.48, textured=True)
material("Body_Paint_Shade", (0.69, 0.68, 0.655), 0.52, textured=True)
material("Charcoal", (0.145, 0.143, 0.14), 0.42)
material("Black_Cavity", (0.045, 0.044, 0.043), 0.7)
material("Lid_Liner", (0.70, 0.695, 0.68), 0.36, textured=True)
material("Button_Light", (0.74, 0.73, 0.70), 0.4)
material("Legend_Grey", (0.50, 0.49, 0.47), 0.6)
material("Rail_Metal", (0.30, 0.295, 0.29), 0.3, metal=0.85)
material("Rubber", (0.08, 0.08, 0.08), 0.85)
material("Scan_Glass", (0.62, 0.64, 0.64), 0.06, alpha=0.28)
material("Scan_Bed", (0.68, 0.68, 0.665), 0.3)
material("LCD", (0.38, 0.40, 0.37), 0.18, emit=(0.38, 0.41, 0.36), emit_strength=0.12)
material("Scan_Light", (0.9, 0.92, 0.9), 0.4, emit=(0.95, 0.97, 0.95), emit_strength=0.6)
material("LED_Status", (0.75, 0.72, 0.62), 0.3, emit=(1.0, 0.86, 0.55), emit_strength=0.5)
material("Paper_Print", (1, 1, 1), 0.72, image=PAPER_IMG)
MATS["Paper_Print"].use_backface_culling = False
for k, m in MATS.items():
    if k != "Paper_Print":
        m.use_backface_culling = True


# --------------------------------------------------------------------------
# Geometry helpers
# --------------------------------------------------------------------------
def finish(name, bm, mat, bevel=0.0, segments=2):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    me.materials.append(MATS[mat])
    if bevel > 0:
        mod = ob.modifiers.new("Bevel", "BEVEL")
        mod.width, mod.segments, mod.limit_method = bevel, segments, "ANGLE"
        mod.harden_normals = True
        for p in me.polygons:
            p.use_smooth = True
        bpy.context.view_layer.objects.active = ob
        ob.select_set(True)
        bpy.ops.object.modifier_apply(modifier=mod.name)
        ob.select_set(False)
    return ob


def box(name, x0, x1, y0, y1, z0, z1, mat, bevel=0.004, segments=2):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(x1 - x0, y1 - y0, z1 - z0), verts=bm.verts)
    bmesh.ops.translate(bm, vec=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), verts=bm.verts)
    bevel = min(bevel, 0.45 * min(x1 - x0, y1 - y0, z1 - z0))
    return finish(name, bm, mat, bevel, segments)


def prism(name, x0, x1, profile, mat, bevel=0.004):
    """Extrude a (y, z) profile along X."""
    bm = bmesh.new()
    a = [bm.verts.new((x0, y, z)) for y, z in profile]
    b = [bm.verts.new((x1, y, z)) for y, z in profile]
    n = len(profile)
    bm.faces.new(a)
    bm.faces.new(b[::-1])
    for i in range(n):
        bm.faces.new((a[i], b[i], b[(i + 1) % n], a[(i + 1) % n]))
    return finish(name, bm, mat, bevel)


def cylinder(name, center, radius, depth, axis, mat, seg=20, bevel=0.0012):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=radius, radius2=radius, depth=depth)
    rot = {"X": Matrix.Rotation(math.pi / 2, 3, "Y"), "Y": Matrix.Rotation(math.pi / 2, 3, "X"),
           "Z": Matrix.Identity(3)}[axis]
    bmesh.ops.rotate(bm, matrix=rot, verts=bm.verts)
    bmesh.ops.translate(bm, vec=center, verts=bm.verts)
    return finish(name, bm, mat, bevel, 1)


def box_uv(ob, scale=1.7):
    me = ob.data
    uv = me.uv_layers.get("UVMap") or me.uv_layers.new(name="UVMap")
    for p in me.polygons:
        ax = max(range(3), key=lambda i: abs(p.normal[i]))
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co + ob.location
            u, v = [(co.y, co.z), (co.x, co.z), (co.x, co.y)][ax]
            uv.data[li].uv = (u * scale + ax * 0.31, v * scale + ax * 0.17)


def join(name, parts, origin=(0, 0, 0)):
    bpy.ops.object.select_all(action="DESELECT")
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    if len(parts) > 1:
        bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.name = ob.data.name = name
    tri = ob.modifiers.new("Tri", "TRIANGULATE")        # n-gons would block tangent export
    tri.min_vertices, tri.keep_custom_normals = 5, True
    bpy.ops.object.modifier_apply(modifier=tri.name)
    o = Vector(origin)
    ob.data.transform(Matrix.Translation(ob.location - o))
    ob.location = o
    box_uv(ob)
    return ob


# --------------------------------------------------------------------------
# Body shell
# --------------------------------------------------------------------------
P, S, C, K = "Body_Paint", "Body_Paint_Shade", "Charcoal", "Black_Cavity"
body = []
add = body.append
X = W / 2

# main chassis behind the paper cavity, and the floor of the machine
add(box("core", -X + 0.004, X - 0.004, -0.150, YB, Z0, 0.370, P, 0.007, 3))
# front lower: two stacked drawers with a dark reveal between them
add(box("drawer_low", -X + 0.002, X - 0.002, YF + 0.004, -0.148, Z0, 0.078, P, 0.005))
add(box("drawer_gap", -X + 0.012, X - 0.012, YF + 0.012, -0.148, 0.076, 0.086, K, 0))
add(box("drawer_up", -0.207, 0.208, YF + 0.002, -0.148, 0.084, 0.150, P, 0.004))
add(box("handle", -0.075, 0.075, YF - 0.001, YF + 0.006, 0.060, 0.072, K, 0.002))
# side pillars (split by seams at z = 0.093 and 0.305)
for sx in (-1, 1):
    a, b = sorted((sx * 0.209, sx * X))
    add(box("pillar_a", a, b, YF, -0.149, 0.086, 0.150, P, 0.004))
    add(box("pillar_b", a, b, YF, -0.149, 0.1525, 0.3035, P, 0.004))
    add(box("pillar_c", a, b, YF + 0.001, -0.149, 0.3060, 0.352, P, 0.004))
# upper front cover
add(box("front_cover", -0.207, 0.208, YF, -0.149, 0.247, 0.347, P, 0.004))
# paper cavity: back wall, side cheeks, ceiling
add(box("cav_back", -0.209, 0.210, -0.156, -0.149, 0.148, 0.249, K, 0))
add(box("cav_l", -0.210, -0.198, YF + 0.008, -0.150, 0.148, 0.249, C, 0.002))
add(box("cav_r", 0.199, 0.211, YF + 0.008, -0.150, 0.148, 0.249, C, 0.002))
add(box("cav_top", -0.199, 0.200, YF + 0.014, -0.150, 0.236, 0.248, K, 0.001))
for gx in (-0.13, -0.065, 0.0, 0.065, 0.13):               # paper guides
    add(box("guide", gx - 0.004, gx + 0.004, -0.215, -0.158, 0.218, 0.237, C, 0.002))

# front-left top cover (chamfered)
add(prism("top_left", -X, -0.044, [(YF, 0.350), (YF, 0.368), (-0.236, 0.381), (-0.140, 0.405),
                                   (-0.128, 0.405), (-0.128, 0.350)], P, 0.004))
# scanner surround
add(box("deck_front", -0.044, X - 0.026, -0.150, -0.128, 0.355, 0.394, S, 0.003))
add(box("bed_left", -X, -0.214, -0.129, 0.130, 0.350, 0.404, P, 0.004))
add(box("bed_right", 0.214, 0.253, -0.140, 0.130, 0.350, 0.4045, S, 0.003))
add(box("rear_deck", -X, X - 0.028, 0.126, YB, 0.355, 0.404, P, 0.005))
add(prism("rail_right", 0.252, X, [(YF, 0.350), (YF, 0.374), (-0.192, 0.420), (0.070, 0.420),
                                  (0.130, 0.465), (YB, 0.465), (YB, 0.355), (-0.15, 0.355)], P, 0.005))
add(box("hinge_housing", 0.150, 0.254, 0.168, YB - 0.004, 0.400, 0.462, P, 0.007, 3))
# black channels either side of the glass
for a, b in ((-0.214, -0.190), (0.188, 0.214)):
    add(box("channel", a, b, -0.128, 0.126, 0.365, 0.4035, K, 0.002))
    add(box("channel_rod", (a + b) / 2 - 0.003, (a + b) / 2 + 0.003, -0.122, 0.12,
            0.4025, 0.4065, "Rail_Metal", 0.002))
add(box("bed_floor", -0.191, 0.189, -0.129, 0.127, 0.366, 0.374, "Scan_Bed", 0))
for gy in (-0.127, 0.121):
    add(box("glass_trim", -0.190, 0.188, gy, gy + 0.006, 0.374, 0.402, C, 0.0015))
# fixed half of the hinges
for hx in (-0.165, 0.165):
    add(box("hinge_base", hx - 0.022, hx + 0.022, HINGE.y + 0.004, HINGE.y + 0.026, 0.402, 0.428, C, 0.003))
    add(cylinder("hinge_pin", (hx, HINGE.y, HINGE.z - 0.003), 0.0085, 0.05, "X", "Rail_Metal", 14))

# right and left side detail
for sx in (-1, 1):
    def side(n, d0, d1, y0, y1, z0, z1, mat, bev=0.0015):
        a, b = sorted((sx * (X - 0.004 + d0), sx * (X - 0.004 + d1)))
        add(box(n, a, b, y0, y1, z0, z1, mat, bev))
    side("shell_low", 0, 0.004, -0.146, YB - 0.006, Z0 + 0.004, 0.150, P)
    side("shell_mid", 0, 0.004, -0.146, YB - 0.006, 0.154, 0.300, P)
    side("shell_top", 0, 0.0045, -0.146, YB - 0.006, 0.304, 0.358, P)
    side("vent_bed", 0.003, 0.0048, -0.138, 0.183, 0.180, 0.276, K, 0)
    for i in range(27):                                     # slanted vent ribs
        y = -0.130 + i * 0.0117
        r = box("rib", -0.0014, 0.0014, -0.0022, 0.0022, -0.049, 0.049, S, 0.0008, 1)
        r.data.transform(Matrix.Rotation(math.radians(-12), 4, "X"))
        r.location = (sx * (X + 0.0014), y + 0.004, 0.228)
        add(r)
    side("grip", 0.0035, 0.0052, 0.02, 0.12, 0.318, 0.334, K)
    for y in (0.200, 0.214, 0.228):
        side("slot", 0.0035, 0.0052, y, y + 0.005, 0.385, 0.425, K, 0)

# back (not visible in the reference: designed to match)
add(box("rear_door", -0.19, 0.19, YB - 0.003, YB + 0.004, 0.09, 0.29, S, 0.004))
add(box("rear_latch", -0.035, 0.035, YB + 0.002, YB + 0.007, 0.262, 0.278, K, 0.002))
for i in range(14):
    add(box("rear_vent", -0.17 + i * 0.012, -0.164 + i * 0.012, YB - 0.002, YB + 0.0015, 0.30, 0.345, K, 0))
add(box("socket", 0.17, 0.225, YB - 0.003, YB + 0.003, 0.05, 0.085, K, 0.003))
add(box("port", 0.09, 0.13, YB - 0.003, YB + 0.0025, 0.06, 0.075, "Rail_Metal", 0.001))
for fx in (-0.235, 0.235):
    for fy in (-0.225, 0.225):
        add(cylinder("foot", (fx, fy, 0.0055), 0.017, 0.011, "Z", "Rubber", 16))
for sx in (-0.2, -0.14, 0.14, 0.2):                         # screws on rear deck
    add(cylinder("screw", (sx, 0.235, 0.4042), 0.0042, 0.002, "Z", "Rail_Metal", 10, 0.0005))

# --------------------------------------------------------------------------
# Control panel (slopes up towards the back)
# --------------------------------------------------------------------------
PY0, PY1 = -0.272, -0.138
PZ0, PZ1 = 0.3865, 0.4005


def pz(y):
    return PZ0 + (y - PY0) / (PY1 - PY0) * (PZ1 - PZ0)


TILT = math.atan2(PZ1 - PZ0, PY1 - PY0)
panel = []
panel.append(prism("housing", -0.046, 0.259,
                   [(-0.287, 0.346), (-0.287, 0.374), (-0.277, pz(-0.277) - 0.003),
                    (-0.132, pz(-0.132) - 0.003), (-0.132, 0.352), (-0.15, 0.346)], P, 0.004))
panel.append(box("housing_reveal", -0.035, 0.248, -0.2885, -0.285, 0.350, 0.356, K, 0.0008))


def on_panel(ob, x, y, lift):
    """Seat a part, built around the origin, on the sloped panel."""
    ob.data.transform(Matrix.Rotation(TILT, 4, "X"))
    ob.location = (x, y, pz(y) + lift)
    panel.append(ob)
    return ob


def slab(name, x, y, sx, sy, h, lift, mat, bev=0.0012):
    return on_panel(box(name, -sx / 2, sx / 2, -sy / 2, sy / 2, -h / 2, h / 2, mat, bev), x, y, lift)


slab("face", 0.108, -0.2065, 0.290, 0.130, 0.008, -0.0025, C, 0.003)
slab("lcd_bezel", 0.043, -0.187, 0.104, 0.056, 0.003, 0.0022, K)
# keys, positions back-projected from the photograph  (x, y, width, depth)
for x, y, sx, sy in [(-0.019, -0.246, 0.017, 0.014),
                     (0.138, -0.243, 0.020, 0.016),
                     (0.169, -0.185, 0.020, 0.012), (0.228, -0.185, 0.018, 0.012),
                     (0.170, -0.212, 0.018, 0.015), (0.197, -0.214, 0.018, 0.015), (0.224, -0.216, 0.018, 0.015),
                     (0.171, -0.238, 0.018, 0.015), (0.198, -0.240, 0.018, 0.015), (0.225, -0.242, 0.018, 0.015)]:
    slab("key", x, y, sx, sy, 0.005, 0.0035, "Button_Light", 0.0016)
slab("key_dark", 0.199, -0.185, 0.022, 0.016, 0.004, 0.003, K, 0.0015)
for x in (0.010, 0.034, 0.061, 0.087):
    slab("softkey", x, -0.241, 0.017, 0.012, 0.0045, 0.0032, K, 0.002)
    slab("legend", x, -0.228, 0.013, 0.0022, 0.0006, 0.0017, "Legend_Grey", 0)
for y in (-0.160, -0.188, -0.216):
    on_panel(cylinder("dot", (0, 0, 0), 0.0055, 0.004, "Z", K, 14), -0.019, y, 0.003)
    slab("legend", -0.019, y - 0.010, 0.010, 0.002, 0.0006, 0.0017, "Legend_Grey", 0)
slab("oval", 0.134, -0.180, 0.026, 0.014, 0.004, 0.003, K, 0.006)
for x, y in [(0.134, -0.165), (0.134, -0.222), (0.171, -0.171), (0.214, -0.228)]:
    slab("legend", x, y, 0.017, 0.0022, 0.0006, 0.0017, "Legend_Grey", 0)

led = cylinder("Status_LED", (0, 0, 0), 0.0042, 0.004, "Z", "LED_Status", 12, 0.0008)
led.data.transform(Matrix.Rotation(TILT, 4, "X"))
led.location = (0.110, -0.160, pz(-0.160) + 0.003)

lcd = box("lcd_glass", -0.046, 0.046, -0.022, 0.022, -0.001, 0.001, "LCD", 0.0004, 1)
lcd.data.transform(Matrix.Rotation(TILT, 4, "X"))
lcd.location = (0.043, -0.187, pz(-0.187) + 0.0038)

body_ob = join("Body_Shell", body)
panel_ob = join("Control_Panel", panel)
lcd_ob = join("Display", [lcd], lcd.location)
led_ob = join("Status_LED", [led], led.location)

# --------------------------------------------------------------------------
# Moving and separate parts
# --------------------------------------------------------------------------
glass = join("Scanner_Glass", [box("g", -0.190, 0.188, -0.122, 0.122, 0.3975, 0.4005,
                                   "Scan_Glass", 0.0008, 1)], (0, 0, 0.399))

carriage = join("Scanner_Carriage", [
    box("c_bar", -0.014, 0.014, -0.116, 0.116, 0.376, 0.389, C, 0.003),
    box("c_lamp", -0.004, 0.004, -0.112, 0.112, 0.388, 0.3915, "Scan_Light", 0.001, 1),
], (0, 0, 0.383))
carriage.location.x = -0.155

tray = join("Output_Tray", [
    box("t_lip", -0.198, 0.199, -0.292, -0.190, 0.149, 0.1605, P, 0.003),
    box("t_edge", -0.198, 0.199, -0.295, -0.286, 0.149, 0.166, S, 0.003),
    box("t_shadow", -0.17, 0.17, -0.255, -0.20, 0.1600, 0.1612, C, 0),
], (0, -0.24, 0.155))

roller_parts = [cylinder("r_shaft", (0, -0.215, 0.176), 0.0055, 0.39, "X", "Rail_Metal", 14)]
for rx in (-0.175, -0.10, 0.10, 0.175):
    roller_parts.append(cylinder("r_wheel", (rx, -0.215, 0.176), 0.0125, 0.026, "X", "Rubber", 18, 0.0018))
    for k in range(6):                                      # ribs make rotation visible
        a = k * math.pi / 3
        roller_parts.append(box("r_rib", rx - 0.012, rx + 0.012,
                                -0.215 + 0.0125 * math.cos(a) - 0.0016, -0.215 + 0.0125 * math.cos(a) + 0.0016,
                                0.176 + 0.0125 * math.sin(a) - 0.0016, 0.176 + 0.0125 * math.sin(a) + 0.0016,
                                C, 0.0006, 1))
roller = join("Feed_Roller", roller_parts, (0, -0.215, 0.176))

# Scanner lid, modelled closed; its origin is the hinge axis.
hy, hz = HINGE.y, HINGE.z
lw, ld = LID_W / 2, LID_D
lid = []
y_front = hy - ld
lid.append(box("l_cover", -lw, lw, y_front, hy - 0.012, hz - 0.004, hz + 0.016, P, 0.006, 3))
lid.append(box("l_frame_l", -lw, -lw + 0.030, y_front, hy - 0.012, hz - 0.021, hz - 0.003, S, 0.004))
lid.append(box("l_frame_r", lw - 0.030, lw, y_front, hy - 0.012, hz - 0.021, hz - 0.003, S, 0.004))
lid.append(box("l_frame_f", -lw + 0.029, lw - 0.029, y_front, y_front + 0.030, hz - 0.021, hz - 0.003, S, 0.004))
lid.append(box("l_frame_b", -lw + 0.029, lw - 0.029, hy - 0.052, hy - 0.012, hz - 0.021, hz - 0.003, C, 0.004))
lid.append(box("l_gasket", -lw + 0.030, lw - 0.030, y_front + 0.030, hy - 0.052, hz - 0.010, hz - 0.003, C, 0.001))
lid.append(box("l_liner", -lw + 0.041, lw - 0.041, y_front + 0.040, hy - 0.063, hz - 0.015, hz - 0.008,
               "Lid_Liner", 0.003))
lid.append(box("l_top_plate", -lw + 0.03, lw - 0.03, y_front + 0.03, hy - 0.06, hz + 0.015, hz + 0.019, P, 0.0035))
lid.append(box("l_tab", -0.045, 0.085, y_front - 0.010, y_front + 0.020, hz - 0.004, hz + 0.012, P, 0.004))
lid.append(box("l_spine", -lw + 0.02, lw - 0.02, hy - 0.020, hy - 0.006, hz - 0.012, hz + 0.012, C, 0.004))
for hx in (-0.165, 0.165):
    lid.append(cylinder("l_knuckle", (hx - 0.030, hy, hz), 0.012, 0.014, "X", C, 16))
    lid.append(cylinder("l_knuckle", (hx + 0.030, hy, hz), 0.012, 0.014, "X", C, 16))
    for dx in (-0.030, 0.030):
        lid.append(box("l_arm", hx + dx - 0.007, hx + dx + 0.007, hy - 0.025, hy, hz - 0.008, hz + 0.008, C, 0.003))
lid_ob = join("Scanner_Lid", lid, HINGE)

# --------------------------------------------------------------------------
# Paper ribbon: path, mesh and armature
# --------------------------------------------------------------------------
PATH = [(0.035, -0.170, 0.196), (0.035, -0.190, 0.195), (0.035, -0.235, 0.192), (0.035, -0.292, 0.178),
        (0.031, -0.340, 0.126), (0.030, -0.385, 0.058), (0.038, -0.445, 0.017), (0.085, -0.535, 0.005),
        (0.165, -0.690, 0.006), (0.185, -0.830, 0.022), (0.145, -1.010, 0.014), (0.085, -1.190, 0.004),
        (0.072, -1.320, 0.004), (0.098, -1.450, 0.008), (0.205, -1.640, 0.004), (0.335, -1.770, 0.004),
        (0.520, -1.900, 0.004), (0.740, -2.010, 0.004)]


def catmull(pts, n=60):
    p = [Vector(a) for a in pts]
    p = [p[0] * 2 - p[1]] + p + [p[-1] * 2 - p[-2]]
    out = []
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1:i + 3]
        for j in range(n):
            t = j / n
            v = 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
                       + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)
            v.z = max(v.z, 0.0035)
            out.append(v)
    out.append(p[-2])
    return out


DENSE = catmull(PATH)
ARC = [0.0]
for a, b in zip(DENSE, DENSE[1:]):
    ARC.append(ARC[-1] + (b - a).length)
LP = ARC[-1]


def path_at(s):
    s = min(max(s, 0.0), LP)
    i = min(int(np.searchsorted(ARC, s, side="right")) - 1, len(DENSE) - 2)
    t = (s - ARC[i]) / max(ARC[i + 1] - ARC[i], 1e-9)
    return DENSE[i].lerp(DENSE[i + 1], t)


def width_at(s):
    return float(np.interp(s, [0.0, 0.25, 0.55, 0.95, 1.4, 1.8, LP], [0.300, 0.305, 0.335, 0.465, 0.485, 0.500, 0.540]))


def frame_at(s):
    pos = path_at(s)
    tan = (path_at(s + 0.012) - path_at(s - 0.012)).normalized()
    side = Vector((0, 0, 1)).cross(tan)
    side.z = 0
    side.normalize()
    if side.x < 0:
        side.negate()
    nrm = tan.cross(side).normalized()
    if nrm.z < -1e-4:
        nrm.negate()
    side = tan.cross(nrm).normalized()
    m = Matrix((side, tan, side.cross(tan))).transposed().to_4x4()
    m.translation = pos
    return m


def make_paper(name, cols=8):
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new("UVMap")
    grid = []
    for r in range(PAPER_ROWS + 1):
        d = LP * r / PAPER_ROWS                 # distance from the leading edge
        s = LP - d
        m = frame_at(s)
        row = []
        for c in range(cols + 1):
            u = c / cols
            p = m.translation + m.col[0].to_3d() * ((u - 0.5) * width_at(s))
            p.z += 0.004 * (2 * u - 1) ** 2 * min(1.0, s / 0.35)    # slight edge curl
            row.append(bm.verts.new(p))
        grid.append(row)
    for r in range(PAPER_ROWS):
        for c in range(cols):
            f = bm.faces.new((grid[r][c], grid[r + 1][c], grid[r + 1][c + 1], grid[r][c + 1]))
            f.smooth = True
            for loop, (rr, cc) in zip(f.loops, ((r, c), (r + 1, c), (r + 1, c + 1), (r, c + 1))):
                loop[uvl].uv = (1 - cc / cols, rr / PAPER_ROWS)   # column 0 is on +X
    bm.normal_update()
    if sum(f.normal.z for f in bm.faces) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    me.materials.append(MATS["Paper_Print"])
    return ob


paper = make_paper("Paper")

arm = bpy.data.armatures.new("Paper_Rig")
rig = bpy.data.objects.new("Paper_Rig", arm)
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="EDIT")
bone_d = [LP * i / (PAPER_BONES - 1) for i in range(PAPER_BONES)]
for i, d in enumerate(bone_d):
    eb = arm.edit_bones.new("paper_%02d" % i)
    eb.head, eb.tail = (0, 0, 0), (0, 0.03, 0)
    eb.matrix = frame_at(LP - d)
bpy.ops.object.mode_set(mode="OBJECT")
groups = [paper.vertex_groups.new(name="paper_%02d" % i) for i in range(PAPER_BONES)]
per_row = len(paper.data.vertices) // (PAPER_ROWS + 1)
for r in range(PAPER_ROWS + 1):
    f = r / PAPER_ROWS * (PAPER_BONES - 1)
    i = min(int(f), PAPER_BONES - 2)
    w = f - i
    ids = list(range(r * per_row, (r + 1) * per_row))
    groups[i].add(ids, 1 - w, "REPLACE")
    if w > 0:
        groups[i + 1].add(ids, w, "REPLACE")
paper.modifiers.new("Armature", "ARMATURE").object = rig

# --------------------------------------------------------------------------
# Hierarchy
# --------------------------------------------------------------------------
root = bpy.data.objects.new("Printer_Root", None)
chassis = bpy.data.objects.new("Printer_Chassis", None)
for o in (root, chassis):
    scene.collection.objects.link(o)
    o.empty_display_size = 0.08
chassis.parent = root
rig.parent = root
for o in (body_ob, panel_ob, lcd_ob, led_ob, glass, carriage, tray, roller, lid_ob):
    o.parent = chassis
OPEN = -math.radians(LID_OPEN_DEG)

# --------------------------------------------------------------------------
# Animation: one NLA track per clip name; same-named tracks become one clip
# --------------------------------------------------------------------------


def to_nla(ob, clip):
    ad = ob.animation_data
    act, slot = ad.action, ad.action_slot
    act.name = "%s__%s" % (clip, ob.name)
    act.use_fake_user = True
    ad.action = None
    tr = ad.nla_tracks.new()
    tr.name = clip
    strip = tr.strips.new(clip, 0, act)
    strip.action_slot = slot
    tr.mute = True


def smooth(t):
    return t * t * (3 - 2 * t)


def bake(ob, clip, length, fn, paths, step=1):
    ob.animation_data_create()
    for f in range(0, length + 1, step):
        fn(f / length)
        for p in paths:
            ob.keyframe_insert(p, frame=f)
    to_nla(ob, clip)


def lid_pose(k):
    lid_ob.rotation_euler.x = OPEN * smooth(k)


bake(lid_ob, "LidOpen", 45, lid_pose, ["rotation_euler"])
bake(lid_ob, "LidClose", 45, lambda t: lid_pose(1 - t), ["rotation_euler"])

# PrintCycle: 2 s seamless loop
bake(carriage, "PrintCycle", 60,
     lambda t: setattr(carriage.location, "x", -0.155 * math.cos(2 * math.pi * t)), ["location"])
bake(roller, "PrintCycle", 60,
     lambda t: setattr(roller.rotation_euler, "x", 4 * math.pi * t), ["rotation_euler"])


def shake(t):
    a = math.sin(2 * math.pi * t * 11)
    env = max(0.0, math.sin(2 * math.pi * t * 4))
    chassis.location = (0.0007 * a * env, 0, 0.0009 * abs(a) * env)


bake(chassis, "PrintCycle", 60, shake, ["location"])
bake(tray, "PrintCycle", 60,
     lambda t: setattr(tray.location, "y", -0.24 - 0.0025 * max(0.0, math.sin(2 * math.pi * t * 6))), ["location"])


def blink(t):
    v = 1.0 if int(t * 8) % 2 == 0 else 0.25
    led_ob.scale = (v, v, v)


bake(led_ob, "PrintCycle", 60, blink, ["scale"])

# PaperFeed: 4 s, the sheet slides along its path out of the slot
FEED = 120
rig.animation_data_create()
rest_w = [width_at(LP - d) for d in bone_d]
prev_q = [None] * PAPER_BONES
for f in range(0, FEED + 1, 2):
    t = f / FEED
    out = LP * smooth(t) + 0.006 * math.sin(2 * math.pi * 14 * t) * math.sin(math.pi * t)
    for i, d in enumerate(bone_d):
        pb = rig.pose.bones["paper_%02d" % i]
        s = max(0.0, out - d)                       # unfed paper waits inside
        basis = pb.bone.matrix_local.inverted() @ frame_at(s)
        loc, q, _ = basis.decompose()
        if prev_q[i] is not None:
            q.make_compatible(prev_q[i])
        prev_q[i] = q.copy()
        pb.rotation_mode = "QUATERNION"
        pb.location, pb.rotation_quaternion = loc, q
        pb.scale = (width_at(s) / rest_w[i], 1, 1)
        for path in ("location", "rotation_quaternion", "scale"):
            pb.keyframe_insert(path, frame=f)
to_nla(rig, "PaperFeed")

# rest pose: lid open as in the photograph, paper fully out
for pb in rig.pose.bones:
    pb.matrix_basis = Matrix.Identity(4)
lid_ob.rotation_euler.x = OPEN
carriage.location.x = -0.155
roller.rotation_euler.x = 0
chassis.location = (0, 0, 0)
tray.location.y = -0.24
led_ob.scale = (1, 1, 1)
scene.frame_start, scene.frame_end = 0, FEED
bpy.context.view_layer.update()

# --------------------------------------------------------------------------
# Export
# --------------------------------------------------------------------------
printer_objects = [root, chassis, body_ob, panel_ob, lcd_ob, led_ob, glass, carriage, tray, roller,
                   lid_ob, rig, paper]


def export(path, objects, animated):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.select_set(True)
    kw = dict(filepath=path, export_format="GLB", use_selection=True, export_yup=True,
              export_apply=False, export_cameras=False, export_lights=False,
              export_image_format="AUTO", export_tangents=True, export_animations=animated)
    if animated:
        kw.update(export_animation_mode="NLA_TRACKS", export_force_sampling=True,
                  export_optimize_animation_size=True, export_reset_pose_bones=True,
                  export_current_frame=False, export_anim_single_armature=True)
    bpy.ops.export_scene.gltf(**kw)


export(os.path.join(OUT, "printer_animation.glb"), printer_objects, True)

# static model: same node names, paper baked to a plain mesh (no skin)
static_paper = make_paper("Paper_tmp")
paper.name = "Paper_skinned"
static_paper.name = static_paper.data.name = "Paper"
static_paper.parent = root
export(os.path.join(OUT, "printer.glb"),
       [o for o in printer_objects if o not in (rig, paper)] + [static_paper], False)
bpy.data.objects.remove(static_paper)
paper.name = "Paper"

# --------------------------------------------------------------------------
# Studio scene (kept in the .blend, never exported)
# --------------------------------------------------------------------------
studio = bpy.data.collections.new("Studio")
scene.collection.children.link(studio)

gm = bpy.data.materials.new("Studio_Backdrop")
gm.use_nodes = True
nt = gm.node_tree
b = nt.nodes["Principled BSDF"]
b.inputs["Roughness"].default_value = 0.95
b.inputs["Specular IOR Level"].default_value = 0.1
noise = nt.nodes.new("ShaderNodeTexNoise")
noise.inputs["Scale"].default_value = 3.0
noise.inputs["Detail"].default_value = 9.0
noise.inputs["Roughness"].default_value = 0.72
geo = nt.nodes.new("ShaderNodeNewGeometry")
nt.links.new(geo.outputs["Position"], noise.inputs["Vector"])
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.35, 0.68
ramp.color_ramp.elements[0].color = (0.57, 0.535, 0.49, 1)
ramp.color_ramp.elements[1].color = (0.66, 0.63, 0.58, 1)
nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
me = bpy.data.meshes.new("Backdrop")
me.from_pydata([(-8, -8, -0.0006), (8, -8, -0.0006), (8, 8, -0.0006), (-8, 8, -0.0006)], [], [(0, 1, 2, 3)])
me.materials.append(gm)
studio.objects.link(bpy.data.objects.new("Backdrop", me))

# camera solved from the reference photograph
CAM_POS = Vector((1.6718, -3.6172, 2.6849))
cam_data = bpy.data.cameras.new("Cam")
cam_data.sensor_fit, cam_data.sensor_height = "VERTICAL", 36.0
cam_data.lens = 2629.2 * 36.0 / 1172.0
cam = bpy.data.objects.new("Hero_Camera", cam_data)
studio.objects.link(cam)
cam.location = CAM_POS
# (rows: camera right / down / forward in world space)
R_CV = Matrix(((0.8789, 0.4746, -0.0479),
               (0.2587, -0.5586, -0.7881),
               (-0.4008, 0.6802, -0.6137)))
cam.rotation_euler = Matrix((R_CV[0], -R_CV[1], -R_CV[2])).transposed().to_euler()
scene.camera = cam

sun = bpy.data.lights.new("Key_Sun", "SUN")
sun.energy, sun.angle, sun.color = 4.4, math.radians(1.2), (1.0, 0.96, 0.91)
so = bpy.data.objects.new("Key_Sun", sun)
studio.objects.link(so)
travel = Vector((0.82, 0.36, -0.88)).normalized()
so.rotation_euler = travel.to_track_quat("-Z", "Y").to_euler()
area = bpy.data.lights.new("Fill", "AREA")
area.energy, area.size, area.color = 6.0, 2.0, (0.9, 0.93, 1.0)
ao = bpy.data.objects.new("Fill", area)
studio.objects.link(ao)
ao.location = (0.4, -2.2, 1.2)
ao.rotation_euler = (Vector((0, -0.2, 0.2)) - ao.location).to_track_quat("-Z", "Y").to_euler()
world = bpy.data.worlds.new("Studio_World")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.75, 0.74, 0.72, 1)
bg.inputs["Strength"].default_value = 0.22

scene.render.engine = "CYCLES"
scene.cycles.samples = ARGS.samples
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.render.resolution_x, scene.render.resolution_y = 1398, 1758
scene.view_settings.view_transform = "Standard"
scene.render.image_settings.file_format = "PNG"

bpy.ops.object.select_all(action="DESELECT")
scene.frame_set(0)
lid_ob.rotation_euler.x = OPEN
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "printer.blend"), compress=True)


def grade(path):
    """Editorial finish: desaturate everything but the red ink, add grain."""
    img = bpy.data.images.load(path)
    w, h = img.size
    px = np.empty(w * h * 4, np.float32)
    img.pixels.foreach_get(px)
    px = px.reshape(h, w, 4)
    rgb = px[..., :3]
    lum = (rgb @ np.array([0.299, 0.587, 0.114], np.float32))[..., None]
    redness = np.clip((rgb[..., 0] - np.maximum(rgb[..., 1], rgb[..., 2]) - 0.08) / 0.2, 0, 1)[..., None]
    mono = np.clip((lum - 0.47) * 1.14 + 0.47, 0, 1) * np.array([1.0, 0.982, 0.953], np.float32)
    out = mono * (1 - redness) + rgb * redness
    g = RNG.standard_normal((h // 2 + 1, w // 2 + 1)).astype(np.float32)
    g = np.repeat(np.repeat(g, 2, 0), 2, 1)[:h, :w]
    g = 0.6 * g + 0.4 * RNG.standard_normal((h, w)).astype(np.float32)
    out += (g * 0.026 * (1.0 - 0.5 * lum[..., 0]))[..., None]
    px[..., :3] = np.clip(out, 0, 1)
    img.pixels.foreach_set(px.ravel())
    img.filepath_raw, img.file_format = path, "PNG"
    img.save()
    bpy.data.images.remove(img)


if not ARGS.no_render:
    scene.render.filepath = os.path.join(OUT, "printer_preview.png")
    bpy.ops.render.render(write_still=True)
    grade(scene.render.filepath)

tris = sum(len(p.vertices) - 2 for o in printer_objects if o.type == "MESH" for p in o.data.polygons)
print("DONE triangles=%d paper_length=%.3f out=%s" % (tris, LP, OUT))
