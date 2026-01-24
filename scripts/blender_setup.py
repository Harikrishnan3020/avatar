import bpy
import math

def cleanup_scene():
    """Removes all objects from the current scene to start fresh."""
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()

def create_skin_material():
    """Creates a photorealistic skin material using Principled BSDF."""
    mat = bpy.data.materials.new(name="Realistic_Skin")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    
    # Clear default nodes
    nodes.clear()
    
    # Output Node
    node_output = nodes.new(type='ShaderNodeOutputMaterial')
    node_output.location = (400, 0)
    
    # Principled BSDF
    node_bsdf = nodes.new(type='ShaderNodeBsdfPrincipled')
    node_bsdf.location = (0, 0)
    
    # Skin Settings (Approximation of human skin)
    node_bsdf.inputs['Base Color'].default_value = (0.8, 0.6, 0.5, 1)  # Base skin tone
    node_bsdf.inputs['Subsurface Weight'].default_value = 1.0       # Enable SSS
    node_bsdf.inputs['Subsurface Radius'].default_value = (1.0, 0.2, 0.1) # Reddish scattering
    node_bsdf.inputs['Subsurface Scale'].default_value = 0.05
    node_bsdf.inputs['Roughness'].default_value = 0.4              # Natural skin oiliness
    node_bsdf.inputs['Specular IOR Level'].default_value = 0.3         # Soft specular
    
    # Noise Texture for "Pores"
    node_noise = nodes.new(type='ShaderNodeTexNoise')
    node_noise.inputs['Scale'].default_value = 50.0
    node_noise.location = (-400, 200)
    
    node_bump = nodes.new(type='ShaderNodeBump')
    node_bump.inputs['Strength'].default_value = 0.1
    node_bump.location = (-200, 0)
    
    links.new(node_noise.outputs['Fac'], node_bump.inputs['Height'])
    links.new(node_bump.outputs['Normal'], node_bsdf.inputs['Normal'])
    links.new(node_bsdf.outputs['BSDF'], node_output.inputs['Surface'])
    
    return mat

def create_mannequin_mesh():
    """Creates a basic humanoid mesh structure to apply the rig to."""
    # Create a collection of cubes representing body parts
    # This is a placeholder for a sculpted mesh
    
    # Torso
    bpy.ops.mesh.primitive_cube_add(size=1, scale=(0.5, 0.3, 0.8), location=(0, 0, 1.4))
    torso = bpy.context.active_object
    torso.name = "Body_Torso"
    
    # Head
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.25, location=(0, 0, 2.3))
    head = bpy.context.active_object
    head.name = "Body_Head"
    
    # Right Arm (Upper)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.1, depth=0.6, location=(0.7, 0, 1.9))
    r_arm_up = bpy.context.active_object
    r_arm_up.name = "Body_Arm_R_Up"
    r_arm_up.rotation_euler = (0, 1.57, 0)
    
    # Join them into one mesh for skinning
    ctx = {
        'active_object': torso,
        'selected_objects': [torso, head, r_arm_up], 
        'selected_editable_objects': [torso, head, r_arm_up]
    }
    bpy.ops.object.join(ctx)
    
    # Apply Modifier
    bpy.ops.object.shade_smooth()
    
    return torso

def create_armature(mesh_obj):
    """Creates a rig specifically for Sign Language (detailed hands)."""
    bpy.ops.object.armature_add(enter_editmode=True, location=(0,0,0))
    armature = bpy.context.active_object
    armature.name = "Avatar_Rig"
    amt = armature.data
    
    bones = amt.edit_bones
    
    # Clear default bone
    if 'Bone' in bones:
        bones.remove(bones['Bone'])
    
    # Spine / Root
    spine = bones.new('spine')
    spine.head = (0, 0, 1.0)
    spine.tail = (0, 0, 1.8)
    
    # Head
    head_bone = bones.new('head')
    head_bone.head = (0, 0, 2.0)
    head_bone.tail = (0, 0, 2.5)
    head_bone.parent = spine
    
    # Shoulder R
    shoulder_r = bones.new('shoulder.R')
    shoulder_r.head = (0.2, 0, 1.8)
    shoulder_r.tail = (0.5, 0, 1.8)
    shoulder_r.parent = spine
    
    # Arm R
    arm_r = bones.new('upper_arm.R')
    arm_r.head = (0.5, 0, 1.8)
    arm_r.tail = (1.0, 0, 1.8)
    arm_r.parent = shoulder_r
    
    # Forearm R
    forearm_r = bones.new('forearm.R')
    forearm_r.head = (1.0, 0, 1.8)
    forearm_r.tail = (1.5, 0, 1.8)
    forearm_r.parent = arm_r
    
    # Hand R
    hand_r = bones.new('hand.R')
    hand_r.head = (1.5, 0, 1.8)
    hand_r.tail = (1.7, 0, 1.8)
    hand_r.parent = forearm_r
    
    # Fingers (Simple setup for 5 fingers)
    finger_names = ['thumb', 'index', 'middle', 'ring', 'pinky']
    finger_origins = [
        (1.6, 0.1, 1.8), # Thumb
        (1.7, 0.05, 1.8), # Index
        (1.72, 0, 1.8),   # Middle
        (1.7, -0.05, 1.8),# Ring
        (1.65, -0.1, 1.8) # Pinky
    ]
    
    for i, name in enumerate(finger_names):
        # Proximal
        b1 = bones.new(f'{name}.01.R')
        b1.head = finger_origins[i]
        b1.tail = (b1.head.x + 0.1, b1.head.y, b1.head.z)
        b1.parent = hand_r
        
        # Intermediate
        b2 = bones.new(f'{name}.02.R')
        b2.head = b1.tail
        b2.tail = (b2.head.x + 0.08, b2.head.y, b2.head.z)
        b2.parent = b1
        
        # Distal
        b3 = bones.new(f'{name}.03.R')
        b3.head = b2.tail
        b3.tail = (b3.head.x + 0.08, b3.head.y, b3.head.z)
        b3.parent = b2

    bpy.ops.object.mode_set(mode='OBJECT')
    
    # Parent Mesh to Armature
    mesh_obj.select_set(True)
    armature.select_set(True)
    bpy.context.view_layer.objects.active = armature
    bpy.ops.object.parent_set(type='AUTOMATIC')
    
    return armature

def setup_lighting():
    """Sets up a studio lighting environment."""
    # Key Light
    bpy.ops.object.light_add(type='AREA', location=(2, -2, 3))
    key = bpy.context.active_object
    key.data.energy = 500
    key.name = "Key_Light"
    
    # Fill Light
    bpy.ops.object.light_add(type='AREA', location=(-2, -1, 2))
    fill = bpy.context.active_object
    fill.data.energy = 200
    fill.name = "Fill_Light"
    
    # Rim Light
    bpy.ops.object.light_add(type='SPOT', location=(0, 3, 3))
    rim = bpy.context.active_object
    rim.data.energy = 1000
    rim.rotation_euler = (math.radians(135), 0, 0)
    rim.name = "Rim_Light"

def main():
    cleanup_scene()
    
    # Create Mesh
    avatar_mesh = create_mannequin_mesh()
    
    # Create Material
    skin_mat = create_skin_material()
    if len(avatar_mesh.data.materials) == 0:
        avatar_mesh.data.materials.append(skin_mat)
    else:
        avatar_mesh.data.materials[0] = skin_mat
        
    # Rig
    create_armature(avatar_mesh)
    
    # Lighting
    setup_lighting()
    
    print("Avatar Generation Complete. Ready for export.")

if __name__ == "__main__":
    main()
