import bpy
import random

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

def main():
    setup_scene()
    base_head = create_base_human_form()
    add_hair_particle_system(base_head)
    
    # Add Cinema Lighting
    bpy.ops.object.light_add(type='SPOT', location=(1, 2, 2.5))
    key = bpy.context.active_object
    key.data.energy = 1000
    key.data.shadow_soft_size = 0.5
    
    print("Photorealistic Human Generation Script Complete.")

if __name__ == "__main__":
    main()
