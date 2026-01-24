export type HandShape = Record<string, { x: number, y: number, z: number }>; // Bone Name -> Rotation Euler
export type BodyPose = Record<string, { x: number, y: number, z: number }>;
export type FacialExpression = {
    morphTargets: Record<string, number>; // MorphTarget Name -> Value
};

export interface SignDefinition {
    id: string;
    gloss: string;
    description: string;
    duration: number; // in milliseconds
    handShapeRight?: HandShape;
    handShapeLeft?: HandShape;
    bodyPose?: BodyPose;
    facialExpression?: FacialExpression;
    // For movement, we might need keyframes. For now, simple poses.
    keyframes?: {
        time: number; // 0 to 1 (normalized)
        boneRotations: Record<string, { x: number, y: number, z: number }>;
    }[];
}

export type SignDictionary = Record<string, SignDefinition>;
