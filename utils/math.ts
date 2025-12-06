import * as THREE from 'three';

// Generate a random point inside a sphere
export const getRandomSpherePoint = (radius: number): THREE.Vector3 => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  const sinPhi = Math.sin(phi);
  return new THREE.Vector3(
    r * sinPhi * Math.cos(theta),
    r * sinPhi * Math.sin(theta),
    r * Math.cos(phi)
  );
};

// Generate a point on a cone surface (Christmas Tree shape)
export const getConePoint = (height: number, baseRadius: number, yOffset: number = -2): THREE.Vector3 => {
  const y = Math.random() * height; // Height from base
  const percentHeight = y / height;
  
  // Radius decreases as we go up
  const currentRadius = baseRadius * (1 - percentHeight);
  
  // Add some randomness to the radius to give it volume, not just a hollow shell
  const r = currentRadius * Math.sqrt(Math.random()); 
  
  const angle = Math.random() * Math.PI * 2;
  
  const x = Math.cos(angle) * r;
  const z = Math.sin(angle) * r;
  
  return new THREE.Vector3(x, y + yOffset, z);
};

// Generate spiral points for a garland effect
export const getSpiralPoint = (height: number, baseRadius: number, index: number, total: number, turns: number, yOffset: number = -2): THREE.Vector3 => {
  const progress = index / total;
  const y = progress * height;
  const currentRadius = baseRadius * (1 - progress) + 0.2; // slight bulge
  const angle = progress * Math.PI * 2 * turns;
  
  const x = Math.cos(angle) * currentRadius;
  const z = Math.sin(angle) * currentRadius;
  
  return new THREE.Vector3(x, y + yOffset, z);
}
