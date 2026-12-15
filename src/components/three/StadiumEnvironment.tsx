"use client";

import { useRef, Suspense, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Group, Vector3 } from "three";

type CameraPhase = "approach" | "reveal" | "settle" | "interactive";
interface StadiumEnvironmentProps { onReady?: () => void; onInteractive?: () => void; }

const cameraKeyframes: Record<CameraPhase, { pos: Vector3; target: Vector3 }> = {
  approach: { pos: new Vector3(0, 2, -34), target: new Vector3(0, 2, 0) },
  reveal: { pos: new Vector3(9, 5, 18), target: new Vector3(0, 3, 0) },
  settle: { pos: new Vector3(0, 3, 22), target: new Vector3(0, 3, 0) },
  interactive: { pos: new Vector3(0, 3, 22), target: new Vector3(0, 3, 0) },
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

/** A slowly rotating double helix built from instanced-looking 3D beads and rungs. */
function NetworkCore() {
  const group = useRef<Group | null>(null);
  const nodes = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2;
    const radius = i % 3 === 0 ? 5.2 : 3.8;
    const y = Math.sin(i * 1.7) * 2.5;
    return [Math.cos(angle) * radius, y, Math.sin(angle) * radius] as [number, number, number];
  });
  useFrame((_, delta) => { if (group.current) group.current.rotation.y += delta * 0.1; });
  return (
    <group ref={group} position={[0, 3.5, 0]}>
      <mesh><icosahedronGeometry args={[1.35, 2]} /><meshStandardMaterial color="#55d6c2" emissive="#147d78" emissiveIntensity={0.8} metalness={0.65} roughness={0.2} wireframe /></mesh>
      <mesh><dodecahedronGeometry args={[0.8, 1]} /><meshStandardMaterial color="#8b9cff" emissive="#3847a8" emissiveIntensity={0.8} metalness={0.55} roughness={0.2} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[2.4, 0.025, 8, 80]} /><meshStandardMaterial color="#79b9ca" emissive="#235a69" emissiveIntensity={0.8} /></mesh>
      {nodes.map((p, i) => {
        const length = Math.hypot(p[0], p[1], p[2]);
        const midpoint: [number, number, number] = [p[0] / 2, p[1] / 2, p[2] / 2];
        const yaw = Math.atan2(p[0], p[2]);
        const pitch = Math.atan2(Math.hypot(p[0], p[2]), p[1]);
        return <group key={i}>
          <mesh position={p}><sphereGeometry args={[i % 3 === 0 ? 0.24 : 0.16, 16, 16]} /><meshStandardMaterial color={i % 2 ? "#8b9cff" : "#55d6c2"} emissive={i % 2 ? "#3847a8" : "#147d78"} emissiveIntensity={0.65} metalness={0.5} roughness={0.22} /></mesh>
          <mesh position={midpoint} rotation={[pitch, yaw, 0]}><cylinderGeometry args={[0.025, 0.025, length, 6]} /><meshStandardMaterial color="#9ccbd6" emissive="#235a69" emissiveIntensity={0.45} /></mesh>
        </group>;
      })}
    </group>
  );
}
function ServiceCluster({ position, scale = 1, color = "#7ce5d2" }: { position: [number, number, number]; scale?: number; color?: string }) {
  return (
    <group position={position} scale={scale}>
      {[[0,0,0],[1.2,0.55,0.2],[-1.05,0.7,-0.25],[0.25,-1.1,0.35]].map((p, i) => (
        <mesh key={i} position={p as [number,number,number]}>
          <sphereGeometry args={[0.32, 16, 16]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} metalness={0.5} roughness={0.22} />
        </mesh>
      ))}
      {[[0,0,0,1.2,0.55,0.2],[0,0,0,-1.05,0.7,-0.25],[0,0,0,0.25,-1.1,0.35]].map((v,i) => (
        <mesh key={i} position={[(v[0]+v[3])/2,(v[1]+v[4])/2,(v[2]+v[5])/2]} rotation={[0,0,Math.atan2(v[3]-v[0],v[4]-v[1])]}>
          <cylinderGeometry args={[0.055,0.055,Math.hypot(v[3]-v[0],v[4]-v[1],v[5]-v[2]),8]} />
          <meshStandardMaterial color="#b8d7df" metalness={0.6} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

function SystemsAtmosphere() {
  return (
    <>
      <color attach="background" args={["#07131b"]} />
      <fog attach="fog" args={["#07131b", 22, 72]} />
      <ambientLight intensity={0.65} color="#b7d9e8" />
      <pointLight position={[-10, 12, 10]} intensity={90} color="#55d6c2" distance={45} />
      <pointLight position={[12, 2, -8]} intensity={75} color="#7c8cff" distance={40} />
      <directionalLight position={[0, 10, 15]} intensity={1.2} color="#e4f6ff" />
    </>
  );
}

function InfrastructureField() {
  const group = useRef<Group | null>(null);
  useFrame((_, delta) => { if (group.current) group.current.rotation.y -= delta * 0.035; });
  return (
    <group ref={group}>
      <NetworkCore />
      <ServiceCluster position={[-7, 5, -3]} scale={0.8} color="#72b7ff" />
      <ServiceCluster position={[7, 1, -4]} scale={0.65} color="#e1b7ff" />
      <ServiceCluster position={[-6, -1, 4]} scale={0.55} color="#77e0ba" />
      <ServiceCluster position={[6, 8, 3]} scale={0.72} color="#77e0ba" />
    </group>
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
    <Canvas shadows camera={{ position: [0, 2, -34], fov: 55 }} onCreated={onReady} className="absolute inset-0">
      <Suspense fallback={null}>
        <CinematicCamera phase={phase} onArrive={reduceMotion ? undefined : handlePhaseComplete} />
        <SystemsAtmosphere />
        <InfrastructureField />
        {!reduceMotion && phase === "interactive" && <OrbitControls enablePan={false} enableZoom enableRotate maxPolarAngle={Math.PI / 1.7} minDistance={10} maxDistance={38} target={[0, 4, 0]} />}
      </Suspense>
    </Canvas>
  );
}
