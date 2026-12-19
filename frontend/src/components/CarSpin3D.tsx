'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCw, Eye } from 'lucide-react';

function SpinCarModel({ color = '#0284c7', isAutoSpin = true }: { color?: string; isAutoSpin?: boolean }) {
  const carRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (carRef.current && isAutoSpin) {
      carRef.current.rotation.y += delta * 0.4;
    }
  });

  return (
    <group ref={carRef} position={[0, -0.2, 0]} scale={1.2}>
      {/* Lower Body */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.5, 1.65]} />
        <meshStandardMaterial color={color} roughness={0.15} metalness={0.85} />
      </mesh>

      {/* Hood Slope */}
      <mesh position={[1.3, 0.35, 0]} rotation={[0, 0, -0.15]} castShadow>
        <boxGeometry args={[0.9, 0.4, 1.63]} />
        <meshStandardMaterial color={color} roughness={0.15} metalness={0.85} />
      </mesh>

      {/* Cabin Glass */}
      <mesh position={[-0.1, 0.88, 0]} castShadow>
        <boxGeometry args={[1.9, 0.55, 1.4]} />
        <meshPhysicalMaterial
          color="#090d16"
          roughness={0.05}
          metalness={0.1}
          transmission={0.65}
          thickness={0.6}
        />
      </mesh>

      {/* Roof */}
      <mesh position={[-0.1, 1.16, 0]}>
        <boxGeometry args={[1.75, 0.05, 1.35]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.6} />
      </mesh>

      {/* Headlights */}
      <mesh position={[1.71, 0.42, 0.54]}>
        <boxGeometry args={[0.06, 0.1, 0.35]} />
        <meshStandardMaterial color="#ffffff" emissive="#38bdf8" emissiveIntensity={3} />
      </mesh>
      <mesh position={[1.71, 0.42, -0.54]}>
        <boxGeometry args={[0.06, 0.1, 0.35]} />
        <meshStandardMaterial color="#ffffff" emissive="#38bdf8" emissiveIntensity={3} />
      </mesh>

      {/* Taillights */}
      <mesh position={[-1.71, 0.46, 0]}>
        <boxGeometry args={[0.05, 0.08, 1.48]} />
        <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={2.5} />
      </mesh>

      {/* Wheels */}
      {[
        [1.0, 0.26, 0.84],
        [1.0, 0.26, -0.84],
        [-1.0, 0.26, 0.84],
        [-1.0, 0.26, -0.84],
      ].map((pos, idx) => (
        <group key={idx} position={pos as [number, number, number]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.2, 20]} />
            <meshStandardMaterial color="#171717" roughness={0.8} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.21, 10]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function CarSpin3D({
  carName = 'Vehicle',
  color = '#0284c7',
}: {
  carName?: string;
  color?: string;
}) {
  const [autoSpin, setAutoSpin] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-80 bg-slate-100 rounded-2xl flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-sky-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="relative w-full h-80 sm:h-96 rounded-2xl bg-gradient-to-b from-slate-50 via-white to-slate-100 border border-slate-200 overflow-hidden shadow-inner">
      <Canvas camera={{ position: [3.8, 1.8, 3.4], fov: 40 }} className="cursor-grab active:cursor-grabbing">
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 8, 5]} intensity={1.8} />
        <directionalLight position={[-5, 3, -5]} intensity={0.9} color="#7dd3fc" />

        <SpinCarModel color={color} isAutoSpin={autoSpin} />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.1}
          onStart={() => setAutoSpin(false)}
        />

        <ContactShadows position={[0, -0.6, 0]} opacity={0.6} scale={6} blur={2.0} />
      </Canvas>

      {/* Controls Overlay */}
      <div className="absolute top-4 left-4 flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/80 backdrop-blur-md border border-slate-200 text-slate-700 shadow-sm">
          <Eye className="w-3.5 h-3.5 text-sky-500" />
          Interactive 360° Studio
        </span>
      </div>

      <div className="absolute bottom-4 right-4 flex items-center gap-2">
        <button
          onClick={() => setAutoSpin((prev) => !prev)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border shadow-sm transition-all ${
            autoSpin
              ? 'bg-sky-600 text-white border-sky-600'
              : 'bg-white/90 text-slate-700 border-slate-200 hover:bg-white'
          }`}
        >
          <RotateCw className={`w-3.5 h-3.5 ${autoSpin ? 'animate-spin-slow' : ''}`} />
          {autoSpin ? 'Auto-Spinning' : 'Resume Auto-Spin'}
        </button>
      </div>

      <div className="absolute bottom-4 left-4 text-xs text-slate-500 hidden sm:block">
        Click & drag to rotate view
      </div>
    </div>
  );
}
