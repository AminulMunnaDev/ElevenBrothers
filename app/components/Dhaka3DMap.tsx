"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Compass,
  MapPin,
  RotateCcw,
  Shield,
  UserPlus,
  Users,
} from "lucide-react";
import * as THREE from "three";

export type DhakaZoneId = "mohammadpur" | "uttara" | "mirpur" | "demra";

type ZoneDef = {
  id: DhakaZoneId;
  name: string;
  colorsLabel: string;
  primary: string;
  secondary: string;
  pos: [number, number]; // [x, z] on the 3D Dhaka landmass
  radius: number;
  active: boolean;
  href?: string;
  tagline: string;
  schedule: string;
};

const ZONES: ZoneDef[] = [
  {
    id: "mohammadpur",
    name: "Mohammadpur",
    colorsLabel: "Snow White & Yellow",
    primary: "#F5B82E",
    secondary: "#F8FAFF",
    pos: [-2.15, 1.05],
    radius: 1.25,
    active: true,
    href: "/mohammadpur",
    tagline: "Founding Zone · Go 7 Turf · Weekly 8v8 & Tournaments",
    schedule: "Every Thursday · 9:00 PM – 10:30 PM",
  },
  {
    id: "uttara",
    name: "Uttara",
    colorsLabel: "Purple & Black",
    primary: "#8B5CF6",
    secondary: "#14141F",
    pos: [-0.35, -3.75],
    radius: 1.15,
    active: false,
    tagline: "North Dhaka Zone · Sector 7 & 11 Turfs",
    schedule: "Launching Soon",
  },
  {
    id: "mirpur",
    name: "Mirpur",
    colorsLabel: "Red & Black",
    primary: "#EF4444",
    secondary: "#181214",
    pos: [-2.75, -1.45],
    radius: 1.15,
    active: false,
    tagline: "West Dhaka Zone · Mirpur 10 & 12 Grounds",
    schedule: "Launching Soon",
  },
  {
    id: "demra",
    name: "Demra",
    colorsLabel: "Orange & White",
    primary: "#F97316",
    secondary: "#FFFFFF",
    pos: [3.15, 2.15],
    radius: 1.15,
    active: false,
    tagline: "East Dhaka Zone · Demra & Staff Quarter Grounds",
    schedule: "Launching Soon",
  },
];

const BALL_RADIUS = 0.36;
const MAP_LIMIT_X = 4.9;
const MAP_LIMIT_Z = 4.6;

type KickTarget = {
  from: THREE.Vector3;
  to: THREE.Vector3;
  progress: number;
  zoneId: DhakaZoneId;
};

/**
 * Recognizable sculpted silhouette of Dhaka Metropolitan Area (Uttara in the north,
 * Turag/Buriganga curve along Mirpur & Mohammadpur on the west, Old Dhaka south,
 * Balu river & Demra on the east).
 */
function createDhakaLandmassGeometry(): THREE.ExtrudeGeometry {
  // Shape coordinates (x = East/West, y = -z so after rotateX(-PI/2) +y maps to -z North)
  const pts: Array<[number, number]> = [
    [-1.6, 4.9],  // North-West Uttara
    [0.9, 5.0],   // North-East Uttara
    [2.1, 3.6],   // Kuril / Bashundhara
    [2.7, 1.8],   // Badda / Hatirjheel east
    [4.4, 0.2],   // Demra North
    [4.9, -2.5],  // Demra South-East
    [3.1, -3.6],  // Jatrabari / Shonir Akhra
    [0.8, -4.1],  // Old Dhaka / Sadarghat
    [-1.4, -3.5], // Lalbagh / Kamrangirchar
    [-3.1, -2.0], // Mohammadpur Beribadh
    [-3.7, -0.2], // Gabtoli / Mirpur West
    [-4.1, 2.1],  // Mirpur 12 / Pallabi
    [-2.9, 3.9],  // Diabari / Turag
  ];

  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const midX = (prev[0] + curr[0]) / 2;
    const midY = (prev[1] + curr[1]) / 2;
    shape.quadraticCurveTo(prev[0], prev[1], midX, midY);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.1,
    bevelSegments: 3,
    curveSegments: 16,
  });

  // Lay flat on XZ plane with top surface at y = 0
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -0.5, 0);
  return geo;
}

/**
 * Deterministic low-poly Dhaka architectural city skyline clustered cleanly inside
 * the landmass while leaving open stadium arenas around the 4 zones & center crest.
 */
function buildDhakaSkyline() {
  const items: Array<{
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    color: THREE.Color;
  }> = [];

  let seed = 112026;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const palette = [
    new THREE.Color("#1E2638"),
    new THREE.Color("#253046"),
    new THREE.Color("#182030"),
    new THREE.Color("#2E3A54"),
  ];

  for (let i = 0; i < 160; i++) {
    const x = (rand() - 0.5) * 7.2;
    const z = (rand() - 0.5) * 7.8;

    // Keep roughly inside Dhaka polygon bounds
    if (x > 2.2 && z < -0.5) continue;
    if (x < -3.3 && z > 1.8) continue;
    if (Math.hypot(x * 0.85, z * 0.82) > 3.7) continue;

    // Keep clear of center crest & 4 zone arenas
    if (Math.hypot(x, z) < 1.35) continue;
    let blocked = false;
    for (const zDef of ZONES) {
      if (Math.hypot(x - zDef.pos[0], z - zDef.pos[1]) < zDef.radius + 0.35) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    const distCenter = Math.hypot(x - 0.3, z);
    const heightScale = Math.max(0.28, 1.25 - distCenter * 0.22);
    const h = (0.12 + rand() * 0.42) * heightScale;
    const w = 0.18 + rand() * 0.24;
    const d = 0.18 + rand() * 0.24;

    items.push({
      x,
      z,
      w,
      d,
      h,
      color: palette[Math.floor(rand() * palette.length)],
    });
  }

  return items;
}

const DHAKA_SKYLINE = buildDhakaSkyline();

/**
 * Glowing 3D Dhaka Highway Curves connecting the 4 Zones & Central Hub
 */
function buildDhakaRoads(): THREE.TubeGeometry[] {
  const routes: Array<Array<[number, number]>> = [
    // Uttara -> Central -> Demra
    [
      [-0.35, -3.75],
      [0.3, -1.6],
      [0.7, 0.2],
      [1.9, 1.4],
      [3.15, 2.15],
    ],
    // Uttara -> Mirpur -> Mohammadpur
    [
      [-0.35, -3.75],
      [-1.7, -2.7],
      [-2.75, -1.45],
      [-2.5, -0.1],
      [-2.15, 1.05],
    ],
    // Mohammadpur -> Central -> Demra
    [
      [-2.15, 1.05],
      [-0.6, 0.7],
      [1.1, 1.15],
      [3.15, 2.15],
    ],
  ];

  return routes.map((pts) => {
    const curve = new THREE.CatmullRomCurve3(
      pts.map(([x, z]) => new THREE.Vector3(x, 0.025, z))
    );
    return new THREE.TubeGeometry(curve, 32, 0.035, 6, false);
  });
}

/**
 * Procedural match-ball texture (Snow White leather, dark pentagon panels,
 * Solar Gold tactical seams).
 */
function useFootballTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      ctx.fillStyle = "#F8FAFF";
      ctx.fillRect(0, 0, 512, 256);

      const stepX = 64;
      const stepY = 52;
      for (let row = -1; row <= 6; row++) {
        for (let col = -1; col <= 9; col++) {
          const cx = col * stepX + (row % 2 === 0 ? 0 : stepX / 2);
          const cy = row * stepY;

          ctx.beginPath();
          const r = 17;
          for (let i = 0; i < 5; i++) {
            const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
            const px = cx + Math.cos(angle) * r;
            const py = cy + Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();

          if ((row + col) % 2 === 0) {
            ctx.fillStyle = "#101622";
            ctx.fill();
            ctx.strokeStyle = "#F5B82E";
            ctx.lineWidth = 2;
            ctx.stroke();
          } else {
            ctx.strokeStyle = "rgba(15, 23, 42, 0.25)";
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

/**
 * Loads /logo.png safely onto a Three.js Texture for the center pitch crest
 */
function useClubCrestTexture() {
  const [tex, setTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      "/logo.png",
      (loaded) => {
        if (!active) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.needsUpdate = true;
        setTex(loaded);
      },
      undefined,
      () => {
        // Fallback silently if texture unavailable
      }
    );
    return () => {
      active = false;
    };
  }, []);

  return tex;
}

/**
 * Soft radial shadow disc texture (zero-cost replacement for expensive ContactShadows)
 */
function useSoftShadowTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
      grad.addColorStop(0, "rgba(0, 0, 0, 0.72)");
      grad.addColorStop(0.55, "rgba(0, 0, 0, 0.32)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);
}

function DhakaSkylineInstanced() {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    DHAKA_SKYLINE.forEach((b, i) => {
      dummy.position.set(b.x, b.h / 2, b.z);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, b.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, DHAKA_SKYLINE.length]}
      receiveShadow
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.6} metalness={0.35} />
    </instancedMesh>
  );
}

/**
 * Broadcast-grade 3D Zone Stadium Pad with mini 3D Goalpost Arch & crisp retina HTML pill
 */
function ZoneArenaPad({
  zone,
  isHovered,
  isCaptured,
  onKickHere,
}: {
  zone: ZoneDef;
  isHovered: boolean;
  isCaptured: boolean;
  onKickHere: (zone: ZoneDef) => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const lit = isHovered || isCaptured;

  useFrame((state, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * (lit ? 1.5 : 0.45);
    }
    if (pulseRef.current) {
      const t = (state.clock.elapsedTime * 0.85) % 1;
      const scale = 1 + t * 0.45;
      pulseRef.current.scale.set(scale, scale, 1);
      const mat = pulseRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - t) * (zone.active ? 0.5 : 0.22);
    }
  });

  return (
    <group
      position={[zone.pos[0], 0.01, zone.pos[1]]}
      onClick={(e) => {
        e.stopPropagation();
        onKickHere(zone);
      }}
    >
      {/* Raised circular stadium rim in zone's secondary color */}
      <mesh receiveShadow position={[0, 0.035, 0]}>
        <cylinderGeometry args={[zone.radius, zone.radius + 0.12, 0.07, 40]} />
        <meshStandardMaterial
          color={zone.secondary}
          roughness={0.42}
          metalness={0.22}
        />
      </mesh>

      {/* Inner illuminated turf disc in zone's primary color */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.075, 0]}>
        <circleGeometry args={[zone.radius * 0.8, 36]} />
        <meshStandardMaterial
          color={zone.primary}
          emissive={zone.primary}
          emissiveIntensity={lit ? 0.55 : 0.18}
          roughness={0.5}
          metalness={0.18}
        />
      </mesh>

      {/* Rotating illuminated energy ring */}
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.095, 0]}
      >
        <ringGeometry args={[zone.radius * 0.86, zone.radius * 0.97, 40]} />
        <meshStandardMaterial
          color={zone.primary}
          emissive={zone.primary}
          emissiveIntensity={lit ? 1.6 : 0.8}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Expanding pulse beacon */}
      <mesh
        ref={pulseRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.1, 0]}
      >
        <ringGeometry args={[zone.radius * 0.95, zone.radius * 1.02, 40]} />
        <meshBasicMaterial
          color={zone.primary}
          transparent
          opacity={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Mini 3D Goalpost Arch at the back of the arena pad */}
      <group position={[0, 0.07, -zone.radius * 0.52]}>
        {/* Left & Right posts */}
        <mesh position={[-0.44, 0.24, 0]}>
          <cylinderGeometry args={[0.028, 0.028, 0.48, 10]} />
          <meshStandardMaterial
            color="#F8FAFF"
            emissive={zone.primary}
            emissiveIntensity={lit ? 0.7 : 0.2}
            metalness={0.6}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0.44, 0.24, 0]}>
          <cylinderGeometry args={[0.028, 0.028, 0.48, 10]} />
          <meshStandardMaterial
            color="#F8FAFF"
            emissive={zone.primary}
            emissiveIntensity={lit ? 0.7 : 0.2}
            metalness={0.6}
            roughness={0.25}
          />
        </mesh>
        {/* Crossbar */}
        <mesh position={[0, 0.48, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, 0.92, 10]} />
          <meshStandardMaterial
            color={zone.primary}
            emissive={zone.primary}
            emissiveIntensity={lit ? 1.2 : 0.5}
            metalness={0.5}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Crisp native-DPI floating HTML label (no distanceFactor blur) */}
      <Html
        position={[0, 0.95, 0]}
        center
        style={{ pointerEvents: "none" }}
      >
        <div
          className="flex items-center gap-2 whitespace-nowrap rounded-xl border px-2.5 py-1.5 shadow-xl backdrop-blur-md transition-transform duration-200"
          style={{
            backgroundColor:
              zone.id === "mohammadpur" || zone.id === "demra"
                ? "rgba(255, 255, 255, 0.95)"
                : "rgba(15, 16, 24, 0.92)",
            borderColor: zone.primary,
            transform: lit ? "scale(1.08)" : "scale(1)",
          }}
        >
          {zone.active ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src="/logo.png"
              alt="11 Brothers FC"
              className="h-5 w-5 shrink-0 object-contain"
            />
          ) : (
            <span className="inline-flex shrink-0 -space-x-1">
              <span
                className="h-3 w-3 rounded-full border border-black/25"
                style={{ backgroundColor: zone.primary }}
              />
              <span
                className="h-3 w-3 rounded-full border border-black/25"
                style={{ backgroundColor: zone.secondary }}
              />
            </span>
          )}
          <div className="leading-tight">
            <p
              className="font-heading text-[11px] font-bold uppercase tracking-wider"
              style={{
                color:
                  zone.id === "mohammadpur" || zone.id === "demra"
                    ? "#0F172A"
                    : "#FFFFFF",
              }}
            >
              {zone.name}
            </p>
            <p
              className="text-[9px] font-bold uppercase tracking-widest"
              style={{ color: zone.primary }}
            >
              {zone.active ? "● Live · Score Here" : "Coming Soon"}
            </p>
          </div>
        </div>
      </Html>
    </group>
  );
}

/**
 * Main 3D Dhaka Interactive Scene
 */
function DhakaMapScene({
  kickCommand,
  onClearKick,
  onZoneHovered,
  onZoneCaptured,
  hoveredZone,
  capturedZone,
}: {
  kickCommand: DhakaZoneId | "reset" | null;
  onClearKick: () => void;
  onZoneHovered: (id: DhakaZoneId | null) => void;
  onZoneCaptured: (zone: ZoneDef) => void;
  hoveredZone: DhakaZoneId | null;
  capturedZone: ZoneDef | null;
}) {
  const landmassGeo = useMemo(() => createDhakaLandmassGeometry(), []);
  const roadGeos = useMemo(() => buildDhakaRoads(), []);
  const ballTex = useFootballTexture();
  const crestTex = useClubCrestTexture();
  const shadowTex = useSoftShadowTexture();

  useEffect(() => {
    return () => {
      landmassGeo.dispose();
      roadGeos.forEach((g) => g.dispose());
    };
  }, [landmassGeo, roadGeos]);

  const ballRef = useRef<THREE.Mesh>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const aimRingRef = useRef<THREE.Mesh>(null);

  const ballPos = useRef(new THREE.Vector3(0, BALL_RADIUS, 0));
  const ballVel = useRef(new THREE.Vector3(0, 0, 0));
  const isDragging = useRef(false);
  const dragTarget = useRef(new THREE.Vector3(0, BALL_RADIUS, 0));
  const kickAnim = useRef<KickTarget | null>(null);
  const keysPressed = useRef<Set<string>>(new Set());
  const lastCapturedId = useRef<DhakaZoneId | null>(null);
  const upAxis = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const rotAxis = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keysPressed.current.add(e.key.toLowerCase());
    };
    const up = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key.toLowerCase());
    };
    const release = () => {
      isDragging.current = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("pointerup", release);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("pointerup", release);
    };
  }, []);

  useEffect(() => {
    if (!kickCommand) return;
    if (kickCommand === "reset") {
      kickAnim.current = null;
      ballPos.current.set(0, BALL_RADIUS + 0.9, 0);
      ballVel.current.set(0, 0, 0);
      lastCapturedId.current = null;
      onClearKick();
      return;
    }

    const target = ZONES.find((z) => z.id === kickCommand);
    if (target) {
      lastCapturedId.current = null;
      kickAnim.current = {
        from: ballPos.current.clone(),
        to: new THREE.Vector3(target.pos[0], BALL_RADIUS, target.pos[1]),
        progress: 0,
        zoneId: target.id,
      };
    }
    onClearKick();
  }, [kickCommand, onClearKick]);

  const handlePlaneDown = useCallback((e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    kickAnim.current = null;
    isDragging.current = true;
    dragTarget.current.set(
      THREE.MathUtils.clamp(e.point.x, -MAP_LIMIT_X, MAP_LIMIT_X),
      BALL_RADIUS,
      THREE.MathUtils.clamp(e.point.z, -MAP_LIMIT_Z, MAP_LIMIT_Z)
    );
  }, []);

  const handlePlaneMove = useCallback((e: ThreeEvent<PointerEvent>) => {
    if (!isDragging.current) return;
    e.stopPropagation();
    dragTarget.current.set(
      THREE.MathUtils.clamp(e.point.x, -MAP_LIMIT_X, MAP_LIMIT_X),
      BALL_RADIUS,
      THREE.MathUtils.clamp(e.point.z, -MAP_LIMIT_Z, MAP_LIMIT_Z)
    );
  }, []);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const ball = ballRef.current;
    if (!ball) return;

    const prevX = ballPos.current.x;
    const prevZ = ballPos.current.z;

    if (kickAnim.current) {
      kickAnim.current.progress = Math.min(
        1,
        kickAnim.current.progress + delta * 1.4
      );
      const t = kickAnim.current.progress;
      const eased = 1 - Math.pow(1 - t, 3);
      ballPos.current.lerpVectors(
        kickAnim.current.from,
        kickAnim.current.to,
        eased
      );
      ballPos.current.y = BALL_RADIUS + Math.sin(t * Math.PI) * 1.9;

      if (t >= 1) {
        const landed = ZONES.find((z) => z.id === kickAnim.current?.zoneId);
        kickAnim.current = null;
        ballPos.current.y = BALL_RADIUS;
        ballVel.current.set(0, 0, 0);
        if (landed) {
          lastCapturedId.current = landed.id;
          onZoneCaptured(landed);
        }
      }
    } else {
      if (isDragging.current) {
        ballVel.current.x = (dragTarget.current.x - ballPos.current.x) * 9;
        ballVel.current.z = (dragTarget.current.z - ballPos.current.z) * 9;
      }

      const accel = 18 * delta;
      const k = keysPressed.current;
      if (k.has("arrowup") || k.has("w")) ballVel.current.z -= accel;
      if (k.has("arrowdown") || k.has("s")) ballVel.current.z += accel;
      if (k.has("arrowleft") || k.has("a")) ballVel.current.x -= accel;
      if (k.has("arrowright") || k.has("d")) ballVel.current.x += accel;

      ballPos.current.x += ballVel.current.x * delta;
      ballPos.current.z += ballVel.current.z * delta;
      ballVel.current.multiplyScalar(Math.pow(0.08, delta));

      if (ballPos.current.y > BALL_RADIUS) {
        ballPos.current.y = Math.max(
          BALL_RADIUS,
          ballPos.current.y - delta * 4.2
        );
      }

      // Soft boundary bounce
      if (ballPos.current.x < -MAP_LIMIT_X) {
        ballPos.current.x = -MAP_LIMIT_X;
        ballVel.current.x *= -0.45;
      } else if (ballPos.current.x > MAP_LIMIT_X) {
        ballPos.current.x = MAP_LIMIT_X;
        ballVel.current.x *= -0.45;
      }
      if (ballPos.current.z < -MAP_LIMIT_Z) {
        ballPos.current.z = -MAP_LIMIT_Z;
        ballVel.current.z *= -0.45;
      } else if (ballPos.current.z > MAP_LIMIT_Z) {
        ballPos.current.z = MAP_LIMIT_Z;
        ballVel.current.z *= -0.45;
      }

      // Check zone capture
      let currentHover: DhakaZoneId | null = null;
      for (const z of ZONES) {
        const dist = Math.hypot(
          ballPos.current.x - z.pos[0],
          ballPos.current.z - z.pos[1]
        );
        if (dist <= z.radius) {
          currentHover = z.id;
          if (!isDragging.current) {
            ballPos.current.x = THREE.MathUtils.lerp(
              ballPos.current.x,
              z.pos[0],
              delta * 5
            );
            ballPos.current.z = THREE.MathUtils.lerp(
              ballPos.current.z,
              z.pos[1],
              delta * 5
            );
            const speed = Math.hypot(ballVel.current.x, ballVel.current.z);
            if (speed < 1.35 && lastCapturedId.current !== z.id) {
              lastCapturedId.current = z.id;
              onZoneCaptured(z);
            }
          }
          break;
        }
      }

      if (!currentHover) lastCapturedId.current = null;
      if (currentHover !== hoveredZone) onZoneHovered(currentHover);
    }

    // Physical rolling spin
    const moveX = ballPos.current.x - prevX;
    const moveZ = ballPos.current.z - prevZ;
    const distMoved = Math.hypot(moveX, moveZ);
    if (distMoved > 0.0005) {
      rotAxis.set(moveX, 0, moveZ).normalize().cross(upAxis).negate();
      ball.rotateOnWorldAxis(rotAxis, distMoved / BALL_RADIUS);
    }

    ball.position.copy(ballPos.current);

    // Zero-cost dynamic blob shadow under the ball
    if (shadowRef.current) {
      shadowRef.current.position.set(ballPos.current.x, 0.015, ballPos.current.z);
      const lift = Math.max(0, ballPos.current.y - BALL_RADIUS);
      const s = Math.max(0.45, 1.05 - lift * 0.22);
      shadowRef.current.scale.set(s, s, 1);
    }

    // Subtle aiming ring around the ball
    if (aimRingRef.current) {
      aimRingRef.current.position.set(
        ballPos.current.x,
        0.02,
        ballPos.current.z
      );
      aimRingRef.current.rotation.z += delta * 1.1;
    }

    // Smooth subtle camera tracking
    const targetCamX = ballPos.current.x * 0.22;
    const targetCamZ = 9.4 + ballPos.current.z * 0.2;
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      targetCamX,
      delta * 2.4
    );
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      targetCamZ,
      delta * 2.4
    );
    state.camera.lookAt(ballPos.current.x * 0.3, 0, ballPos.current.z * 0.3);
  });

  return (
    <>
      <color attach="background" args={["#07090F"]} />
      <fog attach="fog" args={["#07090F", 15, 28]} />

      {/* Crisp 3-Point Stadium Lighting */}
      <ambientLight intensity={0.75} color="#e2e8f0" />
      <hemisphereLight args={["#ffffff", "#0b1120", 0.65]} />
      <directionalLight
        position={[6, 12, 7]}
        intensity={1.85}
        color="#fff8eb"
      />
      <pointLight position={[-2.2, 3, 1.2]} intensity={3} color="#F5B82E" distance={8} />
      <pointLight position={[-0.4, 2.8, -3.8]} intensity={2.4} color="#8B5CF6" distance={7} />
      <pointLight position={[-2.8, 2.8, -1.5]} intensity={2.2} color="#EF4444" distance={7} />
      <pointLight position={[3.2, 2.8, 2.2]} intensity={2.2} color="#F97316" distance={7} />

      {/* Surrounding Dark Sapphire River Water Plane (Buriganga / Turag / Balu) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.45, 0]}
        onPointerDown={handlePlaneDown}
        onPointerMove={handlePlaneMove}
      >
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial
          color="#090F1E"
          roughness={0.28}
          metalness={0.65}
        />
      </mesh>

      {/* Subtle architectural water grid */}
      <gridHelper
        args={[36, 36, "#1E293B", "#0F172A"]}
        position={[0, -0.43, 0]}
      />

      {/* Sculpted 3D Dhaka City Landmass */}
      <mesh
        geometry={landmassGeo}
        receiveShadow
        onPointerDown={handlePlaneDown}
        onPointerMove={handlePlaneMove}
      >
        <meshStandardMaterial
          color="#131926"
          roughness={0.58}
          metalness={0.28}
        />
      </mesh>

      {/* Glowing 3D Dhaka Arterial Roads */}
      {roadGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#38BDF8"
            emissiveIntensity={0.45}
            roughness={0.35}
            metalness={0.4}
          />
        </mesh>
      ))}

      {/* Center Kickoff Circle + Official 11 Brothers FC Club Crest */}
      <group position={[0, 0.015, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.92, 0.98, 48]} />
          <meshBasicMaterial
            color="#F5B82E"
            transparent
            opacity={0.45}
            side={THREE.DoubleSide}
          />
        </mesh>
        {crestTex && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
            <planeGeometry args={[1.35, 1.35]} />
            <meshBasicMaterial map={crestTex} transparent opacity={0.92} />
          </mesh>
        )}
      </group>

      {/* Instanced 3D Dhaka City Skyline */}
      <DhakaSkylineInstanced />

      {/* 4 Illuminated Zone Arena Pads with Mini 3D Goalposts */}
      {ZONES.map((z) => (
        <ZoneArenaPad
          key={z.id}
          zone={z}
          isHovered={hoveredZone === z.id}
          isCaptured={capturedZone?.id === z.id}
          onKickHere={(zone) => {
            kickAnim.current = {
              from: ballPos.current.clone(),
              to: new THREE.Vector3(zone.pos[0], BALL_RADIUS, zone.pos[1]),
              progress: 0,
              zoneId: zone.id,
            };
          }}
        />
      ))}

      {/* Zero-Cost Dynamic Ball Shadow + Luminous Aim Ring */}
      <mesh ref={shadowRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <planeGeometry args={[1.1, 1.1]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>
      <mesh ref={aimRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.46, 0.51, 32]} />
        <meshBasicMaterial
          color="#F5B82E"
          transparent
          opacity={0.65}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Interactive Physics-Rolling 3D Football */}
      <mesh
        ref={ballRef}
        position={[0, BALL_RADIUS, 0]}
        onPointerDown={handlePlaneDown}
      >
        <sphereGeometry args={[BALL_RADIUS, 32, 32]} />
        <meshStandardMaterial
          map={ballTex}
          roughness={0.3}
          metalness={0.12}
        />
      </mesh>
    </>
  );
}

export default function Dhaka3DMap({
  mpPlayersCount,
  mpVenuesCount,
}: {
  mpPlayersCount: number;
  mpVenuesCount: number;
}) {
  const router = useRouter();
  const [hoveredZone, setHoveredZone] = useState<DhakaZoneId | null>(null);
  const [capturedZone, setCapturedZone] = useState<ZoneDef | null>(null);
  const [entering, setEntering] = useState(false);
  const [kickCommand, setKickCommand] = useState<DhakaZoneId | "reset" | null>(
    null
  );

  const handleZoneCaptured = useCallback(
    (zone: ZoneDef) => {
      setCapturedZone(zone);
      if (zone.active && zone.href) {
        setEntering(true);
        setTimeout(() => {
          router.push(zone.href!);
        }, 850);
      }
    },
    [router]
  );

  const clearKick = useCallback(() => setKickCommand(null), []);

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#07090F] text-white select-none">
      {/* Optimized Fullscreen 3D Canvas (capped DPR 1.5, <15 draw calls) */}
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 7.9, 9.4], fov: 40 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      >
        <DhakaMapScene
          kickCommand={kickCommand}
          onClearKick={clearKick}
          onZoneHovered={setHoveredZone}
          onZoneCaptured={handleZoneCaptured}
          hoveredZone={hoveredZone}
          capturedZone={capturedZone}
        />
      </Canvas>

      {/* Top Frosted Glass HUD Header */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 px-4 pt-4 sm:px-6">
        <div className="pointer-events-auto mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#0B0E17]/70 px-4 py-2.5 shadow-[0_14px_40px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-2xl sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white p-1 shadow">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt="11 Brothers FC crest"
                className="h-8 w-8 object-contain"
              />
            </div>
            <div>
              <p className="font-heading text-base font-bold leading-none tracking-wider text-white sm:text-lg">
                11 BROTHERS FC
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F5B82E]">
                <Compass className="h-3 w-3" />
                Dhaka 3D Zone Arena
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-3.5 py-1.5 text-xs text-white/85 md:inline-flex">
            <span>Drag ball or press</span>
            <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#F5B82E]">
              WASD / ↑↓←→
            </kbd>
            <span>&middot; Score in Mohammadpur to enter</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCapturedZone(null);
                setEntering(false);
                setKickCommand("reset");
              }}
              title="Reset Ball to Center"
              aria-label="Reset ball to center"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/18 bg-white/10 text-white/85 transition hover:border-[#F5B82E] hover:text-[#F5B82E] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <Link
              href="/admin"
              title="Admin & Moderator Console"
              aria-label="Admin Dashboard"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/18 bg-white/10 text-white/85 transition hover:border-[#F5B82E] hover:text-[#F5B82E]"
            >
              <Shield className="h-4 w-4" />
            </Link>

            <Link
              href="/account"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5B82E] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-[#001B52] shadow transition hover:bg-[#FFCF4D]"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Player Portal</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Goal / Zone Landed Overlay Card */}
      <AnimatePresence>
        {capturedZone && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="pointer-events-auto fixed left-1/2 top-24 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border-2 p-5 shadow-2xl backdrop-blur-2xl"
            style={{
              backgroundColor:
                capturedZone.id === "mohammadpur" || capturedZone.id === "demra"
                  ? "rgba(255, 255, 255, 0.96)"
                  : "rgba(15, 16, 24, 0.94)",
              borderColor: capturedZone.primary,
              color:
                capturedZone.id === "mohammadpur" || capturedZone.id === "demra"
                  ? "#0F172A"
                  : "#FFFFFF",
            }}
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-black/10 bg-white p-1.5 shadow">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo.png"
                  alt="11 Brothers FC"
                  className="h-9 w-9 object-contain"
                />
              </div>
              <div>
                <span
                  className="inline-block rounded-full px-2.5 py-0.5 font-heading text-[10px] font-bold uppercase tracking-widest"
                  style={{
                    backgroundColor: capturedZone.primary,
                    color:
                      capturedZone.id === "mohammadpur" ? "#001B52" : "#FFFFFF",
                  }}
                >
                  {capturedZone.active
                    ? "GOAL! ENTERING LIVE ZONE"
                    : `${capturedZone.colorsLabel} · COMING SOON`}
                </span>
                <h2 className="mt-1 font-heading text-2xl font-bold uppercase leading-none">
                  {capturedZone.name} Zone
                </h2>
              </div>
            </div>

            <p className="mt-2.5 text-xs opacity-75">{capturedZone.tagline}</p>

            {capturedZone.active ? (
              <div className="mt-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-xs font-bold text-[#0047AB]">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {mpPlayersCount} Players
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {mpVenuesCount} Turfs
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#002366] px-3 py-1.5 text-xs font-bold text-[#F5B82E]">
                  {entering ? "Opening Mohammadpur..." : "Entering..."}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold opacity-75">
                  {capturedZone.schedule}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCapturedZone(null);
                    setKickCommand("mohammadpur");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5B82E] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#001B52] transition hover:bg-[#FFCF4D] cursor-pointer"
                >
                  Kick to Mohammadpur
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom 4-Zone Quick-Kick Glass Dock */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-4 sm:px-6 sm:pb-5">
        <div className="pointer-events-auto mx-auto flex max-w-4xl flex-col items-center gap-2">
          <p className="rounded-full border border-white/12 bg-[#0B0E17]/75 px-3.5 py-1 text-[11px] font-medium text-white/75 backdrop-blur-md md:hidden">
            Drag the football or tap a zone below to kick
          </p>

          <div className="grid w-full grid-cols-2 gap-2.5 rounded-2xl border border-white/15 bg-[#0B0E17]/72 p-2.5 shadow-[0_18px_50px_rgba(0,0,0,0.65)] backdrop-blur-2xl sm:grid-cols-4">
            {ZONES.map((z) => {
              const isSelected =
                hoveredZone === z.id || capturedZone?.id === z.id;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => {
                    setCapturedZone(null);
                    setKickCommand(z.id);
                  }}
                  className="group relative flex items-center justify-between gap-2 overflow-hidden rounded-xl border px-3 py-2.5 text-left transition hover:-translate-y-0.5 cursor-pointer"
                  style={{
                    borderColor: isSelected
                      ? z.primary
                      : "rgba(255,255,255,0.14)",
                    backgroundColor: isSelected
                      ? `${z.primary}22`
                      : "rgba(255,255,255,0.04)",
                  }}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex shrink-0 -space-x-1">
                        <span
                          className="h-3 w-3 rounded-full border border-black/30"
                          style={{ backgroundColor: z.primary }}
                        />
                        <span
                          className="h-3 w-3 rounded-full border border-black/30"
                          style={{ backgroundColor: z.secondary }}
                        />
                      </span>
                      <span className="truncate font-heading text-sm font-bold uppercase tracking-wide text-white">
                        {z.name}
                      </span>
                    </div>
                    <p
                      className="mt-0.5 truncate text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: z.primary }}
                    >
                      {z.active ? "Live · Kick Here" : "Coming Soon"}
                    </p>
                  </div>

                  <ArrowRight
                    className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                    style={{ color: z.primary }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </footer>
    </div>
  );
}
