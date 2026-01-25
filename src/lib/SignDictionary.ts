import { SignDefinition } from './types';

// Helper to convert Degrees to Radians
const rad = (deg: number) => deg * (Math.PI / 180);

export const LETTER_SIGNS: Record<string, SignDefinition> = {
    // Basic Fingerspelling Alphabet (A-Z) - Simplified placeholders
    'a': {
        id: 'letter_a', gloss: 'A', description: 'Fist with thumb on side', duration: 1000,
        keyframes: [
            {
                time: 0.0,
                boneRotations: {
                    // Start from approx Idle
                    'RightArm': { x: rad(20), y: 0, z: rad(-80) },
                    'RightForeArm': { x: rad(10), y: 0, z: 0 },
                    'RightHand': { x: 0, y: 0, z: 0 },
                    'RightHandThumb1': { x: 0, y: 0, z: 0 },
                    'RightHandIndex1': { x: 0, y: 0, z: 0 },
                    'RightHandMiddle1': { x: 0, y: 0, z: 0 },
                    'RightHandRing1': { x: 0, y: 0, z: 0 },
                    'RightHandPinky1': { x: 0, y: 0, z: 0 },
                }
            },
            {
                time: 1.0,
                boneRotations: {
                    // Raise Hand for Fingerspelling
                    'RightArm': { x: rad(50), y: rad(-20), z: rad(-20) },
                    'RightForeArm': { x: rad(100), y: 0, z: 0 },
                    // 'A' Shape
                    'RightHand': { x: 0, y: 0, z: 0 },
                    'RightHandThumb1': { x: rad(0), y: rad(90), z: rad(0) },
                    'RightHandIndex1': { x: rad(90), y: rad(0), z: rad(0) },
                    'RightHandMiddle1': { x: rad(90), y: rad(0), z: rad(0) },
                    'RightHandRing1': { x: rad(90), y: rad(0), z: rad(0) },
                    'RightHandPinky1': { x: rad(90), y: rad(0), z: rad(0) },
                }
            }
        ]
    },
    // ... would add B-Z here
};

export const WORD_SIGNS: Record<string, SignDefinition> = {
    'HELLO': {
        id: 'sign_hello',
        gloss: 'HELLO',
        description: 'Salute gesture',
        duration: 2000,
        keyframes: [
            {
                time: 0.0, // Start (Neutral - Arms Down, slightly forward)
                boneRotations: {
                    'RightArm': { x: rad(20), y: rad(0), z: rad(-80) },
                    'RightForeArm': { x: rad(0), y: rad(0), z: rad(0) },
                    'RightHand': { x: rad(0), y: rad(0), z: rad(0) }
                }
            },
            {
                time: 0.3, // Raise Hand - Shoulder Height, Elbow Bent
                boneRotations: {
                    'RightArm': { x: rad(30), y: rad(0), z: rad(-10) },
                    'RightForeArm': { x: rad(110), y: rad(0), z: rad(0) }, // Flexion
                    'RightHand': { x: rad(0), y: rad(0), z: rad(0) }
                }
            },
            {
                time: 0.5, // Wave Out
                boneRotations: {
                    'RightArm': { x: rad(30), y: rad(0), z: rad(-10) },
                    'RightForeArm': { x: rad(110), y: rad(0), z: rad(0) },
                    'RightHand': { x: rad(0), y: rad(0), z: rad(-45) } // Wave Out
                }
            },
            {
                time: 0.7, // Wave In
                boneRotations: {
                    'RightArm': { x: rad(30), y: rad(0), z: rad(-10) },
                    'RightForeArm': { x: rad(110), y: rad(0), z: rad(0) },
                    'RightHand': { x: rad(0), y: rad(0), z: rad(45) } // Wave In
                }
            },
            {
                time: 1.0, // Return to Neutral
                boneRotations: {
                    'RightArm': { x: rad(20), y: rad(0), z: rad(-80) },
                    'RightForeArm': { x: rad(0), y: rad(0), z: rad(0) },
                    'RightHand': { x: rad(0), y: rad(0), z: rad(0) }
                }
            }
        ]
    }
};

export const getSign = (word: string): SignDefinition | null => {
    const uppercased = word.toUpperCase();
    if (WORD_SIGNS[uppercased]) return WORD_SIGNS[uppercased];

    // Check if single letter
    if (word.length === 1 && LETTER_SIGNS[word.toLowerCase()]) {
        return LETTER_SIGNS[word.toLowerCase()];
    }

    return null;
};
