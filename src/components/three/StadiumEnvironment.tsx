"use client";

import { useRef, Suspense, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Vector3 } from "three";

type CameraPhase = "tunnel-exit" | "approach" | "breakout" | "reveal" | "settle" | "interactive";

interface StadiumEnvironmentProps {
  onReady?: () => void;
  onInteractive?: () => void;
}

const cameraKeyframes: Record<CameraPhase, { pos: Vector3; target: Vector3 }> = {
  "tunnel-exit": { pos: new Vector3(0, 5, -50), target: new Vector3(0, 0, -40) },
  approach: { pos: new Vector3(0, 6, -35), target: new Vector3(0, 0, -20) },
  breakout: { pos: new Vector3(0, 10, -15), target: new Vector3(0, 0, -5) },
  reveal: { pos: new Vector3(5, 12, 8), target: new Vector3(0, 0, 0) },
  settle: { pos: new Vector3(0, 8, 25), target: new Vector3(0, 0, 0) },
  interactive: { pos: new Vector3(0, 8, 25), target: new Vector3(0, 0, 0) },
};

const phaseSequence: CameraPhase[] = ["tunnel-exit", "approach", "breakout", "reveal", "settle", "interactive"];

function CinematicCamera({ phase, onArrive }: { phase: CameraPhase; onArrive?: () => void }) {
  const { camera } = useThree();
  const startPos = useRef(new Vector3());
  const startLook = useRef(new Vector3());
  const animTime = useRef(0);
  const [animStarted, setAnimStarted] = useState(false);
  const [calledArrive, setCalledArrive] = useState(false);

  useEffect(() => {
    startPos.current.copy(camera.position);


    startLook.current.copy(new Vector3(0, 0, -5));
    animTime.current = 0;
    setAnimStarted(true);
    setCalledArrive(false);
  }, [phase, camera]);

  useFrame((_, delta) => {
    if (!animStarted) return;
    animTime.current += delta;

    const duration = phase === "interactive" ? 0.5 : 2;
    const t = Math.min(animTime.current / duration, 1);
    const ease = 1 - Math.pow(1 - t, 3);

    const frame = cameraKeyframes[phase];
    camera.position.lerpVectors(startPos.current, frame.pos, ease);
    const currentLook = startLook.current.clone().lerp(frame.target, ease);
    camera.lookAt(currentLook);
    camera.updateProjectionMatrix();

    if (t >= 1 && onArrive && !calledArrive) {
      setCalledArrive(true);
      onArrive();
    }
  });

  return null;
}

function StadiumPitch() {
  return (
    <group>
      {/* Main pitch */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 60]} />
        <meshStandardMaterial color="#1a3a1a" roughness={0.8} metalness={0.1} />
      </mesh>

      {/* Field boundary */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[19, 19.3, 4]} />
        <meshStandardMaterial color="#ffffff" opacity={0.4} transparent />
      </mesh>

      {/* Center line */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[0.2, 60]} />
        <meshStandardMaterial color="#ffffff" opacity={0.3} transparent />
      </mesh>

      {/* Center circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[6, 6.2, 32]} />
        <meshStandardMaterial color="#ffffff" opacity={0.3} transparent />
      </mesh>

      {/* Left penalty area */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-17, 0.01, 0]}>
        <planeGeometry args={[2, 22]} />
        <meshStandardMaterial color="#ffffff" opacity={0.2} transparent />
      </mesh>

      {/* Right penalty area */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[17, 0.01, 0]}>
        <planeGeometry args={[2, 22]} />
        <meshStandardMaterial color="#ffffff" opacity={0.2} transparent />
      </mesh>
    </group>
  );
}

function StadiumStands() {
  return (
    <group>
      {/* Back stand */}
      <mesh position={[0, 4, -30]}>
        <boxGeometry args={[50, 8, 10]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.9} metalness={0.1} />
      </mesh>

      {/* Front stand */}
      <mesh position={[0, 4, 30]}>
        <boxGeometry args={[50, 8, 10]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.9} metalness={0.1} />
      </mesh>

      {/* Left stand */}
      <mesh position={[-25, 4, 0]}>
        <boxGeometry args={[10, 8, 60]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.9} metalness={0.1} />
      </mesh>

      {/* Right stand */}
      <mesh position={[25, 4, 0]}>
        <boxGeometry args={[10, 8, 60]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.9} metalness={0.1} />
      </mesh>

      {/* Corner fills */}
      <mesh position={[-20, 2, -20]}>
        <boxGeometry args={[10, 4, 10]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
      </mesh>
      <mesh position={[20, 2, -20]}>
        <boxGeometry args={[10, 4, 10]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
      </mesh>
      <mesh position={[-20, 2, 20]}>
        <boxGeometry args={[10, 4, 10]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
      </mesh>
      <mesh position={[20, 2, 20]}>
        <boxGeometry args={[10, 4, 10]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
      </mesh>
    </group>
  );
}

function FloodlightTower({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Tower pole */}
      <mesh position={[0, 6, 0]}>
        <cylinderGeometry args={[0.3, 0.4, 12, 8]} />
        <meshStandardMaterial color="#444444" roughness={0.7} metalness={0.8} />
      </mesh>

      {/* Light fixture */}
      <mesh position={[0, 12, 0]}>
        <boxGeometry args={[3, 0.8, 1.5]} />
        <meshStandardMaterial
          color="#ffd700"
          emissive="#ffd700"
          emissiveIntensity={0.3}
          roughness={0.3}
          metalness={0.5}
        />
      </mesh>

      {/* Spotlights */}
      <spotLight
        position={[0, 11, 0]}
        angle={Math.PI / 6}
        penumbra={0.5}
        intensity={30}
        distance={60}
        color="#ffd700"
        castShadow
      />
    </group>
  );
}

function StadiumLights() {
  return (
    <group>
      <FloodlightTower position={[-20, 0, -20]} />
      <FloodlightTower position={[20, 0, -20]} />
      <FloodlightTower position={[-20, 0, 20]} />
      <FloodlightTower position={[20, 0, 20]} />
    </group>
  );
}

function StadiumAtmosphere() {
  return (
    <>
      {/* Ambient light for base illumination */}
      <ambientLight intensity={0.2} color="#1a1a2e" />

      {/* Directional light for moonlight effect */}
      <directionalLight position={[50, 50, 25]} intensity={0.3} color="#4a4a6a" />

      {/* Subtle fog for atmosphere */}
      <fog attach="fog" args={["#0a0a0f", 50, 150]} />
    </>
  );
}

export function StadiumEnvironment({ onReady, onInteractive }: StadiumEnvironmentProps) {
  const [phase, setPhase] = useState<CameraPhase>("tunnel-exit");
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      setReduceMotion(true);
      setPhase("interactive");
      onInteractive?.();
    }
  }, [onInteractive]);

  const handlePhaseComplete = () => {
    const idx = phaseSequence.indexOf(phase);
    if (idx < phaseSequence.length - 1) {
      const next = phaseSequence[idx + 1];
      setPhase(next);
      if (next === "interactive") {
        onInteractive?.();
      }
    }
  };

  const isInteractive = phase === "interactive" || reduceMotion;

  return (
    <Canvas
      shadows
      camera={{ position: [0, 5, -50], fov: 60 }}
      onCreated={onReady}
      className="absolute inset-0"
    >
      <Suspense fallback={null}>
        <CinematicCamera phase={phase} onArrive={reduceMotion ? undefined : handlePhaseComplete} />
        <StadiumAtmosphere />
        <StadiumPitch />
        <StadiumStands />
        <StadiumLights />
        {isInteractive && (
          <OrbitControls
            enablePan={false}
            enableZoom={true}
            enableRotate={true}
            maxPolarAngle={Math.PI / 2.5}
            minDistance={15}
            maxDistance={50}
            target={[0, 0, 0]}
          />
        )}
      </Suspense>
    </Canvas>
  );
}
