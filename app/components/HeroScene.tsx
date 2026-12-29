"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  OrbitControls,
  Sparkles,
  useGLTF,
} from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import * as THREE from "three";

const MODEL_PATH = "/models/Tackle-compressed.glb";
const YELLOW_JERSEY_SRC = "/jersey/mohammadpur/yellojersey.png";

/**
 * Generates clean planar/cylindrical UVs for meshes that had UVs stripped during
 * GLB quantization, using each mesh's bounding box in local coordinates.
 */
function applyPlanarUVs(
  geometry: THREE.BufferGeometry,
  axis: "xy" | "xz" | "zy" = "xy"
) {
  const pos = geometry.attributes.position;
  if (!pos) return;

  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  if (!box) return;

  const size = new THREE.Vector3();
  box.getSize(size);
  const dx = size.x || 1;
  const dy = size.y || 1;
  const dz = size.z || 1;

  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = (pos.getX(i) - box.min.x) / dx;
    const y = (pos.getY(i) - box.min.y) / dy;
    const z = (pos.getZ(i) - box.min.z) / dz;

    if (axis === "xz") {
      uvs[i * 2] = x;
      uvs[i * 2 + 1] = 1 - z;
    } else if (axis === "zy") {
      uvs[i * 2] = z;
      uvs[i * 2 + 1] = y;
    } else {
      uvs[i * 2] = x;
      uvs[i * 2 + 1] = y;
    }
  }

  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
}

/**
 * Crops the yellow jersey torso fabric and black-and-gold shorts fabric from
 * /jersey/mohammadpur/yellojersey.png onto clean offscreen canvases (excluding
 * the surrounding white background) so the 3D kit wears the authentic club print.
 */
function useYellowKitTextures() {
  const [textures, setTextures] = useState<{
    jersey: THREE.CanvasTexture | null;
    shorts: THREE.CanvasTexture | null;
  }>({ jersey: null, shorts: null });

  useEffect(() => {
    let cancelled = false;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = YELLOW_JERSEY_SRC;

    img.onload = () => {
      if (cancelled) return;
      const w = img.naturalWidth;
      const h = img.naturalHeight;

      // 1. Yellow Jersey torso crop (front chest area with camo + 11 Brothers FC print)
      const jerseyCanvas = document.createElement("canvas");
      jerseyCanvas.width = 1024;
      jerseyCanvas.height = 1024;
      const jCtx = jerseyCanvas.getContext("2d");
      if (jCtx) {
        jCtx.fillStyle = "#F5B82E";
        jCtx.fillRect(0, 0, 1024, 1024);
        // Crop inner front jersey rectangle (x: 11%..38%, y: 27%..55% of sheet)
        jCtx.drawImage(
          img,
          w * 0.11,
          h * 0.27,
          w * 0.27,
          h * 0.28,
          0,
          0,
          1024,
          1024
        );
      }
      const jerseyTex = new THREE.CanvasTexture(jerseyCanvas);
      jerseyTex.colorSpace = THREE.SRGBColorSpace;
      jerseyTex.wrapS = THREE.MirroredRepeatWrapping;
      jerseyTex.wrapT = THREE.MirroredRepeatWrapping;
      jerseyTex.needsUpdate = true;

      // 2. Black & Yellow camo shorts crop (bottom-left shorts fabric)
      const shortsCanvas = document.createElement("canvas");
      shortsCanvas.width = 512;
      shortsCanvas.height = 512;
      const sCtx = shortsCanvas.getContext("2d");
      if (sCtx) {
        sCtx.fillStyle = "#181B22";
        sCtx.fillRect(0, 0, 512, 512);
        // Crop shorts camo fabric (x: 10%..44%, y: 66%..91% of sheet)
        sCtx.drawImage(
          img,
          w * 0.1,
          h * 0.66,
          w * 0.34,
          h * 0.25,
          0,
          0,
          512,
          512
        );
      }
      const shortsTex = new THREE.CanvasTexture(shortsCanvas);
      shortsTex.colorSpace = THREE.SRGBColorSpace;
      shortsTex.wrapS = THREE.MirroredRepeatWrapping;
      shortsTex.wrapT = THREE.MirroredRepeatWrapping;
      shortsTex.needsUpdate = true;

      setTextures({ jersey: jerseyTex, shorts: shortsTex });
    };

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      textures.jersey?.dispose();
      textures.shorts?.dispose();
    };
  }, [textures]);

  return textures;
}

function TacklePlayerModel({ reducedMotion }: { reducedMotion: boolean }) {
  const { scene } = useGLTF(MODEL_PATH, false, true);
  const { jersey, shorts } = useYellowKitTextures();
  const groupRef = useRef<THREE.Group>(null);

  const { clonedScene, scale, offset } = useMemo(() => {
    const clone = scene.clone(true);

    // Materials tailored to yellojersey.png + Cobalt/Snow/Acid-Lime palette
    const jerseyMat = new THREE.MeshStandardMaterial({
      color: jersey ? "#ffffff" : "#F6BE32",
      map: jersey ?? null,
      roughness: 0.6,
      metalness: 0.05,
      emissive: new THREE.Color("#C98A08"),
      emissiveIntensity: 0.08,
    });

    const collarMat = new THREE.MeshStandardMaterial({
      color: "#15181F",
      roughness: 0.68,
      metalness: 0.08,
    });

    const shortsMat = new THREE.MeshStandardMaterial({
      color: shorts ? "#ffffff" : "#1B1F27",
      map: shorts ?? null,
      roughness: 0.66,
      metalness: 0.08,
    });

    const sockMat = new THREE.MeshStandardMaterial({
      color: "#161A22",
      roughness: 0.65,
      metalness: 0.1,
    });

    const bootAccentMat = new THREE.MeshStandardMaterial({
      color: "#1C212B",
      roughness: 0.45,
      metalness: 0.2,
      emissive: new THREE.Color("#CCFF00"),
      emissiveIntensity: 0.08,
    });

    const bodyMat = new THREE.MeshStandardMaterial({
      color: "#F0F4FF",
      roughness: 0.42,
      metalness: 0.06,
    });

    clone.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const name = child.name || "";

      // Clone geometry so UV generation never mutates cached GLTF buffers
      child.geometry = child.geometry.clone();
      child.castShadow = true;
      child.receiveShadow = true;

      if (name === "mesh_0_5" || name === "mesh_0_4") {
        // Jersey torso & sleeves -> Yellow Jersey (yellojersey.png)
        applyPlanarUVs(child.geometry, "xy");
        child.material = jerseyMat;
      } else if (name === "mesh_0_3") {
        // V-neck collar -> Black trim
        child.material = collarMat;
      } else if (name === "mesh_0" || name === "mesh_0_1" || name === "mesh_0_6") {
        // Waistband & shorts -> Black & Yellow camo shorts
        applyPlanarUVs(child.geometry, "xz");
        child.material = shortsMat;
      } else if (name === "mesh_0_8") {
        // Knee / shin / boot accent
        child.material = bootAccentMat;
      } else if (name === "mesh_0_2" || name === "mesh_0_7") {
        // Socks & cleats
        child.material = sockMat;
      } else {
        // mesh_0_9: Full athletic figure -> Crisp Snow White sculpture
        child.material = bodyMat;
      }
    });

    // Compute exact bounding box to center and scale cleanly into hero viewport
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetSize = 4.6;
    const s = targetSize / maxDim;

    return {
      clonedScene: clone,
      scale: s,
      offset: new THREE.Vector3(
        -center.x * s,
        -center.y * s + 0.12,
        -center.z * s
      ),
    };
  }, [scene, jersey, shorts]);

  useFrame((state) => {
    if (reducedMotion || !groupRef.current) return;
    // Gentle stadium hover breathing motion
    groupRef.current.position.y =
      Math.sin(state.clock.elapsedTime * 1.15) * 0.06;
  });

  return (
    <group ref={groupRef} rotation={[0.08, -0.82, 0]}>
      <primitive
        object={clonedScene}
        scale={scale}
        position={[offset.x, offset.y, offset.z]}
      />
    </group>
  );
}

useGLTF.preload(MODEL_PATH, false, true);

export default function HeroScene({
  winPct,
  playerCount,
}: {
  winPct?: number;
  playerCount?: number;
}) {
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <div
      className="relative h-[400px] w-full min-w-0 cursor-grab active:cursor-grabbing sm:h-[460px] lg:h-[520px]"
      aria-label="Interactive 3D sliding tackle player wearing the 11 Brothers FC Yellow Away Jersey — drag to rotate"
    >
      {/* Ambient Cobalt + Acid Lime stadium glow behind 3D model */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-8 rounded-full bg-brand-cobalt-bright/35 blur-[90px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-16 rounded-full bg-brand-lime/15 blur-[70px]"
      />

      {/* Subtle SVG tactical pitch ring behind canvas */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 420"
        className="pointer-events-none absolute inset-0 mx-auto h-full w-full max-w-[440px] opacity-35"
        fill="none"
      >
        <circle
          cx="210"
          cy="210"
          r="192"
          stroke="#F8FAFF"
          strokeOpacity="0.45"
          strokeWidth="1"
          strokeDasharray="6 8"
        />
        <circle
          cx="210"
          cy="210"
          r="152"
          stroke="#CCFF00"
          strokeOpacity="0.65"
          strokeWidth="1.25"
        />
      </svg>

      <Canvas
        shadows
        className="h-full w-full"
        camera={{ position: [0.4, 1.35, 5.6], fov: 40 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        {/* Crisp stadium 3-point lighting that keeps the Yellow Jersey vibrant */}
        <ambientLight intensity={1.05} color="#f8faff" />
        <hemisphereLight args={["#ffffff", "#002366", 0.9]} />
        <directionalLight
          position={[5, 8, 6]}
          intensity={2.2}
          color="#fff8e7"
          castShadow
        />
        <directionalLight
          position={[-6, 4, -4]}
          intensity={1.3}
          color="#4d8dff"
        />
        <pointLight position={[0, 3.5, -3.5]} intensity={1.6} color="#ccff00" />

        <Suspense fallback={null}>
          <TacklePlayerModel reducedMotion={reducedMotion} />
        </Suspense>

        <ContactShadows
          position={[0, -1.22, 0]}
          opacity={0.55}
          scale={7}
          blur={2.4}
          far={4}
          color="#00123d"
        />

        {!reducedMotion && (
          <Sparkles
            count={32}
            scale={5.5}
            size={2}
            speed={0.3}
            color="#ccff00"
            opacity={0.7}
          />
        )}

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={!reducedMotion}
          autoRotateSpeed={0.85}
          rotateSpeed={0.75}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 1.85}
        />
      </Canvas>

      {/* Floating Club Telemetry Pills */}
      {winPct !== undefined && (
        <div className="pointer-events-none absolute bottom-14 left-3 rounded-xl border border-brand-snow-border bg-brand-snow px-3.5 py-2 text-brand-ink shadow-xl">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-brand-ink-muted">
            Win Rate
          </p>
          <p className="font-heading text-xl font-bold text-brand-cobalt">
            {winPct}%
          </p>
        </div>
      )}

      {playerCount !== undefined && (
        <div className="pointer-events-none absolute right-3 top-3 rounded-xl border border-brand-lime/70 bg-brand-cobalt-deep/95 px-3.5 py-2 text-brand-snow shadow-xl">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-brand-snow/65">
            Active Squad
          </p>
          <p className="font-heading text-xl font-bold text-brand-lime">
            {playerCount} Players
          </p>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-brand-snow/20 bg-brand-cobalt-deep/85 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-brand-snow/85 backdrop-blur-md">
        Drag to rotate 3D kit &middot;{" "}
        <span className="text-brand-lime">Away Yellow</span>
      </div>
    </div>
  );
}
