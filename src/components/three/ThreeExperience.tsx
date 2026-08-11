"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

interface ThreeExperienceProps {
  onReturn: () => void;
}

export function ThreeExperience({ onReturn }: ThreeExperienceProps) {
  const [cameraMode, setCameraMode] = useState<"orbit" | "firstPerson">("orbit");

  return (
    <div className="relative h-screen w-screen">
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 2, 10], fov: 75 }}
        className="absolute inset-0"
      >
        {/* Lighting */}
        <ambientLight intensity={0.3} />
        <directionalLight position={[10, 10, 5]} intensity={0.5} />
        
        {/* Stadium test geometry */}
        <StadiumTest />
        
        {/* Camera controls */}
        {cameraMode === "orbit" && (
          <OrbitControls 
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            maxPolarAngle={Math.PI / 2}
          />
        )}
      </Canvas>

      {/* React UI Overlay - proves React/3D boundary works */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="flex flex-col items-start justify-between p-6">
          {/* Top left - Title */}
          <div className="pointer-events-auto">
            <h1 className="font-heading text-4xl font-bold text-white drop-shadow-lg">
              3D EXPERIENCE TEST
            </h1>
            <p className="mt-2 text-sm text-white/80">
              Phase 2A — React Three Fiber Feasibility
            </p>
          </div>

          {/* Top right - Camera mode toggle */}
          <div className="pointer-events-auto flex gap-2">
            <Button
              variant={cameraMode === "orbit" ? "default" : "outline"}
              size="sm"
              onClick={() => setCameraMode("orbit")}
            >
              Orbit Camera
            </Button>
            <Button
              variant={cameraMode === "firstPerson" ? "default" : "outline"}
              size="sm"
              onClick={() => setCameraMode("firstPerson")}
            >
              First Person
            </Button>
          </div>

          {/* Bottom - Return button */}
          <div className="pointer-events-auto">
            <Button
              variant="outline"
              size="lg"
              onClick={onReturn}
              className="gap-2 bg-white/10 backdrop-blur-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              Return to V1
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Simple stadium test geometry
 * Demonstrates basic 3D environment without external assets
 */
function StadiumTest() {
  return (
    <group>
      {/* Pitch/Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#1a2e1a" roughness={0.8} />
      </mesh>

      {/* Center circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[5, 5.2, 32]} />
        <meshStandardMaterial color="#ffffff" opacity={0.3} transparent />
      </mesh>

      {/* Center line */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[0.2, 50]} />
        <meshStandardMaterial color="#ffffff" opacity={0.3} transparent />
      </mesh>

      {/* Simple stands - left side */}
      <mesh position={[-15, 2, 0]}>
        <boxGeometry args={[5, 4, 30]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.9} />
      </mesh>

      {/* Simple stands - right side */}
      <mesh position={[15, 2, 0]}>
        <boxGeometry args={[5, 4, 30]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.9} />
      </mesh>

      {/* Simple stands - back */}
      <mesh position={[0, 2, -20]}>
        <boxGeometry args={[40, 4, 5]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.9} />
      </mesh>

      {/* Floodlights - 4 corners */}
      <Floodlight position={[-12, 8, -15]} color="#ffd700" />
      <Floodlight position={[12, 8, -15]} color="#ffd700" />
      <Floodlight position={[-12, 8, 15]} color="#ffd700" />
      <Floodlight position={[12, 8, 15]} color="#ffd700" />
    </group>
  );
}

/**
 * Simple floodlight representation
 */
function Floodlight({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      {/* Light pole */}
      <mesh>
        <cylinderGeometry args={[0.2, 0.2, 3, 8]} />
        <meshStandardMaterial color="#444444" />
      </mesh>
      
      {/* Light fixture */}
      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[1.5, 0.5, 1]} />
        <meshStandardMaterial 
          color={color} 
          emissive={color}
          emissiveIntensity={0.5}
          roughness={0.3}
        />
      </mesh>

      {/* Point light */}
      <pointLight 
        color={color} 
        intensity={20} 
        distance={20} 
        decay={2}
      />
    </group>
  );
}