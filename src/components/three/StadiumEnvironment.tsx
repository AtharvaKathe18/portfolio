"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Group, Vector3 } from "three";

type JourneyPhase = "locker-room" | "trophy-room" | "stadium" | "interactive";
interface StadiumEnvironmentProps { onReady?: () => void; onInteractive?: () => void; onStageChange?: (stage: "locker-room" | "trophy-room" | "stadium") => void; }

const cameraStops: Record<JourneyPhase, { position: Vector3; target: Vector3; duration: number }> = {
  "locker-room": { position: new Vector3(0, 3.4, 13), target: new Vector3(0, 2.1, 0), duration: 4.2 },
  "trophy-room": { position: new Vector3(34, 4.2, 16), target: new Vector3(34, 3.2, 0), duration: 4.4 },
  stadium: { position: new Vector3(76, 22, 43), target: new Vector3(76, 1, 0), duration: 5.2 },
  interactive: { position: new Vector3(76, 22, 43), target: new Vector3(76, 1, 0), duration: 0.8 },
};
const phases: JourneyPhase[] = ["locker-room", "trophy-room", "stadium", "interactive"];

function CinematicCamera({ phase, onArrive }: { phase: JourneyPhase; onArrive: () => void }) {
  const { camera } = useThree();
  const from = useRef(new Vector3());
  const elapsed = useRef(0);
  const arrived = useRef(false);
  useEffect(() => {
    from.current.copy(camera.position);
    elapsed.current = 0;
    arrived.current = false;
  }, [phase, camera]);
  useFrame((_, delta) => {
    elapsed.current += delta;
    const stop = cameraStops[phase];
    const t = Math.min(elapsed.current / stop.duration, 1);
    const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    camera.position.lerpVectors(from.current, stop.position, eased);
    camera.lookAt(stop.target);
    if (t >= 1 && !arrived.current) {
      arrived.current = true;
      if (phase !== "interactive") onArrive();
    }
  });
  return null;
}

function Locker({ position, index }: { position: [number, number, number]; index: number }) {
  const shirt = ["#e9edf0", "#163d68", "#b42f35", "#e8c74d"][index % 4];
  return (
    <group position={position}>
      <mesh castShadow position={[0, 1.65, 0]}><boxGeometry args={[1.55, 3.25, 0.32]} /><meshStandardMaterial color={index % 2 ? "#26333a" : "#303e45"} metalness={0.58} roughness={0.38} /></mesh>
      <mesh position={[0, 1.65, 0.18]}><boxGeometry args={[1.38, 3.05, 0.035]} /><meshStandardMaterial color="#101a20" metalness={0.4} roughness={0.5} /></mesh>
      <mesh position={[0, 3.05, 0.22]}><boxGeometry args={[0.48, 0.06, 0.04]} /><meshStandardMaterial color="#b6c1c4" metalness={0.85} /></mesh>
      <mesh position={[0.48, 1.7, 0.23]}><sphereGeometry args={[0.045, 12, 12]} /><meshStandardMaterial color="#d4b36c" metalness={0.8} /></mesh>
      <mesh position={[0, 1.95, 0.34]}><boxGeometry args={[0.58, 0.8, 0.06]} /><meshStandardMaterial color={shirt} roughness={0.82} /></mesh>
      <mesh position={[0, 2.43, 0.34]}><boxGeometry args={[0.24, 0.12, 0.07]} /><meshStandardMaterial color={shirt} /></mesh>
      <mesh position={[0, 0.48, 0.25]}><boxGeometry args={[0.6, 0.18, 0.05]} /><meshStandardMaterial color="#b9c4c6" metalness={0.4} /></mesh>
    </group>
  );
}

function LockerRoom() {
  return (
    <group position={[0, 0, 0]}>
      <mesh receiveShadow position={[0, -0.18, 0]}><boxGeometry args={[22, 0.35, 17]} /><meshStandardMaterial color="#343b3e" roughness={0.86} /></mesh>
      <mesh position={[0, 5.6, 0]}><boxGeometry args={[22, 0.3, 17]} /><meshStandardMaterial color="#202a30" roughness={0.9} /></mesh>
      <mesh position={[0, 2.7, -8.4]}><boxGeometry args={[22, 5.6, 0.35]} /><meshStandardMaterial color="#26343b" roughness={0.82} /></mesh>
      <mesh position={[-10.9, 2.7, 0]}><boxGeometry args={[0.35, 5.6, 17]} /><meshStandardMaterial color="#1e2a30" /></mesh>
      <mesh position={[10.9, 2.7, 0]}><boxGeometry args={[0.35, 5.6, 17]} /><meshStandardMaterial color="#1e2a30" /></mesh>
      {Array.from({ length: 10 }, (_, i) => <Locker key={i} index={i} position={[-8.1 + i * 1.8, 0, -7.95]} />)}
      <mesh castShadow position={[0, 0.62, -2.7]}><boxGeometry args={[15, 0.38, 1.25]} /><meshStandardMaterial color="#7b4b2d" roughness={0.7} /></mesh>
      <mesh position={[0, 0.32, -2.7]}><boxGeometry args={[14.5, 0.35, 0.9]} /><meshStandardMaterial color="#252b2d" metalness={0.6} /></mesh>
      {[-5.5, -2.8, 0, 2.8, 5.5].map((x) => <mesh key={x} position={[x, 0.87, -2.7]}><boxGeometry args={[0.1, 0.14, 0.1]} /><meshStandardMaterial color="#c0c4c3" metalness={0.8} /></mesh>)}
      <mesh position={[0, 3.8, -8.18]}><boxGeometry args={[8, 0.8, 0.06]} /><meshStandardMaterial color="#111b20" /></mesh>
      <mesh position={[0, 3.8, -8.12]}><boxGeometry args={[7.6, 0.62, 0.04]} /><meshStandardMaterial color="#d9e2df" emissive="#61766f" emissiveIntensity={0.25} /></mesh>
      <pointLight position={[-6, 4.8, 1]} intensity={34} distance={15} color="#dcecff" />
      <pointLight position={[6, 4.8, 1]} intensity={28} distance={15} color="#f4dfc0" />
      <mesh position={[0, 5.38, -1]}><boxGeometry args={[7, 0.08, 0.7]} /><meshStandardMaterial color="#e6e8df" emissive="#e6e8df" emissiveIntensity={1.4} /></mesh>
      <mesh position={[0, 0.25, 4]}><boxGeometry args={[4.8, 0.45, 2.2]} /><meshStandardMaterial color="#34444b" roughness={0.8} /></mesh>
    </group>
  );
}

function Trophy({ position, scale = 1, tint = "#d9b65e" }: { position: [number, number, number]; scale?: number; tint?: string }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.34, 0.42, 0.18, 24]} /><meshStandardMaterial color="#342c20" metalness={0.65} roughness={0.3} /></mesh>
      <mesh position={[0, 0.68, 0]}><cylinderGeometry args={[0.1, 0.16, 0.9, 20]} /><meshStandardMaterial color={tint} metalness={0.85} roughness={0.18} /></mesh>
      <mesh position={[0, 1.34, 0]}><sphereGeometry args={[0.52, 24, 20]} /><meshStandardMaterial color={tint} metalness={0.88} roughness={0.16} /></mesh>
      <mesh position={[0, 1.82, 0]}><torusGeometry args={[0.42, 0.085, 12, 28]} /><meshStandardMaterial color={tint} metalness={0.9} roughness={0.16} /></mesh>
      {[-0.5, 0.5].map((x) => <mesh key={x} position={[x, 1.42, 0]} rotation={[0, 0, x]}><torusGeometry args={[0.42, 0.07, 10, 24, Math.PI]} /><meshStandardMaterial color={tint} metalness={0.9} roughness={0.18} /></mesh>)}
    </group>
  );
}

function TrophyRoom() {
  return (
    <group position={[34, 0, 0]}>
      <mesh position={[0, -0.2, 0]}><boxGeometry args={[24, 0.4, 18]} /><meshStandardMaterial color="#292a2b" roughness={0.3} /></mesh>
      <mesh position={[0, 6, 0]}><boxGeometry args={[24, 0.3, 18]} /><meshStandardMaterial color="#171e24" /></mesh>
      <mesh position={[0, 3, -8.9]}><boxGeometry args={[24, 6, 0.35]} /><meshStandardMaterial color="#202b33" /></mesh>
      <mesh position={[-11.9, 3, 0]}><boxGeometry args={[0.3, 6, 18]} /><meshStandardMaterial color="#202b33" /></mesh>
      <mesh position={[11.9, 3, 0]}><boxGeometry args={[0.3, 6, 18]} /><meshStandardMaterial color="#202b33" /></mesh>
      {[-8, -4, 0, 4, 8].map((x, i) => (
        <group key={x}>
          <mesh position={[x, 2.9, -8.55]}><boxGeometry args={[3.1, 4.6, 0.18]} /><meshStandardMaterial color="#a7b3b5" metalness={0.9} roughness={0.12} transparent opacity={0.25} /></mesh>
          <mesh position={[x, 0.72, -8.38]}><boxGeometry args={[2.85, 0.14, 0.5]} /><meshStandardMaterial color="#6b4a2c" metalness={0.3} roughness={0.5} /></mesh>
          <mesh position={[x, 2.25, -8.38]}><boxGeometry args={[2.85, 0.12, 0.5]} /><meshStandardMaterial color="#6b4a2c" /></mesh>
          <Trophy position={[x, 0.82, -8.15]} scale={0.48 + (i % 2) * 0.12} tint={i % 2 ? "#d4dbe0" : "#d9b65e"} />
          <pointLight position={[x, 4.8, -7.2]} intensity={7} distance={5} color="#ffe2a2" />
        </group>
      ))}
      <mesh position={[0, 3.8, -8.1]}><boxGeometry args={[8.2, 0.75, 0.12]} /><meshStandardMaterial color="#0d151a" /></mesh>
      <mesh position={[0, 3.82, -8.02]}><boxGeometry args={[7.8, 0.48, 0.05]} /><meshStandardMaterial color="#d7bd80" emissive="#a37b31" emissiveIntensity={0.35} /></mesh>
      <pointLight position={[0, 5.4, 0]} intensity={45} distance={22} color="#ffe0a5" />
    </group>
  );
}

function Floodlight({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 8, 0]}><cylinderGeometry args={[0.12, 0.2, 16, 8]} /><meshStandardMaterial color="#48535a" metalness={0.85} roughness={0.3} /></mesh>
    <mesh position={[0, 16.1, 0]}><boxGeometry args={[3.8, 0.55, 0.8]} /><meshStandardMaterial color="#e6f4ff" emissive="#c8e8ff" emissiveIntensity={4} /></mesh>
    <pointLight position={[0, 15.4, 0]} intensity={115} distance={58} color="#d7edff" />
  </group>;
}

function Goal({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {[[-3, 1.25, 0], [3, 1.25, 0], [0, 2.5, 0]].map((p, i) => <mesh key={i} position={p as [number, number, number]}><boxGeometry args={i === 2 ? [6, 0.1, 0.1] : [0.1, 2.5, 0.1]} /><meshStandardMaterial color="#f2f4f4" metalness={0.5} roughness={0.25} /></mesh>)}
    <mesh position={[0, 1.2, -1.4]}><boxGeometry args={[6, 2.5, 0.08]} /><meshBasicMaterial color="#d7e5e8" wireframe transparent opacity={0.3} /></mesh>
  </group>;
}

function Pitch() {
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[42, 27]} /><meshStandardMaterial color="#17613f" roughness={0.96} /></mesh>
    {Array.from({ length: 14 }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-19.5 + i * 3, 0.012, 0]}><planeGeometry args={[1.5, 26.7]} /><meshStandardMaterial color={i % 2 ? "#1c7049" : "#195f3e"} roughness={1} /></mesh>)}
    {[[0, 0.025, 0, 42, 0.07, 0.08], [0, 0.025, 13.5, 42, 0.07, 0.08], [0, 0.025, -13.5, 42, 0.07, 0.08], [-21, 0.025, 0, 0.08, 0.07, 27], [21, 0.025, 0, 0.08, 0.07, 27], [0, 0.025, 0, 0.08, 0.07, 27], [-14, 0.025, 0, 0.08, 0.07, 11], [14, 0.025, 0, 0.08, 0.07, 11]].map((v, i) => <mesh key={i} position={[v[0], v[1], v[2]]}><boxGeometry args={[v[3], v[4], v[5]]} /><meshBasicMaterial color="#dcefe4" /></mesh>)}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}><ringGeometry args={[4.4, 4.48, 64]} /><meshBasicMaterial color="#dcefe4" side={2} /></mesh>
    <Goal position={[0, 0, -13.5]} /><Goal position={[0, 0, 13.5]} rotation={Math.PI} />
    <mesh position={[0, 0.5, 0]}><sphereGeometry args={[0.48, 24, 24]} /><meshStandardMaterial color="#f7f7f1" roughness={0.38} /></mesh>
  </group>;
}

function StadiumStand({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {[0, 1, 2, 3, 4, 5, 6].map((row) => <mesh key={row} position={[0, 1.2 + row * 0.72, -row * 0.72]}><boxGeometry args={[48 - row * 1.1, 0.65, 1.2]} /><meshStandardMaterial color={row % 2 ? "#142d32" : "#243d3b"} roughness={0.95} /></mesh>)}
    {Array.from({ length: 96 }, (_, i) => <mesh key={i} position={[-23 + (i % 32) * 1.48, 2 + Math.floor(i / 32) * 1.25, -0.35]}><boxGeometry args={[0.4, 0.28, 0.18]} /><meshStandardMaterial color={["#d9e7ed", "#e7b95c", "#5b9b87", "#b8c7d0", "#8b9cff"][i % 5]} /></mesh>)}
  </group>;
}

function StadiumModel() {
  return <group position={[76, 0, 0]}>
    <Pitch />
    <StadiumStand position={[0, 0, -17]} />
    <StadiumStand position={[0, 0, 17]} rotation={Math.PI} />
    <StadiumStand position={[-22, 0, 0]} rotation={Math.PI / 2} />
    <StadiumStand position={[22, 0, 0]} rotation={-Math.PI / 2} />
    <Floodlight position={[-25, 0, -17]} /><Floodlight position={[25, 0, -17]} />
    <Floodlight position={[-25, 0, 17]} /><Floodlight position={[25, 0, 17]} />
  </group>;
}

function Atmosphere() {
  return <>
    <color attach="background" args={["#050b10"]} />
    <fog attach="fog" args={["#050b10", 55, 150]} />
    <ambientLight intensity={0.58} color="#c5d6df" />
    <directionalLight position={[-22, 28, 12]} intensity={1.5} color="#eaf8f2" />
    <hemisphereLight args={["#dceeff", "#1b2a20", 0.75]} />
  </>;
}

export function StadiumEnvironment({ onReady, onInteractive, onStageChange }: StadiumEnvironmentProps) {
  const [phase, setPhase] = useState<JourneyPhase>("locker-room");
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduceMotion(true);
      setPhase("interactive");
      onStageChange?.("stadium");
      onInteractive?.();
    }
  }, [onInteractive, onStageChange]);
  const advance = () => {
    setPhase((current) => {
      const index = phases.indexOf(current);
      const next = phases[Math.min(index + 1, phases.length - 1)];
      if (next !== "interactive") onStageChange?.(next);
      if (next === "interactive") onInteractive?.();
      return next;
    });
  };
  return <Canvas shadows dpr={[1, 1.6]} camera={{ position: [0, 3.4, 13], fov: 48 }} onCreated={onReady} className="absolute inset-0">
    <Atmosphere />
    <CinematicCamera phase={phase} onArrive={advance} />
    <LockerRoom />
    <TrophyRoom />
    <StadiumModel />
    {phase === "interactive" && !reduceMotion && <OrbitControls enablePan={false} enableZoom minDistance={22} maxDistance={65} maxPolarAngle={Math.PI / 2.02} target={[76, 1, 0]} />}
  </Canvas>;
}
