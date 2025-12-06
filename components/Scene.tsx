import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, OrbitControls, Sparkles, Float, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import { TreeState } from '../types';
import GoldOrnaments from './GoldOrnaments';
import EmeraldNeedles from './EmeraldNeedles';
import RedGifts from './RedGifts';

interface SceneProps {
  treeState: TreeState;
}

const MovingCamera = ({ treeState }: { treeState: TreeState }) => {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null!);
  
  useFrame((state) => {
    if (!cameraRef.current) return;
    const t = state.clock.getElapsedTime();
    
    // Subtle camera movement
    const baseZ = treeState === TreeState.TREE_SHAPE ? 14 : 18;
    
    // Smooth damp camera position
    const targetZ = baseZ + Math.sin(t * 0.2) * 2;
    
    cameraRef.current.position.z = THREE.MathUtils.lerp(cameraRef.current.position.z, targetZ, 0.02);
    cameraRef.current.position.x = Math.sin(t * 0.1) * 4;
    cameraRef.current.lookAt(0, -1, 0);
  });

  return <PerspectiveCamera ref={cameraRef} makeDefault position={[0, 0, 16]} fov={45} />;
};

const Lights = () => (
  <>
    <ambientLight intensity={0.2} color="#041f0f" />
    <spotLight 
        position={[10, 20, 10]} 
        angle={0.5} 
        penumbra={1} 
        intensity={200} 
        color="#fff5b6" 
        castShadow 
        shadow-bias={-0.0001}
    />
    <pointLight position={[-10, -5, -10]} intensity={50} color="#046307" />
    <pointLight position={[5, 5, 5]} intensity={50} color="#D4AF37" />
  </>
);

const Scene: React.FC<SceneProps> = ({ treeState }) => {
  return (
    <div className="w-full h-full relative bg-black">
      <Canvas shadows dpr={[1, 2]} gl={{ antialias: false, toneMapping: THREE.ReinhardToneMapping, toneMappingExposure: 1.5 }}>
        <MovingCamera treeState={treeState} />
        
        <Lights />
        
        {/* Environment Reflection */}
        <Environment preset="city" />

        <group position={[0, -2, 0]}>
            {/* The Tree Components */}
            <EmeraldNeedles count={1500} treeState={treeState} />
            <GoldOrnaments count={250} treeState={treeState} />
            <RedGifts count={60} treeState={treeState} />
            
            {/* Ambient Sparkles */}
            <Float speed={1} rotationIntensity={0.5} floatIntensity={0.5}>
                <Sparkles 
                    count={200} 
                    scale={15} 
                    size={4} 
                    speed={0.4} 
                    opacity={0.5} 
                    color="#FEDC56" 
                />
            </Float>
        </group>

        {/* Post Processing for Cinematic Feel */}
        <EffectComposer disableNormalPass>
          <Bloom 
            luminanceThreshold={0.8} 
            mipmapBlur 
            intensity={1.5} 
            radius={0.6} 
          />
          <Noise opacity={0.05} />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>

        {/* User Controls */}
        <OrbitControls 
            enablePan={false} 
            minPolarAngle={Math.PI / 4} 
            maxPolarAngle={Math.PI / 1.5}
            minDistance={8}
            maxDistance={25}
        />
      </Canvas>
    </div>
  );
};

export default Scene;