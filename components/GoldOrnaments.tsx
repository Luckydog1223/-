import React, { useRef, useMemo, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TreeState } from '../types';
import { getRandomSpherePoint, getConePoint } from '../utils/math';

interface GoldOrnamentsProps {
  count: number;
  treeState: TreeState;
}

const GoldOrnaments: React.FC<GoldOrnamentsProps> = ({ count, treeState }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Define colors for shimmer interpolation to avoid GC in loop
  const baseEmissive = useMemo(() => new THREE.Color("#FEDC56"), []);
  const brightEmissive = useMemo(() => new THREE.Color("#FFF8C9"), []); // Lighter/Whiter gold

  // Pre-calculate positions for both states
  const { particles } = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      // Scatter state: wide sphere
      const scatterPos = getRandomSpherePoint(12);
      
      // Tree state: tighter cone, ornaments sit slightly outside needles
      const treePos = getConePoint(8, 3.2, -4);
      
      data.push({
        scatterPosition: scatterPos,
        treePosition: treePos,
        scale: Math.random() * 0.15 + 0.05, // Random sizes
        speed: Math.random() * 0.5 + 0.5,
        phase: Math.random() * Math.PI * 2
      });
    }
    return { particles: data };
  }, [count]);

  // Current mix factor (0 = Scatter, 1 = Tree)
  const targetMix = treeState === TreeState.TREE_SHAPE ? 1 : 0;
  const currentMix = useRef(0);

  useLayoutEffect(() => {
    // Initial position set
    if (meshRef.current) {
      for (let i = 0; i < count; i++) {
        dummy.position.copy(particles[i].scatterPosition);
        dummy.scale.setScalar(particles[i].scale);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);
      }
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [count, dummy, particles]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Smooth transition logic
    // Using a simple lerp for the mix factor
    const speed = 2.5 * delta;
    if (Math.abs(currentMix.current - targetMix) > 0.001) {
      currentMix.current = THREE.MathUtils.lerp(currentMix.current, targetMix, speed);
    } else {
        currentMix.current = targetMix;
    }

    const t = currentMix.current;
    const time = state.clock.getElapsedTime();

    // --- Shimmer Effect Logic ---
    if (materialRef.current) {
      // 1. Calculate Shimmer Base & Strength
      // t=0 (Scattered) -> Low base, low shimmer
      // t=1 (Tree)      -> Higher base, high sparkle
      
      const baseIntensity = 0.4 + (0.3 * t); // Base glow increases in tree form
      const shimmerAmp = 0.1 + (0.4 * t);    // Amplitude increases in tree form

      // 2. Wave Functions
      // Mix a slow breathing wave with a fast sparkle wave
      const slowWave = Math.sin(time * 1.5);
      const fastWave = Math.sin(time * 6.0 + 2.0);
      
      // Combined wave normalized roughly to -1 to 1 range
      const wave = (slowWave * 0.3) + (fastWave * 0.7);

      // 3. Apply Intensity
      materialRef.current.emissiveIntensity = baseIntensity + (wave * shimmerAmp);

      // 4. Subtle Color Shift
      // When intensity is high, shift slightly towards white-gold (specular highlight feel)
      // Only do this significantly when in tree state (t > 0.5)
      const colorMix = (wave * 0.5 + 0.5) * 0.3 * t; // Max 0.3 mix factor
      materialRef.current.emissive.lerpColors(baseEmissive, brightEmissive, colorMix);
    }
    // -----------------------------

    for (let i = 0; i < count; i++) {
      const p = particles[i];

      // Interpolate position
      const x = THREE.MathUtils.lerp(p.scatterPosition.x, p.treePosition.x, t);
      const y = THREE.MathUtils.lerp(p.scatterPosition.y, p.treePosition.y, t);
      const z = THREE.MathUtils.lerp(p.scatterPosition.z, p.treePosition.z, t);

      // Add "breathing" or floating motion
      // More chaotic in scatter, structured in tree
      const floatIntensity = THREE.MathUtils.lerp(1.5, 0.1, t); 
      const floatY = Math.sin(time * p.speed + p.phase) * floatIntensity;
      const floatX = Math.cos(time * p.speed * 0.5 + p.phase) * floatIntensity * 0.5;

      dummy.position.set(x + floatX, y + floatY, z);
      
      // Scale animation (pop in/out slightly based on state or time)
      const scalePulse = Math.sin(time * 2 + p.phase) * 0.02 + 1;
      dummy.scale.setScalar(p.scale * scalePulse);
      
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial 
        ref={materialRef}
        color="#D4AF37" 
        roughness={0.1} 
        metalness={1.0} 
        emissive={baseEmissive}
        emissiveIntensity={0.4}
      />
    </instancedMesh>
  );
};

export default GoldOrnaments;