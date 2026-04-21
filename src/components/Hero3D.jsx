import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Float } from '@react-three/drei';

const ResumeCard = ({ position, rotation, delay }) => {
  const groupRef = useRef();
  
  useFrame((state) => {
    const t = state.clock.getElapsedTime() + delay;
    groupRef.current.position.y = position[1] + Math.sin(t * 1.5) * 0.2;
    groupRef.current.rotation.x = rotation[0] + Math.sin(t * 0.5) * 0.05;
    groupRef.current.rotation.y = rotation[1] + Math.cos(t * 0.3) * 0.05;
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      {/* Paper Base */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2, 2.8, 0.05]} />
        <meshStandardMaterial color="#1f2937" roughness={0.2} metalness={0.1} />
      </mesh>
      {/* Header Accent */}
      <mesh position={[0, 0.9, 0.04]} castShadow>
         <boxGeometry args={[1.4, 0.2, 0.02]} />
         <meshStandardMaterial color="#4f46e5" emissive="#4f46e5" emissiveIntensity={0.5} />
      </mesh>
      {/* Content lines */}
      <mesh position={[0, 0.4, 0.04]}>
         <boxGeometry args={[1.4, 0.06, 0.02]} />
         <meshStandardMaterial color="#6b7280" />
      </mesh>
      <mesh position={[-0.2, 0.2, 0.04]}>
         <boxGeometry args={[1.0, 0.06, 0.02]} />
         <meshStandardMaterial color="#6b7280" />
      </mesh>
      <mesh position={[0, -0.1, 0.04]}>
         <boxGeometry args={[1.4, 0.06, 0.02]} />
         <meshStandardMaterial color="#6b7280" />
      </mesh>
      <mesh position={[-0.3, -0.3, 0.04]}>
         <boxGeometry args={[0.8, 0.06, 0.02]} />
         <meshStandardMaterial color="#6b7280" />
      </mesh>
      {/* Footer Accent */}
      <mesh position={[0, -0.8, 0.04]}>
         <boxGeometry args={[1.4, 0.15, 0.02]} />
         <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.2} />
      </mesh>
    </group>
  );
};

const FloatingResumes = () => {
  return (
    <group position={[3, 0, 0]}>
      {/* Left card */}
      <ResumeCard position={[-2.5, 0.5, -2]} rotation={[0, 0.5, -0.1]} delay={0} />
      {/* Center card - Main */}
      <ResumeCard position={[0, 0, 0]} rotation={[0, -0.2, 0.05]} delay={1.5} />
      {/* Right card */}
      <ResumeCard position={[2.5, -0.5, -3]} rotation={[0, -0.6, -0.2]} delay={3} />
    </group>
  );
};

const Hero3D = () => {
  return (
    <div className="hero-canvas-container">
      <Canvas camera={{ position: [0, 0, 8], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} />
        <pointLight position={[-10, -10, -5]} intensity={0.5} color="#10b981" />
        <spotLight position={[0, 10, 0]} angle={0.3} penumbra={1} intensity={2} color="#4f46e5" />
        
        <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
        
        <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
           <FloatingResumes />
        </Float>
        
        <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2 + 0.2} minPolarAngle={Math.PI / 2 - 0.2} />
      </Canvas>
    </div>
  );
};

export default Hero3D;

