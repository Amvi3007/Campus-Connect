import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Environment } from '@react-three/drei';
import { useReducedMotion } from 'framer-motion';

/**
 * Tweakable 3D emblem settings:
 * - COLORS: deep navy core + warm gold outer rings
 * - ROTATION_SPEED: idle spin speed (radians/sec)
 * - MOUSE_INFLUENCE: how strongly the shape tilts toward the pointer
 */
const COLORS = {
  navy: '#14213d',
  gold: '#c59b38',
  goldLight: '#e3c983',
};
const ROTATION_SPEED = 0.28;
const MOUSE_INFLUENCE = 0.45;

function canUseWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

function CampusEmblem({ pointer }) {
  const groupRef = useRef(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    // Gentle continuous rotation
    groupRef.current.rotation.y += delta * ROTATION_SPEED;
    // Smoothly ease toward pointer position
    const targetX = pointer.current.y * MOUSE_INFLUENCE;
    const targetZ = -pointer.current.x * (MOUSE_INFLUENCE * 0.5);
    groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * 0.06;
    groupRef.current.rotation.z += (targetZ - groupRef.current.rotation.z) * 0.06;
  });

  return (
    <Float speed={1.8} rotationIntensity={0.25} floatIntensity={0.45}>
      <group ref={groupRef}>
        {/* Faceted navy core */}
        <mesh>
          <icosahedronGeometry args={[1.05, 0]} />
          <meshStandardMaterial
            color={COLORS.navy}
            roughness={0.28}
            metalness={0.65}
          />
        </mesh>

        {/* Primary gold orbital ring */}
        <mesh rotation={[Math.PI / 3, 0.3, 0]}>
          <torusGeometry args={[1.55, 0.055, 24, 96]} />
          <meshStandardMaterial
            color={COLORS.gold}
            roughness={0.22}
            metalness={0.85}
          />
        </mesh>

        {/* Secondary fine gold ring */}
        <mesh rotation={[-Math.PI / 3.2, -0.4, 0.5]}>
          <torusGeometry args={[1.82, 0.025, 20, 96]} />
          <meshStandardMaterial
            color={COLORS.goldLight}
            roughness={0.3}
            metalness={0.8}
          />
        </mesh>
      </group>
    </Float>
  );
}

export function Hero3DFallback() {
  return (
    <div className='hero-fallback' aria-hidden='true'>
      <div className='hero-fallback-ring'>CC</div>
    </div>
  );
}

export default function Hero3D() {
  const prefersReducedMotion = useReducedMotion();
  const [webglSupported] = useState(() => canUseWebGL());
  const pointer = useRef({ x: 0, y: 0 });

  if (!webglSupported || prefersReducedMotion) {
    return <Hero3DFallback />;
  }

  function handlePointerMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    pointer.current = {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
    };
  }

  function handlePointerLeave() {
    pointer.current = { x: 0, y: 0 };
  }

  return (
    <div
      style={{ width: '100%', height: '100%' }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-hidden='true'
    >
      <Canvas
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 5, 5]} intensity={1.4} color='#fff6e0' />
        <pointLight position={[-4, -3, 3]} intensity={0.7} color='#c59b38' />
        <CampusEmblem pointer={pointer} />
        <Environment preset='city' />
      </Canvas>
    </div>
  );
}
