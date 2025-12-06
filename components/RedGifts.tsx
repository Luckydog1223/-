import React, { useRef, useMemo, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TreeState } from '../types';
import { getRandomSpherePoint, getConePoint } from '../utils/math';

interface RedGiftsProps {
  count: number;
  treeState: TreeState;
}

const RedGifts: React.FC<RedGiftsProps> = ({ count, treeState }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Pre-calculate positions
  const { particles } = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      // Scatter state: random position in sphere
      const scatterPos = getRandomSpherePoint(14);
      
      // Tree state: Distributed on the cone, but perhaps slightly more "nestled" or at the base
      const treePos = getConePoint(8, 3.5, -4);
      
      // Initial random rotation
      const randomRot = new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);

      data.push({
        scatterPosition: scatterPos,
        treePosition: treePos,
        initialRotation: randomRot,
        scale: Math.random() * 0.2 + 0.15, // Gifts are slightly blocky/larger
        speed: Math.random() * 0.4 + 0.2,
        phase: Math.random() * Math.PI * 2,
        rotationSpeed: new THREE.Vector3(
             (Math.random() - 0.5) * 0.02,
             (Math.random() - 0.5) * 0.02,
             (Math.random() - 0.5) * 0.02
        )
      });
    }
    return { particles: data };
  }, [count]);

  const targetMix = treeState === TreeState.TREE_SHAPE ? 1 : 0;
  const currentMix = useRef(0);

  useLayoutEffect(() => {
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

    // Transition mix
    const speed = 2.0 * delta;
    if (Math.abs(currentMix.current - targetMix) > 0.001) {
      currentMix.current = THREE.MathUtils.lerp(currentMix.current, targetMix, speed);
    } else {
        currentMix.current = targetMix;
    }

    const t = currentMix.current;
    const time = state.clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      const p = particles[i];

      // Position Lerp
      const x = THREE.MathUtils.lerp(p.scatterPosition.x, p.treePosition.x, t);
      const y = THREE.MathUtils.lerp(p.scatterPosition.y, p.treePosition.y, t);
      const z = THREE.MathUtils.lerp(p.scatterPosition.z, p.treePosition.z, t);

      // Add gentle floating motion
      const floatAmp = 0.2;
      const floatY = Math.sin(time * p.speed + p.phase) * floatAmp;
      
      dummy.position.set(x, y + floatY, z);

      // Rotation Logic
      // 1. Base rotation (spinning slowly)
      dummy.rotation.x = p.initialRotation.x + time * p.rotationSpeed.x;
      dummy.rotation.y = p.initialRotation.y + time * p.rotationSpeed.y;
      dummy.rotation.z = p.initialRotation.z + time * p.rotationSpeed.z;

      // 2. In Tree state, maybe we want them to align slightly more upright?
      // For gifts, tumbling/random rotation actually looks fine as "hanging" or "placed" irregularly.
      // We'll keep the slow tumble to catch light.

      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
      {/* Box Geometry for Gifts */}
      <boxGeometry args={[1, 1, 1]} /> 
      {/* Rich Red Material - Velvet/Satin look */}
      <meshStandardMaterial 
        color="#D21F3C" 
        roughness={0.3} 
        metalness={0.4}
        emissive="#500000"
        emissiveIntensity={0.3}
      />
    </instancedMesh>
  );
};

export default RedGifts;