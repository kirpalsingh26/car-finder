'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, ContactShadows, PresentationControls } from '@react-three/drei';
import * as THREE from 'three';

function ProceduralCarModel({ mouseX, mouseY }: { mouseX: number; mouseY: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const wheelsRef = useRef<THREE.Group[]>([]);

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Smoothly interpolate rotation based on mouse coordinates + continuous gentle rotation
      const targetRotationY = (mouseX * 0.45) - 0.35 + Math.sin(state.clock.elapsedTime * 0.4) * 0.15;
      const targetRotationX = (mouseY * 0.15) + 0.05;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotationY, delta * 2.5);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotationX, delta * 2.5);
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.2, 0]} scale={1.15}>
      {/* --- CAR CHASSIS / LOWER BODY --- */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 0.52, 1.7]} />
        <meshStandardMaterial
          color="#0284c7" // Vibrant metallic cyan/blue
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Front Bumper / Hood Slope */}
      <mesh position={[1.4, 0.38, 0]} rotation={[0, 0, -0.18]} castShadow>
        <boxGeometry args={[1.0, 0.4, 1.68]} />
        <meshStandardMaterial color="#0369a1" roughness={0.2} metalness={0.8} />
      </mesh>

      {/* --- CABIN & GREENHOUSE GLASS --- */}
      <mesh position={[-0.15, 0.92, 0]} castShadow>
        <boxGeometry args={[2.0, 0.58, 1.45]} />
        <meshPhysicalMaterial
          color="#0f172a"
          roughness={0.05}
          metalness={0.2}
          transmission={0.6}
          thickness={0.5}
        />
      </mesh>

      {/* Roof Panel */}
      <mesh position={[-0.15, 1.22, 0]} castShadow>
        <boxGeometry args={[1.85, 0.06, 1.4]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.7} />
      </mesh>

      {/* --- FRONT GRILLE & AERODYNAMICS --- */}
      <mesh position={[1.82, 0.35, 0]}>
        <boxGeometry args={[0.08, 0.32, 1.3]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} metalness={0.5} />
      </mesh>

      {/* Headlights (Glowing LED DRLs) */}
      <mesh position={[1.81, 0.46, 0.58]}>
        <boxGeometry args={[0.08, 0.12, 0.38]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={2.5} toneMapped={false} />
      </mesh>
      <mesh position={[1.81, 0.46, -0.58]}>
        <boxGeometry args={[0.08, 0.12, 0.38]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={2.5} toneMapped={false} />
      </mesh>

      {/* Taillights (Red LED Lightbar) */}
      <mesh position={[-1.81, 0.52, 0]}>
        <boxGeometry args={[0.06, 0.1, 1.55]} />
        <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={2.0} toneMapped={false} />
      </mesh>

      {/* Side Mirrors */}
      <mesh position={[0.7, 0.78, 0.86]}>
        <boxGeometry args={[0.22, 0.12, 0.2]} />
        <meshStandardMaterial color="#0369a1" roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh position={[0.7, 0.78, -0.86]}>
        <boxGeometry args={[0.22, 0.12, 0.2]} />
        <meshStandardMaterial color="#0369a1" roughness={0.3} metalness={0.7} />
      </mesh>

      {/* --- WHEELS (4 Wheels with Sport Rims) --- */}
      {[
        { pos: [1.1, 0.28, 0.88] },
        { pos: [1.1, 0.28, -0.88] },
        { pos: [-1.1, 0.28, 0.88] },
        { pos: [-1.1, 0.28, -0.88] },
      ].map((wheel, i) => (
        <group key={i} position={wheel.pos as [number, number, number]}>
          {/* Tire */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.34, 0.34, 0.22, 24]} />
            <meshStandardMaterial color="#1c1917" roughness={0.9} />
          </mesh>
          {/* Alloy Rim */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.23, 12]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function Hero3DCar() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-sky-50 to-slate-50 rounded-3xl">
        <div className="w-12 h-12 rounded-full border-4 border-sky-400 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full h-[380px] sm:h-[460px] lg:h-[500px] relative">
      <Canvas
        camera={{ position: [4.2, 2.0, 3.8], fov: 42 }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[6, 8, 5]} intensity={1.8} castShadow />
        <directionalLight position={[-6, 4, -4]} intensity={0.8} color="#38bdf8" />
        <pointLight position={[0, -1, 0]} intensity={0.5} color="#0d9488" />

        <PresentationControls
          global
          snap
          speed={1.5}
          rotation={[0, 0.3, 0]}
          polar={[-Math.PI / 6, Math.PI / 6]}
          azimuth={[-Math.PI / 3, Math.PI / 3]}
        >
          <Float speed={1.8} rotationIntensity={0.2} floatIntensity={0.3}>
            <ProceduralCarModel mouseX={mousePos.x} mouseY={mousePos.y} />
          </Float>
        </PresentationControls>

        <ContactShadows
          position={[0, -0.65, 0]}
          opacity={0.65}
          scale={7}
          blur={2.0}
          far={4}
        />
      </Canvas>

      {/* Floating 3D Interaction Badge */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full glass-card text-xs font-medium text-slate-600 pointer-events-none flex items-center gap-1.5 shadow-sm">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>Drag or hover to rotate in 3D</span>
      </div>
    </div>
  );
}
