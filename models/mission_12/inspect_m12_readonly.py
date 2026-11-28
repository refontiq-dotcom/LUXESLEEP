# -*- coding: utf-8 -*-
# MISSION 12D - Inspection en LECTURE SEULE de LUXESLEEP_Mission_12.blend
# Ce script ne modifie rien, ne sauvegarde rien. Il ne fait que dumper la structure.
import bpy
import bmesh
import math
import mathutils

print("=" * 70)
print("LUXESLEEP MISSION 12D - INSPECTION LECTURE SEULE")
print("=" * 70)
print("Blender :", bpy.app.version_string)
print("Fichier :", bpy.data.filepath)

def section(t):
    print()
    print("=" * 70)
    print(t)
    print("=" * 70)

# ---------- Scenes ----------
section("SCENES")
for s in bpy.data.scenes:
    cam = s.camera.name if s.camera else None
    w = s.world.name if s.world else None
    print("- scene '%s' (camera: %s, monde: %s)" % (s.name, cam, w))

scene = bpy.context.scene

# ---------- Collections ----------
section("COLLECTIONS (hierarchie)")
def walk(c, d):
    for child in c.children:
        names = ", ".join(o.name for o in child.objects)
        print("  " * d + "* " + child.name + (("   [objets: " + names + "]") if names else ""))
        walk(child, d + 1)
root = scene.collection
names = ", ".join(o.name for o in root.objects)
print("* " + root.name + (("   [objets: " + names + "]") if names else ""))
walk(root, 1)
print("Collections existant dans la base de donnees :", [c.name for c in bpy.data.collections])

# ---------- Objets ----------
section("TOUS LES OBJETS")
for obj in bpy.data.objects:
    vis = "visible" if not obj.hide_get() else "masque"
    print("- '%s' | type=%s | %s" % (obj.name, obj.type, vis))

# ---------- Details meshes ----------
section("DETAILS DES MESHES")
for obj in bpy.data.objects:
    if obj.type != 'MESH':
        continue
    m = obj.data
    print()
    print("### OBJET MESH: " + obj.name)
    print("  parent : %s" % (obj.parent.name if obj.parent else None))
    try:
        print("  position : [%s, %s, %s]" % (
            round(obj.location.x, 3), round(obj.location.y, 3), round(obj.location.z, 3)))
    except Exception:
        print("  position : (erreur)")
    try:
        rx, ry, rz = obj.rotation_euler
        print("  rotation : deg [%s, %s, %s]" % (round(math.degrees(rx), 3), round(math.degrees(ry), 3), round(math.degrees(rz), 3)))
    except Exception:
        print("  rotation : (erreur)")
    try:
        print("  echelle  : [%s, %s, %s]" % (round(obj.scale.x, 4), round(obj.scale.y, 4), round(obj.scale.z, 4)))
        print("  dimensions (avec modificateurs) : [%s, %s, %s]" % (
            round(obj.dimensions.x, 3), round(obj.dimensions.y, 3), round(obj.dimensions.z, 3)))
    except Exception:
        print("  echelle/dimensions : (erreur)")
    print("  sommets=%d  aretes=%d  faces=%d" % (len(m.vertices), len(m.edges), len(m.polygons)))
    types = {}
    for p in m.polygons:
        types[len(p.vertices)] = types.get(len(p.vertices), 0) + 1
    print("  faces par n-gon : " + str(sorted(types.items())))
    print("  couches UV : %s" % [uv.name for uv in m.uv_layers])
    mats = []
    for slot in obj.material_slots:
        mats.append(slot.material.name if slot.material else None)
    print("  materiaux (slots) : %s" % mats)
    for md in obj.modifiers:
        extra = ""
        try:
            if md.type == 'SUBSURF':
                extra = " levels_vp=%s levels_rd=%s" % (md.levels, md.render_levels)
            elif md.type == 'DISPLACE':
                extra = " strength=%s mid=%s tex=%s" % (md.strength, md.mid_level, md.texture.name if md.texture else None)
            elif md.type == 'MIRROR':
                extra = " axes=%s" % list(md.use_axis)
            elif md.type == 'BEVEL':
                extra = " width=%s segments=%s" % (md.width, md.segments)
        except Exception:
            extra = ""
        print("  modificateur : %s type=%s viewport=%s render=%s %s" % (md.name, md.type, md.show_viewport, md.show_render, extra))

# ---------- Topologie cible ----------
section("ANALYSE TOPOLOGIQUE - CANDIDATS RELIEF")
targets = [o for o in bpy.data.objects if o.type == 'MESH' and
           ('mattress' in o.name.lower() or 'cover' in o.name.lower() or 'top' in o.name.lower())]
if not targets:
    print("Aucun objet ne contient 'mattress', 'cover' ni 'top' dans son nom.")
for obj in targets:
    m = obj.data
    print()
    print("### %s" % obj.name)
    bm = bmesh.new()
    bm.from_mesh(m)
    valence = {}
    for v in bm.verts:
        valence[len(v.link_edges)] = valence.get(len(v.link_edges), 0) + 1
    print("  valence des sommets (nb aretes -> nb sommets) : %s" % sorted(valence.items()))
    loose_v = len(m.vertices) - len([v for v in m.vertices if v.is_linked]) if False else 0
    # faces du "dessus" : normale locale proche de +Z
    topq = [p for p in m.polygons if p.normal.z > 0.8]
    topn = [p for p in m.polygons if p.normal.z < -0.8]
    if topq:
        zmin = min(p.center.z for p in topq)
        zmax = max(p.center.z for p in topq)
        print("  faces vers +Z (normale>0.8) : %d (z local de %.3f a %.3f)" % (len(topq), zmin, zmax))
        for p in topq[:5]:
            print("     ex. face %d : n-verts=%d centre=[%.3f, %.3f, %.3f] mat=%s" % (
                p.index, len(p.vertices), p.center.x, p.center.y, p.center.z, p.material_index))
    if topn:
        print("  faces vers -Z (normale<-0.8) : %d" % len(topn))
    bm.free()
    # box bounds
    bb = [obj.matrix_world @ mathutils.Vector(c) for c in obj.bound_box]
    print("  box bounds monde : x [%.3f..%.3f] y [%.3f..%.3f] z [%.3f..%.3f]" % (
        min(v.x for v in bb), max(v.x for v in bb),
        min(v.y for v in bb), max(v.y for v in bb),
        min(v.z for v in bb), max(v.z for v in bb)))
    # estimation densite du dessus si relief en n x m tuiles
    if topq:
        xs = [p.center.x for p in topq]
        ys = [p.center.y for p in topq]
        w = max(xs) - min(xs)
        h = max(ys) - min(ys)
        print("  etendue 2D du dessus (locale) : largeur X=%.3f  profondeur Y=%.3f" % (w, h))

# ---------- Materiaux ----------
section("MATERIAUX")
for mat in bpy.data.materials:
    print()
    print("### " + mat.name + "  (type=%s)" % getattr(mat, "type", "?"))
    if mat.node_tree:
        for node in mat.node_tree.nodes:
            print("   node %s '%s'" % (node.type, node.name))
        bsdf = None
        for n in mat.node_tree.nodes:
            if n.type == 'BSDF_PRINCIPLED':
                bsdf = n
                break
        if bsdf:
            for sock in ('Base Color', 'Metallic', 'Roughness', 'Normal'):
                try:
                    l = bsdf.inputs.get(sock)
                except AttributeError:
                    l = None
                if l is None:
                    continue
                if getattr(l, 'is_linked', False) and l.links:
                    print("   %s : lie a '%s' (%s)" % (sock, l.links[0].from_node.name, l.links[0].from_node.type))
                else:
                    try:
                        print("   %s : %s" % (sock, tuple(round(c, 4) for c in l.default_value)))
                    except TypeError:
                        print("   %s : %s" % (sock, l.default_value))
    else:
        try:
            print("   couleur diffuse : %s" % tuple(round(c, 4) for c in mat.diffuse_color))
        except Exception:
            pass

# ---------- Textures / images ----------
section("IMAGES / TEXTURES")
for img in bpy.data.images:
    print("- %s (%dx%d)" % (img.name, img.size[0], img.size[1]))

# ---------- Fin ----------
section("FIN DE L'INSPECTION")
print("Aucune modification n'a ete effectuee. Le fichier n'a pas ete sauvegarde.")
