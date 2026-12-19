"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, Sparkles } from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import type * as THREE from "three";

function StadiumCore({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.28;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.4) * 0.14;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.42;
      ring1Ref.current.rotation.x = Math.PI / 2.6 + Math.sin(state.clock.elapsedTime * 0.6) * 0.12;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.34;
    }
    if (wireRef.current) {
      wireRef.current.rotation.y -= delta * 0.15;
    }
  });

  const content = (
    <group ref={groupRef}>
      {/* Deep navy faceted football core */}
      <mesh castShadow>
        <icosahedronGeometry args={[1.38, 1]} />
        <meshStandardMaterial
          color="#0a1f5c"
          metalness={0.78}
          roughness={0.22}
          emissive="#1e4fd8"
          emissiveIntensity={0.28}
        />
      </mesh>

      {/* Gold tactical seam wireframe shell */}
      <mesh ref={wireRef} scale={1.06}>
        <icosahedronGeometry args={[1.38, 1]} />
        <meshStandardMaterial
          color="#f5a623"
          emissive="#f5a623"
          emissiveIntensity={0.45}
          wireframe
        />
      </mesh>

      {/* Inner stadium floodlight core */}
      <mesh scale={0.76}>
        <dodecahedronGeometry args={[1.2, 0]} />
        <meshStandardMaterial
          color="#4d7fff"
          emissive="#1e4fd8"
          emissiveIntensity={0.85}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Orbiting Championship Gold Halo */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 2.6, 0.3, 0]}>
        <torusGeometry args={[2.12, 0.035, 16, 100]} />
        <meshStandardMaterial
          color="#ffc94d"
          emissive="#f5a623"
          emissiveIntensity={0.9}
          metalness={0.85}
          roughness={0.18}
        />
      </mesh>

      {/* Secondary Royal Blue Stadium Ring */}
      <mesh ref={ring2Ref} rotation={[Math.PI / 1.75, -0.5, 0.4]}>
        <torusGeometry args={[2.42, 0.02, 16, 100]} />
        <meshStandardMaterial
          color="#4d7fff"
          emissive="#1e4fd8"
          emissiveIntensity={0.75}
          metalness={0.7}
          roughness={0.25}
        />
      </mesh>
    </group>
  );

  if (reducedMotion) {
    return content;
  }

  return (
    <Float speed={1.8} rotationIntensity={0.25} floatIntensity={0.45}>
      {content}
    </Float>
  );
}

export default function HeroScene() {
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <div
      className="relative h-[340px] w-full cursor-grab active:cursor-grabbing sm:h-[420px] lg:h-[480px]"
      aria-label="Interactive 3D 11 Brothers FC tactical sphere — drag to rotate"
    >
      {/* Ambient stadium glow behind canvas */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-10 rounded-full bg-brand-blue/25 blur-[90px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-16 rounded-full bg-brand-gold/15 blur-[70px]"
      />

      <Canvas
        camera={{ position: [0, 0, 6.2], fov: 44 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.7} color="#cfe0ff" />
        <directionalLight position={[5, 6, 5]} intensity={2.2} color="#ffc94d" />
        <directionalLight position={[-6, -4, -3]} intensity={1.6} color="#4d7fff" />
        <pointLight position={[0, 3, 3]} intensity={1.8} color="#f5a623" />

        <StadiumCore reducedMotion={reducedMotion} />

        {!reducedMotion && (
          <Sparkles
            count={46}
            scale={6.2}
            size={2.2}
            speed={0.35}
            color="#ffc94d"
            opacity={0.75}
          />
        )}

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={!reducedMotion}
          autoRotateSpeed={0.9}
          rotateSpeed={0.75}
        />
      </Canvas>

      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-brand-navy-dark/75 px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-white/55 backdrop-blur-md">
        Drag to orbit 3D crest
      </div>
    </div>
  );
}
