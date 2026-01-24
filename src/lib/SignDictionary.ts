import { SignDefinition } from './types';

// Helper to convert Degrees to Radians
const rad = (deg: number) => deg * (Math.PI / 180);

export const LETTER_SIGNS: Record<string, SignDefinition> = {
    // Basic Fingerspelling Alphabet (A-Z) - Simplified placeholders
    'a': {
        id: 'letter_a', gloss: 'A', description: 'Fist with thumb on side', duration: 1000,
        handShapeRight: {
            'RightHand': { x: rad(0), y: rad(0), z: rad(0) },
            'RightHandThumb1': { x: rad(0), y: rad(90), z: rad(0) },
            'RightHandIndex1': { x: rad(90), y: rad(0), z: rad(0) },
            'RightHandMiddle1': { x: rad(90), y: rad(0), z: rad(0) },
        }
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
                time: 0.0, // Start (Neutral)
                boneRotations: {
                    'RightArm': { x: rad(0), y: rad(0), z: rad(80) }, // Arms down side
                    'RightForeArm': { x: rad(0), y: rad(0), z: rad(0) },
                }
            },
            {
                time: 0.3, // Raise Hand - Try POSITIVE Y to bring forward
                boneRotations: {
                    // Try lifting with Z-axis instead of X (Common in some rigs)
                    // Z: 80 -> 10 (Lift Up)
                    // Y: -45 (Bring Shoulder Forward)
                    'RightArm': { x: rad(0), y: rad(45), z: rad(20) }, // Y positive now
                    'RightForeArm': { x: rad(110), y: rad(0), z: rad(0) }, // Elbow Bend
                    'RightHand': { x: rad(0), y: rad(20), z: rad(0) }
                }
            },
            {
                time: 0.6, // Wave
                boneRotations: {
                    'RightArm': { x: rad(0), y: rad(45), z: rad(20) },
                    'RightForeArm': { x: rad(110), y: rad(0), z: rad(0) },
                    'RightHand': { x: rad(20), y: rad(30), z: rad(0) } // Wave
                }
            },
            {
                time: 1.0, // Return to Neutral
                boneRotations: {
                    'RightArm': { x: rad(0), y: rad(0), z: rad(80) },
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
