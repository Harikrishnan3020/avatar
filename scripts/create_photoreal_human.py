import bpy
import random
import os

def setup_scene():
    # Clear scene
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    
    # Set Render Engine to Cycles (Required for SSS/Realism)
    bpy.context.scene.render.engine = 'CYCLES'
    try:
        bpy.context.scene.cycles.device = 'GPU'
    except:
        pass # Fallback to CPU if GPU not configured
    bpy.context.scene.cycles.samples = 128

def create_photoreal_skin_material():
    mat = bpy.data.materials.new(name="Photoreal_Skin_Master")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()
    
    # Output
    out = nodes.new('ShaderNodeOutputMaterial')
    out.location = (800, 0)
    
    # Principled BSDF
    bsdf = nodes.new('ShaderNodeBsdfPrincipled')
    bsdf.location = (0, 0)
    # SSS
    bsdf.inputs['Subsurface Weight'].default_value = 1.0
    bsdf.inputs['Subsurface Scale'].default_value = 0.05
    bsdf.inputs['Subsurface Radius'].default_value = (1.0, 0.35, 0.2) # Skin scattering
    # Base Color (Melanin approximation)
    bsdf.inputs['Base Color'].default_value = (0.38, 0.22, 0.16, 1) # Darker/Natural tone
    bsdf.inputs['Roughness'].default_value = 0.35
    
    # Micro-Displacement / Pores (Noise Texture)
    tex_noise = nodes.new('ShaderNodeTexNoise')
    tex_noise.inputs['Scale'].default_value = 150.0
    tex_noise.inputs['Detail'].default_value = 10.0
    tex_noise.location = (-600, 200)
    
    tex_voronoi = nodes.new('ShaderNodeTexVoronoi')
    tex_voronoi.inputs['Scale'].default_value = 200.0
    tex_voronoi.location = (-600, 400)
    
    mix_texture = nodes.new('ShaderNodeMix')
    mix_texture.data_type = 'RGBA'
    mix_texture.blend_type = 'OVERLAY'
    mix_texture.inputs['Factor'].default_value = 0.5
    mix_texture.location = (-400, 300)
    
    links.new(tex_noise.outputs['Color'], mix_texture.inputs[6]) # A
    links.new(tex_voronoi.outputs['Color'], mix_texture.inputs[7]) # B
    
    bump = nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.15
    bump.inputs['Distance'].default_value = 0.005
    bump.location = (-200, 100)
    
    links.new(mix_texture.outputs['Result'], bump.inputs['Height'])
    links.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
    
    # Connection
    links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
    
    return mat

def create_base_human_form():
    """Generates a base mesh that has better topology than cubes."""
    # This is a 'Blockout' - User is expected to sculpt or replace this
    # But we make it smooth
    
    # Head
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=0.12, location=(0, 0, 1.7))
    head = bpy.context.active_object
    head.name = "Human_Head"
    bpy.ops.object.shade_smooth()
    
    # Torso
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.15, depth=0.6, location=(0, 0, 1.1))
    torso = bpy.context.active_object
    torso.name = "Human_Torso"
    bpy.ops.object.shade_smooth()
    
    # Apply Skin Material
    skin_mat = create_photoreal_skin_material()
    head.data.materials.append(skin_mat)
    torso.data.materials.append(skin_mat)
    
    # Join objects
    ctx = {
        'active_object': head,
        'selected_objects': [head, torso],
        'selected_editable_objects': [head, torso]
    }
    bpy.ops.object.join(ctx)
    
    return head

def add_hair_particle_system(emitter):
    # Create Hair System
    bpy.ops.object.select_all(action='DESELECT')
    emitter.select_set(True)
    bpy.context.view_layer.objects.active = emitter
    
    bpy.ops.object.particle_system_add()
    psys = emitter.particle_systems.active
    psys.name = "Real_Hair"
    psys.settings.type = 'HAIR'
    psys.settings.count = 500 # Rendering thousands is slow, this gives idea
    psys.settings.hair_length = 0.1
    psys.settings.use_hair_bspline = True
    psys.settings.display_step = 4
    
    # Hair Material
    mat_hair = bpy.data.materials.new(name="Real_Hair_Mat")
    mat_hair.use_nodes = True
    nodes = mat_hair.node_tree.nodes
    nodes.clear()
    out = nodes.new('ShaderNodeOutputMaterial')
    bsdf_hair = nodes.new('ShaderNodeBsdfHairPrincipled')
    bsdf_hair.inputs['Melanin'].default_value = 0.8 # Dark hair
    bsdf_hair.inputs['Roughness'].default_value = 0.2
    mat_hair.node_tree.links.new(bsdf_hair.outputs['BSDF'], out.inputs['Surface'])
    
    emitter.data.materials.append(mat_hair)
    psys.settings.material_slot_idx = len(emitter.data.materials) - 1


def create_rig(mesh_obj):
    """Creates a rig compatible with the web app (Mixamo naming)."""
    bpy.ops.object.armature_add(enter_editmode=True, location=(0,0,0))
    armature = bpy.context.active_object
    armature.name = "Avatar_Rig"
    amt = armature.data
    bones = amt.edit_bones
    
    if 'Bone' in bones:
        bones.remove(bones['Bone'])
        
    # Spine is needed as root usually
    spine = bones.new('Spine')
    spine.head = (0, 0, 1.0)
    spine.tail = (0, 0, 1.6)

    # Neck/Head
    neck = bones.new('Neck')
    neck.head = (0, 0, 1.6)
    neck.tail = (0, 0, 1.7)
    neck.parent = spine
    
    head = bones.new('Head')
    head.head = (0, 0, 1.7)
    head.tail = (0, 0, 2.0)
    head.parent = neck

    # Right Arm Chain
    shoulder = bones.new('RightShoulder')
    shoulder.head = (0.2, 0, 1.6)
    shoulder.tail = (0.4, 0, 1.6)
    shoulder.parent = spine
    
    arm = bones.new('RightArm')
    arm.head = (0.4, 0, 1.6)
    arm.tail = (0.8, 0, 1.6)
    arm.parent = shoulder
    
    forearm = bones.new('RightForeArm')
    forearm.head = (0.8, 0, 1.6)
    forearm.tail = (1.2, 0, 1.6)
    forearm.parent = arm
    
    hand = bones.new('RightHand')
    hand.head = (1.2, 0, 1.6)
    hand.tail = (1.3, 0, 1.6)
    hand.parent = forearm
    
    # Fingers (Basic)
    # Thumb
    thumb1 = bones.new('RightHandThumb1')
    thumb1.head = (1.25, 0.05, 1.6)
    thumb1.tail = (1.3, 0.1, 1.6)
    thumb1.parent = hand

    # Index
    index1 = bones.new('RightHandIndex1')
    index1.head = (1.3, 0.02, 1.6)
    index1.tail = (1.35, 0.02, 1.6)
    index1.parent = hand

    # Middle
    middle1 = bones.new('RightHandMiddle1')
    middle1.head = (1.3, 0, 1.6)
    middle1.tail = (1.35, 0, 1.6)
    middle1.parent = hand

    # Ring
    ring1 = bones.new('RightHandRing1')
    ring1.head = (1.3, -0.02, 1.6)
    ring1.tail = (1.35, -0.02, 1.6)
    ring1.parent = hand

    # Pinky
    pinky1 = bones.new('RightHandPinky1')
    pinky1.head = (1.3, -0.04, 1.6)
    pinky1.tail = (1.35, -0.04, 1.6)
    pinky1.parent = hand
    
    # Simple setup, extend as needed

    bpy.ops.object.mode_set(mode='OBJECT')
    
    # Parent Mesh to Armature (Automatic Weights)
    mesh_obj.select_set(True)
    armature.select_set(True)
    bpy.context.view_layer.objects.active = armature
    bpy.ops.object.parent_set(type='AUTOMATIC')
    
    return armature

def main():
    setup_scene()
    base_mesh = create_base_human_form()
    # add_hair_particle_system(base_mesh) # Disable hair for GLB stability for now
    
    # Create Rig
    create_rig(base_mesh)
    
    # Add Cinema Lighting
    bpy.ops.object.light_add(type='SPOT', location=(1, 2, 2.5))
    key = bpy.context.active_object
    key.data.energy = 1000
    key.data.shadow_soft_size = 0.5
    
    # Export
    output_path = os.path.join(os.getcwd(), "public", "models", "avatar.glb")
    # Ensure directory exists
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    print(f"Exporting to {output_path}...")
    bpy.ops.export_scene.gltf(filepath=output_path, export_format='GLB', export_yup=True)
    print("Photorealistic Human Generation Script Complete.")

if __name__ == "__main__":
    main()
