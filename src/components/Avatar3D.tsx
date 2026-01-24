import React, { Suspense, useEffect, useRef, useMemo } from 'react';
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
  }, [scene]);

  // Animation Loop
  useFrame((state) => {
    if (!signSequence || signSequence.length === 0) return;

    const now = state.clock.elapsedTime * 1000; // ms

    // Start sequence if new
    if (!animState.current.isPlaying) {
      animState.current.isPlaying = true;
      animState.current.startTime = now;
      animState.current.currentSignIndex = 0;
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

        Object.keys(targetBones).forEach(boneName => {
          // Remap generic names to specific model names
          let realBoneName = boneName;
          if (boneName === 'RightArm') realBoneName = 'RightArm'; // Try standard names first, then fallbacks
          if (boneName === 'RightForeArm') realBoneName = 'RightForeArm';
          if (boneName === 'RightHand') realBoneName = 'RightHand';

          // RPM / Mixamo standard naming
          if (!bonesMap.current[realBoneName]) {
            if (boneName === 'RightArm') realBoneName = 'RightArm';
            if (boneName === 'RightForeArm') realBoneName = 'RightForeArm';
            if (boneName === 'RightHand') realBoneName = 'RightHand';
          }

          // Try the 'R' suffix if still not found (seen in some models)
          if (!bonesMap.current[realBoneName]) {
            if (boneName === 'RightArm') realBoneName = 'UpperArmR';
            if (boneName === 'RightForeArm') realBoneName = 'LowerArmR';
            if (boneName === 'RightHand') realBoneName = 'Palm1R';
          }

          // Try 'Right' prefix
          if (!bonesMap.current[realBoneName]) {
            if (boneName === 'RightArm') realBoneName = 'RightUpArm';
            if (boneName === 'RightForeArm') realBoneName = 'RightForeArm'; // sometimes matches
          }

          const bone = bonesMap.current[realBoneName];
          if (bone) {
            // console.log(`Animating ${realBoneName}`); // Uncomment for debug
            const targetRot = targetBones[boneName];
            const prevRot = prevBones[boneName] || { x: 0, y: 0, z: 0 };

            // Interpolate
            const x = THREE.MathUtils.lerp(prevRot.x, targetRot.x, localAlpha);
            const y = THREE.MathUtils.lerp(prevRot.y, targetRot.y, localAlpha);
            const z = THREE.MathUtils.lerp(prevRot.z, targetRot.z, localAlpha);

            bone.rotation.set(x, y, z);
          }
        });
      }
    }
  });

  // Adjusted for full body visibility
  return <primitive object={scene} position={[0, -1.8, 0]} scale={1.3} />
}

interface Avatar3DProps {
  signSequence?: any[];
}

const Avatar3D: React.FC<Avatar3DProps> = ({ signSequence = [] }) => {
  return (
    <div style={{ width: '100%', height: '100%', minHeight: '500px', background: '#050505' }}>
      <Canvas
        shadows
        camera={{ position: [0, 1.2, 5.5], fov: 40 }} // Moved back for full view
        gl={{
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
          antialias: true
        }}
      >
        <fog attach="fog" args={['#050505', 5, 10]} />

        {/* Cinematic Lighting Setup - "Rembrandt" style */}
        <ambientLight intensity={0.4} />

        {/* Key Light - Warm */}
        <spotLight
          position={[2, 2, 4]}
          angle={0.25}
          penumbra={0.2}
          intensity={2}
          color="#ffebd4"
          castShadow
          shadow-bias={-0.0001}
        />

        {/* Rim Light - Cool/Blue for contrast */}
        <spotLight position={[-2, 1, -2]} intensity={5} color="#4c7cff" />

        {/* Fill Light - Soft */}
        <pointLight position={[-1, 0, 2]} intensity={0.8} color="#ffd4bd" />

        {/* Realistic Environment Reflection (City or Studio) */}
        <Environment preset="city" blur={0.8} />

        <Suspense fallback={<Html center><div style={{ color: '#888', fontFamily: 'sans-serif' }}>Loading High-Fidelity Human...</div></Html>}>
          <RealisticAvatar signSequence={signSequence} />
        </Suspense>

        <ContactShadows resolution={1024} scale={10} blur={2.0} opacity={0.7} far={10} color="#000000" />

        <OrbitControls
          minPolarAngle={0}
          maxPolarAngle={Math.PI / 1.5}
          minDistance={1}
          maxDistance={8.0}
          target={[0, 1, 0]}
        />

      </Canvas>
    </div>
  );
};

export default Avatar3D;
