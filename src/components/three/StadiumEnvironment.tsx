"use client";

import { useRef, Suspense, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Group, Vector3 } from "three";

type CameraPhase = "approach" | "reveal" | "settle" | "interactive";
interface StadiumEnvironmentProps { onReady?: () => void; onInteractive?: () => void; }

const cameraKeyframes: Record<CameraPhase, { pos: Vector3; target: Vector3 }> = {
  approach: { pos: new Vector3(0, 15, -38), target: new Vector3(0, 1, 0) },
  reveal: { pos: new Vector3(18, 18, 28), target: new Vector3(0, 1, 0) },
  settle: { pos: new Vector3(0, 17, 31), target: new Vector3(0, 1, 0) },
  interactive: { pos: new Vector3(0, 17, 31), target: new Vector3(0, 1, 0) },
};
const phaseSequence: CameraPhase[] = ["approach", "reveal", "settle", "interactive"];

function CinematicCamera({ phase, onArrive }: { phase: CameraPhase; onArrive?: () => void }) {
  const { camera } = useThree();
  const startPos = useRef(new Vector3());
  const elapsed = useRef(0);
  const [started, setStarted] = useState(false);
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    startPos.current.copy(camera.position);
    elapsed.current = 0;
    setStarted(true);
    setArrived(false);
  }, [phase, camera]);
  useFrame((_, delta) => {
    if (!started) return;
    elapsed.current += delta;
    const t = Math.min(elapsed.current / (phase === "interactive" ? 0.6 : 2.2), 1);
    const eased = 1 - Math.pow(1 - t, 3);
    const frame = cameraKeyframes[phase];
    camera.position.lerpVectors(startPos.current, frame.pos, eased);
    camera.lookAt(frame.target);
    if (t >= 1 && onArrive && !arrived) {
      setArrived(true);
      onArrive();
    }
  });
  return null;
}

function Floodlight({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 7, 0]}><cylinderGeometry args={[0.12, 0.2, 14, 8]} /><meshStandardMaterial color="#52616b" metalness={0.8} roughness={0.35} /></mesh>
      <mesh position={[0, 14.1, 0]}><boxGeometry args={[3.2, 0.35, 0.6]} /><meshStandardMaterial color="#d8f5ff" emissive="#b9eaff" emissiveIntensity={3.5} /></mesh>
      <pointLight position={[0, 13.6, 0]} intensity={95} distance={48} color="#d5f2ff" />
    </group>
  );
}

function StadiumStand({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[0, 1, 2, 3, 4].map((row) => (
        <mesh key={row} position={[0, 1.1 + row * 0.72, -row * 0.65]}>
          <boxGeometry args={[43 - row * 1.1, 0.62, 1.1]} />
          <meshStandardMaterial color={row % 2 ? "#142d32" : "#1c3b3b"} roughness={0.92} />
        </mesh>
      ))}
      {Array.from({ length: 48 }, (_, i) => (
        <mesh key={i} position={[-20 + (i % 24) * 1.72, 2.1 + Math.floor(i / 24) * 1.15, -0.45]}>
          <boxGeometry args={[0.48, 0.32, 0.2]} />
          <meshStandardMaterial color={["#d9e7ed", "#e7b95c", "#5b9b87", "#b8c7d0"][i % 4]} emissive="#1d2d30" emissiveIntensity={0.25} />
        </mesh>
      ))}
    </group>
  );
}

function Goal({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[[-3, 1.25, 0], [3, 1.25, 0], [0, 2.5, 0]].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <boxGeometry args={i === 2 ? [6, 0.1, 0.1] : [0.1, 2.5, 0.1]} />
          <meshStandardMaterial color="#f2f4f4" metalness={0.4} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 1.2, -1.4]}><boxGeometry args={[6, 2.5, 0.08]} /><meshBasicMaterial color="#d7e5e8" wireframe transparent opacity={0.35} /></mesh>
    </group>
  );
}

function Football() {
  const ball = useRef<Group | null>(null);
  useFrame((_, delta) => {
    if (ball.current) {
      ball.current.rotation.y += delta * 0.35;
      ball.current.position.y = 0.65 + Math.sin(performance.now() * 0.0014) * 0.13;
    }
  });
  return (
    <group ref={ball} position={[0, 0.65, 0]}>
      <mesh><sphereGeometry args={[0.72, 32, 32]} /><meshStandardMaterial color="#f5f6f2" roughness={0.42} /></mesh>
      <mesh><dodecahedronGeometry args={[0.735, 0]} /><meshStandardMaterial color="#17272b" roughness={0.6} wireframe /></mesh>
      <pointLight intensity={3} distance={5} color="#f5d88d" />
    </group>
  );
}

function Pitch() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[38, 24]} /><meshStandardMaterial color="#17613f" roughness={0.95} /></mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-17.5 + i * 3.18, 0.012, 0]}>
          <planeGeometry args={[1.58, 23.7]} /><meshStandardMaterial color={i % 2 ? "#1c7049" : "#1a6844"} roughness={1} />
        </mesh>
      ))}
      <group>
        {[[0, 0.025, 0, 38, 0.07, 0.08], [0, 0.025, 12, 38, 0.07, 0.08], [0, 0.025, -12, 38, 0.07, 0.08], [-19, 0.025, 0, 0.08, 0.07, 24], [19, 0.025, 0, 0.08, 0.07, 24], [0, 0.025, 0, 0.08, 0.07, 24], [-13, 0.025, 0, 0.08, 0.07, 10], [13, 0.025, 0, 0.08, 0.07, 10]].map((v, i) => (
          <mesh key={i} position={[v[0], v[1], v[2]]}><boxGeometry args={[v[3], v[4], v[5]]} /><meshBasicMaterial color="#dcefe4" /></mesh>
        ))}
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}><ringGeometry args={[4.4, 4.48, 64]} /><meshBasicMaterial color="#dcefe4" side={2} /></mesh>
      <Goal position={[0, 0, -12]} />
      <Goal position={[0, 0, 12]} rotation={Math.PI} />
      <Football />
    </group>
  );
}

function StadiumModel() {
  const stadium = useRef<Group | null>(null);
  useFrame((_, delta) => { if (stadium.current) stadium.current.rotation.y = Math.sin(performance.now() * 0.00012) * 0.018; });
  return (
    <group ref={stadium}>
      <Pitch />
      <StadiumStand position={[0, 0, -15]} />
      <StadiumStand position={[0, 0, 15]} rotation={Math.PI} />
      <StadiumStand position={[-20, 0, 0]} rotation={Math.PI / 2} />
      <StadiumStand position={[20, 0, 0]} rotation={-Math.PI / 2} />
      <Floodlight position={[-22, 0, -15]} />
      <Floodlight position={[22, 0, -15]} />
      <Floodlight position={[-22, 0, 15]} />
      <Floodlight position={[22, 0, 15]} />
    </group>
  );
}

function StadiumAtmosphere() {
  return (
    <>
      <color attach="background" args={["#06110f"]} />
      <fog attach="fog" args={["#06110f", 32, 85]} />
      <ambientLight intensity={0.72} color="#c5e1d7" />
      <directionalLight position={[-12, 18, 8]} intensity={1.8} color="#eaf8f2" />
      <pointLight position={[0, 20, 0]} intensity={35} color="#e5f5ff" distance={65} />
    </>
  );
}

export function StadiumEnvironment({ onReady, onInteractive }: StadiumEnvironmentProps) {
  const [phase, setPhase] = useState<CameraPhase>("approach");
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) {
      setReduceMotion(true);
      setPhase("interactive");
      onInteractive?.();
    }
  }, [onInteractive]);
  const handlePhaseComplete = () => {
    const index = phaseSequence.indexOf(phase);
    if (index < phaseSequence.length - 1) {
      const next = phaseSequence[index + 1];
      setPhase(next);
      if (next === "interactive") onInteractive?.();
    }
  };
  return (
    <Canvas shadows camera={{ position: [0, 15, -38], fov: 48 }} onCreated={onReady} className="absolute inset-0">
      <Suspense fallback={null}>
        <CinematicCamera phase={phase} onArrive={reduceMotion ? undefined : handlePhaseComplete} />
        <StadiumAtmosphere />
        <StadiumModel />
        {!reduceMotion && phase === "interactive" && <OrbitControls enablePan={false} enableZoom enableRotate maxPolarAngle={Math.PI / 2.05} minDistance={18} maxDistance={48} target={[0, 1, 0]} />}
      </Suspense>
    </Canvas>
  );
}
