import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, useGLTF, Html } from '@react-three/drei';
// Post-processing removed for stability
import * as THREE from 'three';

// Use the locally downloaded model
const AVATAR_URL = "/models/avatar.glb";

interface RealisticAvatarProps {
  signSequence?: any[];
}

function RealisticAvatar({ signSequence = [] }: RealisticAvatarProps) {
  const { scene } = useGLTF(AVATAR_URL);
  const bonesMap = useRef<Record<string, THREE.Bone>>({});

  // Track animation state
  const animState = useRef({
    startTime: 0,
    isPlaying: false,
    currentSignIndex: 0,
    signStartTime: 0
  });

  // Reset animation when sequence changes
  useEffect(() => {
    if (signSequence.length > 0) {
      animState.current.isPlaying = false;
      animState.current.currentSignIndex = 0;
      animState.current.startTime = 0;
      animState.current.signStartTime = 0;
    }
  }, [signSequence]);

  const applyPose = (targetBones: Record<string, { x: number, y: number, z: number }>) => {
    Object.keys(targetBones).forEach(boneName => {
      // Remap generic names to specific model names
      let realBoneName = boneName;
      let boneFound = false;

      // Strategy: Try exact name, then variations
      const variations = [
        boneName,                                   // Exact
        boneName === 'RightArm' ? 'RightUpArm' : '', // Mixamo
        boneName === 'RightArm' ? 'UpperArmR' : '',  // RPM
        boneName === 'RightArm' ? 'R_Arm' : '',
        boneName === 'RightForeArm' ? 'RightForeArm' : '',
        boneName === 'RightForeArm' ? 'LowerArmR' : '',
        boneName === 'RightForeArm' ? 'R_ForeArm' : '',
        boneName === 'RightHand' ? 'RightHand' : '',
        boneName === 'RightHand' ? 'Palm1R' : '',
        boneName === 'RightHand' ? 'R_Hand' : '',
        // Add Left Side for Idle Pose
        boneName === 'LeftArm' ? 'LeftUpArm' : '',
        boneName === 'LeftArm' ? 'UpperArmL' : '',
        boneName === 'LeftArm' ? 'L_Arm' : '',
        boneName === 'LeftForeArm' ? 'LeftForeArm' : '',
        boneName === 'LeftForeArm' ? 'LowerArmL' : '',
        boneName === 'LeftForeArm' ? 'L_ForeArm' : '',
        boneName === 'LeftHand' ? 'LeftHand' : '',
        boneName === 'LeftHand' ? 'Palm1L' : '',
        boneName === 'LeftHand' ? 'L_Hand' : '',
      ].filter(n => n !== '');

      for (const name of variations) {
        if (bonesMap.current[name]) {
          realBoneName = name;
          boneFound = true;
          break;
        }
      }

      const bone = bonesMap.current[realBoneName];
      if (bone) {
        const rot = targetBones[boneName];
        bone.rotation.set(rot.x, rot.y, rot.z);
      }
    });
  };

  useEffect(() => {
    scene.traverse((child: any) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
      if (child.isBone) {
        bonesMap.current[child.name] = child;
      }
    });
    console.log("Avatar Loaded. Applying Idle Pose.");

    // Initial Idle Pose (Arms at sides)
    const rad = THREE.MathUtils.degToRad;
    const idlePose = {
      'RightArm': { x: rad(20), y: 0, z: rad(-80) },
      'RightForeArm': { x: rad(10), y: 0, z: -0.1 },
      'LeftArm': { x: rad(20), y: 0, z: rad(80) },
      'LeftForeArm': { x: rad(10), y: 0, z: 0.1 },
    };
    applyPose(idlePose);

  }, [scene]);

  // Animation Loop
  useFrame((state) => {
    if (!signSequence || signSequence.length === 0) return;

    const now = state.clock.elapsedTime * 1000; // ms

    // Start sequence if new
    if (!animState.current.isPlaying && animState.current.currentSignIndex < signSequence.length) {
      animState.current.isPlaying = true;
      animState.current.startTime = now;
      animState.current.signStartTime = now;
      console.log("Starting Animation Sequence");
    }

    const currentIndex = animState.current.currentSignIndex;
    if (currentIndex >= signSequence.length) {
      animState.current.isPlaying = false;
      return; // Finished
    }

    const currentSign = signSequence[currentIndex];
    const signDuration = currentSign.duration || 1000;
    const progress = (now - animState.current.signStartTime) / signDuration;

    if (progress >= 1.0) {
      // Next Sign
      animState.current.currentSignIndex++;
      animState.current.signStartTime = now;
    } else {
      // Animate Frame
      if (currentSign.keyframes) {
        const frames = currentSign.keyframes;
        // Find next frame
        let nextFrameIdx = frames.findIndex((f: any) => f.time >= progress);
        if (nextFrameIdx === -1) nextFrameIdx = frames.length - 1;

        let prevFrameIdx = nextFrameIdx > 0 ? nextFrameIdx - 1 : 0;

        const prevFrame = frames[prevFrameIdx];
        const nextFrame = frames[nextFrameIdx];

        // Local progress between these two frames
        const timeDiff = nextFrame.time - prevFrame.time;
        const localAlpha = timeDiff <= 0 ? 0 : (progress - prevFrame.time) / timeDiff;

        // Apply Rotations
        const targetBones = nextFrame.boneRotations;
        const prevBones = prevFrame.boneRotations;

        const interpolatedBones: Record<string, { x: number, y: number, z: number }> = {};

        Object.keys(targetBones).forEach(boneName => {
          const targetRot = targetBones[boneName];
          const prevRot = prevBones[boneName] || { x: 0, y: 0, z: 0 };
          // Interpolate
          interpolatedBones[boneName] = {
            x: THREE.MathUtils.lerp(prevRot.x, targetRot.x, localAlpha),
            y: THREE.MathUtils.lerp(prevRot.y, targetRot.y, localAlpha),
            z: THREE.MathUtils.lerp(prevRot.z, targetRot.z, localAlpha)
          };
        });

        applyPose(interpolatedBones);
      }
    }
  });

  // Centered and bigger
  return <primitive object={scene} position={[0, -0.9, 0]} scale={1.0} />
}

interface Avatar3DProps {
  signSequence?: any[];
}

const Avatar3D: React.FC<Avatar3DProps> = ({ signSequence = [] }) => {
  return (
    <div style={{ width: '100%', height: '100%', minHeight: '500px', background: '#050505' }}>
      <Canvas
        shadows
        // Camera: Centered full body view
        camera={{ position: [0, 0.9, 3.5], fov: 50 }}
        gl={{
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
          antialias: true,
          preserveDrawingBuffer: true, // Fix for Context Lost
          powerPreference: "high-performance"
        }}
      >
        <fog attach="fog" args={['#050505', 5, 10]} />

        {/* Optimized Lighting - Less expensive */}
        <ambientLight intensity={0.7} />

        <spotLight
          position={[0, 2, 5]}
          angle={0.4}
          penumbra={0.5}
          intensity={2.0}
          color="#ffebd4"
          castShadow // Keeping shadow but optimizing map size below if needed
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />

        <pointLight position={[2, 1, 3]} intensity={1.0} color="#ffd4bd" />
        <pointLight position={[-2, 1, 3]} intensity={1.0} color="#ffd4bd" />

        <Environment preset="city" blur={0.8} />

        <Suspense fallback={<Html center><div style={{ color: '#888' }}>Loading Avatar...</div></Html>}>
          <RealisticAvatar signSequence={signSequence} />
        </Suspense>

        {/* Optimized Shadows: Lower resolution, slightly less expensive */}
        <ContactShadows resolution={512} scale={10} blur={2.0} opacity={0.5} far={10} color="#000000" />

        <OrbitControls
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 2}
          minAzimuthAngle={-Math.PI / 12}
          maxAzimuthAngle={Math.PI / 12}
          minDistance={3}
          maxDistance={6.0}
          target={[0, 0.9, 0]}
          enablePan={false}
        />
      </Canvas>
    </div>
  );
};

export default Avatar3D;
