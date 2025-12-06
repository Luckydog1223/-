import React, { useRef, useMemo, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TreeState } from '../types';
import { getRandomSpherePoint, getConePoint } from '../utils/math';

interface EmeraldNeedlesProps {
  count: number;
  treeState: TreeState;
}

const EmeraldNeedles: React.FC<EmeraldNeedlesProps> = ({ count, treeState }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const { particles } = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      const scatterPos = getRandomSpherePoint(15);
      // Needles form the core volume of the tree
      const treePos = getConePoint(8, 3, -4); 
      
      // Determine rotation: random in scatter, pointing up/out in tree
      const randomRot = new THREE.Euler(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*Math.PI);
      
      // Calculate normal vector for tree state (pointing away from center Y axis)
      const lookAtPos = new THREE.Vector3(treePos.x, treePos.y, treePos.z).normalize().add(treePos);

      data.push({
        scatterPosition: scatterPos,
        treePosition: treePos,
        randomRot,
        treeLookAt: lookAtPos,
        scale: Math.random() * 0.5 + 0.2, // Needles are thin but long
      });
    }
    return { particles: data };
  }, [count]);

  const targetMix = treeState === TreeState.TREE_SHAPE ? 1 : 0;
  const currentMix = useRef(0);

  useLayoutEffect(() => {
    if (meshRef.current) {
      // Initialize matrices to avoid flash of zero-positioned items
      for (let i = 0; i < count; i++) {
        dummy.position.set(0, -100, 0); // Hide initially
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);
      }
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [count, dummy]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Slower transition for needles for a "swirling" effect
    const speed = 2.0 * delta;
    if (Math.abs(currentMix.current - targetMix) > 0.001) {
        currentMix.current = THREE.MathUtils.lerp(currentMix.current, targetMix, speed);
    } else {
        currentMix.current = targetMix;
    }
    
    const t = currentMix.current;
    const time = state.clock.getElapsedTime();

    // Reusable vectors to reduce GC
    const vPos = new THREE.Vector3();
    const qScatter = new THREE.Quaternion();
    const qTree = new THREE.Quaternion();
    const qCurrent = new THREE.Quaternion();

    for (let i = 0; i < count; i++) {
      const p = particles[i];

      // 1. Position Interpolation
      // Add a spiral twist during transition
      const spiralFactor = Math.sin(t * Math.PI) * 2; 
      const x = THREE.MathUtils.lerp(p.scatterPosition.x, p.treePosition.x, t);
      const y = THREE.MathUtils.lerp(p.scatterPosition.y, p.treePosition.y, t);
      const z = THREE.MathUtils.lerp(p.scatterPosition.z, p.treePosition.z, t);

      // Apply swirl around Y axis during transition
      const angle = Math.atan2(z, x) + spiralFactor * (1 - p.treePosition.y/10); // More swirl at bottom
      const radius = Math.sqrt(x*x + z*z);
      
      vPos.set(
        Math.cos(angle) * radius, 
        y, 
        Math.sin(angle) * radius
      );

      dummy.position.copy(vPos);

      // 2. Rotation Interpolation
      // Scatter: Random rotation
      qScatter.setFromEuler(p.randomRot);
      
      // Tree: Pointing somewhat upwards and outwards
      dummy.lookAt(0, y + 2, 0); // Look at center axis slightly above
      qTree.copy(dummy.quaternion);
      
      qCurrent.slerpQuaternions(qScatter, qTree, t);
      dummy.quaternion.copy(qCurrent);

      // 3. Scale
      // Float effect on scale
      dummy.scale.set(0.05, 0.05, p.scale); 
      
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} receiveShadow>
      {/* A tetrahedral shape works well for stylized abstract needles/crystals */}
      <coneGeometry args={[1, 4, 4]} /> 
      <meshPhysicalMaterial 
        color="#046307" 
        emissive="#022b15"
        emissiveIntensity={0.2}
        roughness={0.2}
        metalness={0.6}
        clearcoat={1}
        clearcoatRoughness={0.1}
      />
    </instancedMesh>
  );
};

export default EmeraldNeedles;