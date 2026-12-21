"use client";

import { useCallback, useEffect, useMemo, useRef, useState, Suspense, type PointerEvent as ReactPointerEvent } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Sparkles, useGLTF } from "@react-three/drei";
import { CanvasTexture, Color, Group, InstancedMesh, MathUtils, Object3D, SRGBColorSpace, RepeatWrapping, Vector3 } from "three";
import { motion, AnimatePresence } from "framer-motion";
import { Crosshair, RotateCcw, Trophy, Target as GoalIcon } from "lucide-react";
import about from "@/data/about.json";
import projects from "@/data/projects.json";
import skills from "@/data/skills.json";
import experience from "@/data/experience.json";

type Aim = { x: number; y: number };
type ShotResult = "GOAL" | "SAVED" | "WIDE";
type Unlock = { id: string; title: string; subtitle: string; detail: string };
const unlocks: Unlock[] = [
  { id: "about", title: "PLAYER PROFILE", subtitle: "First goal — profile unlocked", detail: "Meet the player behind the game." },
  { id: "skills", title: "PLAYER ATTRIBUTES", subtitle: "Two goals — attributes unlocked", detail: "Technical skills, tools and strengths." },
  { id: "projects", title: "CAREER HIGHLIGHTS", subtitle: "Hat-trick — projects unlocked", detail: "Explore the projects built so far." },
  { id: "experience", title: "CLUB HISTORY", subtitle: "Four goals — experience unlocked", detail: "Education, experience and milestones." },
  { id: "contact", title: "SCOUT CONTACT", subtitle: "Five goals — contact unlocked", detail: "Open a conversation or collaboration." },
];

function Grass() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas"); canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#28633b"; ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 60000; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? "rgba(180,220,145,.10)" : "rgba(0,25,8,.13)";
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 1.4, 1);
      }
      for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? "rgba(180,220,145,.045)" : "rgba(0,25,8,.045)"; ctx.fillRect(i * 64, 0, 64, 512); }
    }
    const map = new CanvasTexture(canvas);
    map.wrapS = RepeatWrapping; map.wrapT = RepeatWrapping; map.repeat.set(4, 4); map.colorSpace = SRGBColorSpace;
    return map;
  }, []);
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, -4]} receiveShadow>
      <planeGeometry args={[34, 48]} />
      <meshStandardMaterial color="#ffffff" roughness={0.96} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} receiveShadow>
      <planeGeometry args={[34, 48]} />
      <meshStandardMaterial map={texture} color="#ffffff" roughness={0.92} />
    </mesh>
    {Array.from({ length: 12 }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-15.5 + i * 2.82, 0.008, -4]}>
      <planeGeometry args={[1.4, 47.8]} />
      <meshBasicMaterial color={i % 2 ? "#367648" : "#245b35"} />
    </mesh>)}
    <PitchLines />
  </group>;
}

function PitchLines() {
  const line = "#e7eee7";
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, -4]}><ringGeometry args={[4.8, 4.88, 72]} /><meshBasicMaterial color={line} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.024, -4]}><planeGeometry args={[0.055, 48]} /><meshBasicMaterial color={line} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, -16.4]}><planeGeometry args={[15, 8]} /><meshBasicMaterial color={line} wireframe /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.026, -14.1]}><planeGeometry args={[7.5, 3.5]} /><meshBasicMaterial color={line} wireframe /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.027, 8]}><ringGeometry args={[0.22, 0.27, 24]} /><meshBasicMaterial color={line} /></mesh>
  </group>;
}

function GoalFrame() {
  return <group position={[0, 0, -19]}>
    <mesh position={[-3.8, 1.35, 0]}><cylinderGeometry args={[0.09, 0.09, 2.7, 12]} /><meshStandardMaterial color="#f5f5ee" metalness={0.65} roughness={0.24} /></mesh>
    <mesh position={[3.8, 1.35, 0]}><cylinderGeometry args={[0.09, 0.09, 2.7, 12]} /><meshStandardMaterial color="#f5f5ee" metalness={0.65} roughness={0.24} /></mesh>
    <mesh position={[0, 2.7, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.09, 0.09, 7.7, 12]} /><meshStandardMaterial color="#f5f5ee" metalness={0.65} roughness={0.24} /></mesh>
    {Array.from({ length: 18 }, (_, i) => <mesh key={i} position={[-3.65 + i * 0.43, 1.3, -1.65]}><cylinderGeometry args={[0.012, 0.012, 2.6, 5]} /><meshBasicMaterial color="#dbe5df" transparent opacity={0.28} /></mesh>)}
    {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0, 0.12 + i * 0.42, -1.65]}><boxGeometry args={[7.5, 0.012, 0.012]} /><meshBasicMaterial color="#dbe5df" transparent opacity={0.28} /></mesh>)}
    <mesh position={[0, 1.35, -1.7]}><boxGeometry args={[7.5, 2.65, 0.04]} /><meshBasicMaterial color="#dce9e3" wireframe transparent opacity={0.18} /></mesh>
  </group>;
}

const KEEPER_MODEL_URL = "https://cdn.mint.gg/owned-artifacts/1b4060c6a0587efb5194fdaf474c7af850d5d1bf084124af9474a0790cc0f8ca";

function GoalkeeperModel() {
  const { scene } = useGLTF(KEEPER_MODEL_URL);
  const model = useMemo(() => scene.clone(true), [scene]);
  return <primitive object={model} scale={1} />;
}

function Goalkeeper() {
  const group = useRef<Group | null>(null);
  useFrame((state) => {
    if (!group.current) return;
    group.current.position.x = Math.sin(state.clock.elapsedTime * 0.72) * 2.15;
    group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.72 + 0.8) * 0.035;
  });
  return <group ref={group} position={[0, 0, -18.1]}>
    <Suspense fallback={<mesh position={[0, 1.2, 0]}><capsuleGeometry args={[0.34, 0.8, 6, 12]} /><meshStandardMaterial color="#16865c" /></mesh>}>
      <GoalkeeperModel />
    </Suspense>
  </group>;
}
function Crowd({ side }: { side: -1 | 1 }) {
  const ref = useRef<InstancedMesh>(null);
  const matrices = useMemo(() => {
    const dummy = new Object3D();
    const items: { matrix: number[]; color: Color }[] = [];
    const palette = ["#e9e6d9", "#d8ad4b", "#3478a8", "#b84a4a", "#233b55", "#6c9c79"];
    for (let row = 0; row < 9; row++) for (let col = 0; col < 52; col++) {
      dummy.position.set(side * (18 + row * 0.78), 2.1 + row * 0.68, -23 + col * 0.88);
      dummy.rotation.set(0, (Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.16);
      dummy.scale.set(0.28, 0.34 + Math.random() * 0.16, 0.22);
      dummy.updateMatrix();
      items.push({ matrix: dummy.matrix.toArray(), color: new Color(palette[Math.floor(Math.random() * palette.length)]) });
    }
    return items;
  }, [side]);
  useEffect(() => {
    if (!ref.current) return;
    const dummy = new Object3D();
    matrices.forEach((item, i) => {
      dummy.matrix.fromArray(item.matrix); ref.current!.setMatrixAt(i, dummy.matrix); ref.current!.setColorAt(i, item.color);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [matrices]);
  return <instancedMesh ref={ref} args={[undefined, undefined, matrices.length]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial roughness={0.9} /></instancedMesh>;
}

function StadiumArchitecture() {
  return <group>
    <mesh position={[0, -0.55, -3]}><boxGeometry args={[70, 1, 62]} /><meshStandardMaterial color="#182126" roughness={0.95} /></mesh>
    {([-1, 1] as const).map((side) => <group key={side}>
      {Array.from({ length: 12 }, (_, row) => <mesh key={row} position={[side * (18.2 + row * 0.72), 1.7 + row * 0.7, -3]}><boxGeometry args={[1.15, 0.65, 49]} /><meshStandardMaterial color={row % 2 ? "#24323b" : "#33434a"} roughness={0.82} /></mesh>)}
      <Crowd side={side} />
      <mesh position={[side * 22, 10.5, -3]} rotation={[0, 0, side * -0.25]}><boxGeometry args={[0.45, 0.4, 55]} /><meshStandardMaterial color="#87949a" metalness={0.8} /></mesh>
    </group>)}
    {[-1, 1].map((side) => [-1, 1].map((end) => <group key={side + ":" + end} position={[side * 23, 0, end * 25]}>
      <mesh position={[0, 9, 0]}><cylinderGeometry args={[0.12, 0.2, 18, 10]} /><meshStandardMaterial color="#7b858a" metalness={0.85} /></mesh>
      <mesh position={[0, 18, 0]}><boxGeometry args={[6, 0.7, 1.2]} /><meshStandardMaterial color="#f3f6ff" emissive="#c7ddff" emissiveIntensity={5} /></mesh>
      <pointLight position={[0, 17, 0]} intensity={180} distance={48} color="#d7e8ff" />
    </group>))}
    <mesh position={[0, 17, -2]}><torusGeometry args={[28, 0.55, 8, 80, Math.PI]} rotation={[0, 0, Math.PI]} /><meshStandardMaterial color="#3a454a" metalness={0.8} roughness={0.3} /></mesh>
    <mesh position={[0, 12, -28]}><boxGeometry args={[55, 0.4, 2]} /><meshStandardMaterial color="#11191e" metalness={0.4} /></mesh>
    <mesh position={[0, 12.4, -27]}><boxGeometry args={[48, 0.16, 0.1]} /><meshStandardMaterial color="#d4a83d" emissive="#d4a83d" emissiveIntensity={1.2} /></mesh>
    <mesh position={[0, 14.2, -3]}><boxGeometry args={[58, 0.35, 54]} /><meshStandardMaterial color="#202a30" metalness={0.78} roughness={0.34} /></mesh>
    <mesh position={[0, 14.02, -3]}><boxGeometry args={[54, 0.08, 50]} /><meshStandardMaterial color="#0a1218" metalness={0.5} /></mesh>
    {[-1, 1].map((side) => <group key={side}>
      <mesh position={[side * 18.2, 8.1, -3]}><boxGeometry args={[0.22, 0.18, 50]} /><meshStandardMaterial color="#e6b84f" emissive="#c38b2b" emissiveIntensity={1.5} /></mesh>
      <mesh position={[side * 18.2, 8.45, -3]}><boxGeometry args={[0.18, 0.12, 50]} /><meshStandardMaterial color="#dce6ea" metalness={0.85} /></mesh>
      <mesh position={[side * 22.8, 12.8, -3]} rotation={[0, 0, side * -0.22]}><boxGeometry args={[0.45, 0.45, 54]} /><meshStandardMaterial color="#56636a" metalness={0.85} /></mesh>
    </group>)}
    {Array.from({ length: 8 }, (_, i) => <group key={i} position={[-24.5 + i * 7, 13.95, -3]}>
      <mesh><boxGeometry args={[0.12, 0.12, 0.12]} /><meshStandardMaterial color="#dce7ed" metalness={0.9} /></mesh>
      <pointLight position={[0, -1, 0]} intensity={18} distance={16} color="#d7e8ff" />
    </group>)}
  </group>;
}

function Football({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return <group position={position} rotation={[rotation, 0, 0]}>
    <mesh castShadow><icosahedronGeometry args={[0.36, 2]} /><meshStandardMaterial color="#f5f4ed" roughness={0.46} /></mesh>
    {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[Math.sin(i * 1.256) * 0.25, Math.cos(i * 1.256) * 0.22, 0.2]} rotation={[0, 0, i * 1.256]}><circleGeometry args={[0.095, 5]} /><meshStandardMaterial color="#171a1b" roughness={0.6} /></mesh>)}
  </group>;
}

function Ball({ shotToken, aim, onResolved }: { shotToken: number; aim: Aim; onResolved: (result: ShotResult) => void }) {
  const ref = useRef<Group | null>(null);
  const velocity = useRef(new Vector3());
  const active = useRef(false);
  const resolved = useRef(false);
  const aimRef = useRef(aim);
  aimRef.current = aim;
  useEffect(() => {
    if (shotToken === 0 || !ref.current) return;
    ref.current.position.set(0, 0.38, 7.5);
    velocity.current.set(aimRef.current.x * 7.8, 5.6 + aimRef.current.y * 4.1, -23.5);
    active.current = true; resolved.current = false;
  }, [shotToken]);
  useFrame((state, delta) => {
    if (!ref.current || !active.current) return;
    const dt = Math.min(delta, 0.035);
    velocity.current.y -= 9.8 * dt;
    ref.current.position.addScaledVector(velocity.current, dt);
    ref.current.rotation.x += dt * 9;
    ref.current.rotation.z += dt * 5;
    if (ref.current.position.z <= -19 && !resolved.current) {
      resolved.current = true; active.current = false;
      const x = ref.current.position.x, y = ref.current.position.y;
      const keeperX = Math.sin(state.clock.elapsedTime * 0.72) * 2.15;
      const onTarget = Math.abs(x) < 3.65 && y > 0.25 && y < 2.65;
      const saved = onTarget && Math.abs(x - keeperX) < 1.1 && y < 2.25;
      onResolved(saved ? "SAVED" : onTarget ? "GOAL" : "WIDE");
      ref.current.position.set(0, 0.38, 7.5);
    }
    if (ref.current.position.y < 0.38 && ref.current.position.z > -19) {
      ref.current.position.y = 0.38; velocity.current.y *= -0.38; velocity.current.x *= 0.8; velocity.current.z *= 0.82;
    }
  });
  return <group ref={ref} position={[0, 0.38, 7.5]}><Football position={[0, 0, 0]} /></group>;
}

const PLAYER_MODEL_URL = "https://cdn.mint.gg/owned-artifacts/f8e3a85c67d0aeec016a7f5951b5f1f8b0e2f8665fe1ca0ecccb8a28505b272c";

function PlayerModel() {
  const { scene } = useGLTF(PLAYER_MODEL_URL);
  const model = useMemo(() => scene.clone(true), [scene]);
  return <primitive object={model} scale={1} rotation={[0, Math.PI, 0]} />;
}

function Player() {
  return <group position={[0, 0, 10.2]}>
    <Suspense fallback={<group><mesh position={[0, 1.3, 0]}><capsuleGeometry args={[0.34, 0.72, 6, 12]} /><meshStandardMaterial color="#e9edf1" /></mesh><mesh position={[0, 2.05, 0]}><sphereGeometry args={[0.25, 18, 16]} /><meshStandardMaterial color="#b77b52" /></mesh></group>}>
      <PlayerModel />
    </Suspense>
  </group>;
}

function LockerRoomSet() {
  return <group position={[0, 0, 50]}>
    <mesh position={[0, -0.2, 0]}><boxGeometry args={[22, 0.4, 17]} /><meshStandardMaterial color="#202a30" roughness={0.9} /></mesh>
    <mesh position={[0, 3.1, -8.4]}><boxGeometry args={[22, 6.2, 0.35]} /><meshStandardMaterial color="#27343a" roughness={0.88} /></mesh>
    <mesh position={[-10.8, 3.1, 0]}><boxGeometry args={[0.35, 6.2, 17]} /><meshStandardMaterial color="#1d282e" /></mesh>
    <mesh position={[10.8, 3.1, 0]}><boxGeometry args={[0.35, 6.2, 17]} /><meshStandardMaterial color="#1d282e" /></mesh>
    <mesh position={[0, 6.2, 0]}><boxGeometry args={[22, 0.25, 17]} /><meshStandardMaterial color="#1b252b" /></mesh>
    <mesh position={[0, 5.8, -8.3]}><boxGeometry args={[22, 0.3, 0.3]} /><meshStandardMaterial color="#46545b" metalness={0.55} /></mesh>
    {Array.from({ length: 9 }, (_, i) => <group key={i} position={[-8 + i * 2, 0, -7.7]}>
      <mesh position={[0, 1.65, 0]}><boxGeometry args={[1.65, 3.3, 0.32]} /><meshStandardMaterial color="#26333b" metalness={0.6} roughness={0.34} /></mesh>
      <mesh position={[0, 1.65, 0.19]}><boxGeometry args={[1.46, 3.08, 0.04]} /><meshStandardMaterial color="#101a20" /></mesh>
      <mesh position={[0, 2.05, 0.23]}><boxGeometry args={[0.62, 0.9, 0.06]} /><meshStandardMaterial color={["#f4f0e6", "#24558a", "#b52f3c"][i % 3]} roughness={0.82} /></mesh>
      <mesh position={[0, 2.55, 0.24]}><boxGeometry args={[0.24, 0.18, 0.07]} /><meshStandardMaterial color={["#f4f0e6", "#24558a", "#b52f3c"][i % 3]} /></mesh>
      <mesh position={[0.62, 1.5, 0.24]}><sphereGeometry args={[0.045, 10, 8]} /><meshStandardMaterial color="#d5b76c" metalness={0.85} /></mesh>
      <mesh position={[0, 3.1, 0.23]}><boxGeometry args={[0.45, 0.08, 0.05]} /><meshStandardMaterial color="#a9b3b6" metalness={0.8} /></mesh>
    </group>)}
    <mesh position={[0, 0.65, -2.5]}><boxGeometry args={[14, 0.45, 1.3]} /><meshStandardMaterial color="#795033" roughness={0.7} /></mesh>
    <mesh position={[0, 0.3, -2.5]}><boxGeometry args={[13.5, 0.3, 1]} /><meshStandardMaterial color="#303b40" metalness={0.65} /></mesh>
    <mesh position={[0, 4.5, -8.05]}><boxGeometry args={[7, 1.1, 0.08]} /><meshStandardMaterial color="#10191e" /></mesh>
    <mesh position={[0, 4.5, -7.98]}><boxGeometry args={[6.7, 0.8, 0.04]} /><meshStandardMaterial color="#d6b45e" emissive="#a27b2e" emissiveIntensity={0.4} /></mesh>
    <pointLight position={[-6, 4.5, 1]} intensity={42} distance={18} color="#d7eaff" />
    <pointLight position={[6, 4.5, 1]} intensity={34} distance={18} color="#ffdfb3" />
  </group>;
}

function TrophyRoomSet() {
  return <group position={[0, 0, 10]}>
    <mesh position={[0, -0.2, 0]}><boxGeometry args={[24, 0.4, 18]} /><meshStandardMaterial color="#252a2d" roughness={0.3} /></mesh>
    <mesh position={[0, 6, -8.7]}><boxGeometry args={[24, 6, 0.3]} /><meshStandardMaterial color="#171e24" /></mesh>
    {[-8, -4, 0, 4, 8].map((x, i) => <group key={x} position={[x, 0, -7.7]}>
      <mesh position={[0, 2.5, 0]}><boxGeometry args={[3.1, 4.6, 0.14]} /><meshStandardMaterial color="#a9c0c5" metalness={0.85} roughness={0.15} transparent opacity={0.2} /></mesh>
      <mesh position={[0, 0.7, 0.25]}><boxGeometry args={[2.8, 0.18, 0.8]} /><meshStandardMaterial color="#75502f" roughness={0.45} /></mesh>
      <mesh position={[0, 1.05, 0.25]}><cylinderGeometry args={[0.1, 0.2, 0.9, 20]} /><meshStandardMaterial color={i % 2 ? "#d8e1e6" : "#d7ad4e"} metalness={0.9} roughness={0.16} /></mesh>
      <mesh position={[0, 1.65, 0.25]}><sphereGeometry args={[0.42, 24, 20]} /><meshStandardMaterial color={i % 2 ? "#d8e1e6" : "#d7ad4e"} metalness={0.92} roughness={0.14} /></mesh>
      <mesh position={[0, 2.05, 0.25]}><torusGeometry args={[0.35, 0.07, 12, 24]} /><meshStandardMaterial color={i % 2 ? "#d8e1e6" : "#d7ad4e"} metalness={0.92} /></mesh>
      <pointLight position={[0, 4.5, 1]} intensity={12} distance={6} color="#ffe2a2" />
    </group>)}
    <pointLight position={[0, 5.5, 0]} intensity={48} distance={25} color="#ffe2a2" />
  </group>;
}

function GameCamera({ stage }: { stage: "locker-room" | "trophy-room" | "stadium" }) {
  const { camera } = useThree();
  useFrame((_, delta) => {
    const destination = stage === "locker-room" ? new Vector3(0, 5.2, 72) : stage === "trophy-room" ? new Vector3(0, 5.2, 34) : new Vector3(0, 8, 28);
    const target = stage === "locker-room" ? new Vector3(0, 2, 49) : stage === "trophy-room" ? new Vector3(0, 2, 9) : new Vector3(0, 2, -15);
    camera.position.lerp(destination, 1 - Math.exp(-delta * 1.8));
    camera.lookAt(target);
  });
  return null;
}

function GameWorld({ aim, shotToken, onResolved, stage }: { aim: Aim; shotToken: number; onResolved: (result: ShotResult) => void; stage: "locker-room" | "trophy-room" | "stadium" }) {
  return <>
    <color attach="background" args={["#07111a"]} />
    <fog attach="fog" args={["#07111a", 65, 130]} />
    <GameCamera stage={stage} />
    <LockerRoomSet />
    <TrophyRoomSet />
    <ambientLight intensity={0.6} color="#d4e1ea" />
    <hemisphereLight args={["#d6e8ff", "#17291c", 0.8]} />
    <directionalLight position={[-12, 22, 12]} intensity={2.2} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
    <StadiumArchitecture />
    <Grass />
    <GoalFrame />
    <Goalkeeper />
    <Player />
    <Ball shotToken={shotToken} aim={aim} onResolved={onResolved} />
    <Sparkles count={90} scale={[34, 18, 50]} size={1.4} speed={0.18} opacity={0.18} />
    <Environment preset="night" background={false} />
  </>;
}

function UnlockCard({ unlock, onClose }: { unlock: Unlock; onClose: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const content = unlock.id === "about" ? about : unlock.id === "projects" ? projects : unlock.id === "skills" ? skills : unlock.id === "experience" ? experience : null;
  return <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] grid place-items-center bg-black/80 p-4 backdrop-blur-md">
    <motion.div initial={{ y: 32, scale: 0.94 }} animate={{ y: 0, scale: 1 }} className="w-full max-w-xl rounded-2xl border border-amber-300/35 bg-[#101a20] p-6 text-white shadow-[0_25px_100px_rgba(0,0,0,.65)]">
      <div className="flex items-center gap-3 text-amber-300"><Trophy size={24} /><span className="text-xs font-black tracking-[.28em]">NEW REWARD UNLOCKED</span></div>
      <h2 className="mt-4 text-2xl font-black tracking-wide">{unlock.title}</h2>
      <p className="mt-1 text-sm text-emerald-200">{unlock.subtitle}</p>
      <p className="mt-4 text-sm text-white/70">{unlock.detail}</p>
      <button onClick={() => setExpanded(!expanded)} className="mt-5 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-left text-sm font-semibold hover:bg-white/10">{expanded ? "Hide details" : "View unlocked information"} <span className="float-right">⌄</span></button>
      {expanded && <div className="mt-3 max-h-52 overflow-auto rounded-xl bg-black/25 p-4 text-sm text-white/80">
        {unlock.id === "about" && <><p className="text-lg font-bold">{about.name}</p><p className="mt-1">{about.role}</p><p className="mt-3">{about.bio}</p></>}
        {unlock.id === "projects" && Array.isArray(content) && projects.map((item: (typeof projects)[number]) => <div key={item.id} className="mb-3 border-b border-white/10 pb-3"><b>{item.title}</b><p className="mt-1 text-white/60">{item.description}</p></div>)}
        {unlock.id === "skills" && Array.isArray(content) && <div className="flex flex-wrap gap-2">{skills.map((item: (typeof skills)[number]) => <span key={item.id} className="rounded-lg border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-xs">{item.name}</span>)}</div>}
        {unlock.id === "experience" && <pre className="whitespace-pre-wrap">{JSON.stringify(content, null, 2)}</pre>}
        {unlock.id === "contact" && <p>Connect with Atharva: <a className="text-emerald-300 underline" href={`mailto:${about.email}`}>{about.email}</a></p>}
      </div>}
      <button onClick={onClose} className="mt-5 w-full rounded-xl bg-emerald-400 px-4 py-3 text-sm font-black uppercase tracking-wider text-black hover:bg-emerald-300">Back to the pitch</button>
    </motion.div>
  </motion.div>;
}

export function FootballCareerGame() {
  const [stage, setStage] = useState<"locker-room" | "trophy-room" | "stadium">("locker-room");
  const [aim, setAim] = useState<Aim>({ x: 0, y: 0.2 });
  const [shotToken, setShotToken] = useState(0);
  const [goals, setGoals] = useState(0);
  const [shots, setShots] = useState(0);
  const [result, setResult] = useState<ShotResult | null>(null);
  const [activeUnlock, setActiveUnlock] = useState<Unlock | null>(null);
  const [unlocked, setUnlocked] = useState<string[]>([]);
  const [gameStarted, setGameStarted] = useState(false);
  const [pointer, setPointer] = useState({ x: 50, y: 43 });
  const resolved = useCallback((value: ShotResult) => {
    setResult(value);
    setShots((n) => n + 1);
    if (value === "GOAL") {
      const next = goals + 1;
      setGoals(next);
      const reward = unlocks[next - 1];
      if (reward && !unlocked.includes(reward.id)) {
        setUnlocked([...unlocked, reward.id]);
        setActiveUnlock(reward);
      }
    }
  }, [goals, unlocked]);
  const shoot = useCallback(() => {
    if (!gameStarted) setGameStarted(true);
    if (shots >= 5 || (result === null && shotToken > shots)) return;
    setResult(null);
    setShotToken((n) => n + 1);
  }, [gameStarted, shots, result, shotToken]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!gameStarted || stage !== "stadium") return;
      if (event.key === "ArrowLeft") setAim((a) => ({ ...a, x: Math.max(-1, a.x - 0.08) }));
      if (event.key === "ArrowRight") setAim((a) => ({ ...a, x: Math.min(1, a.x + 0.08) }));
      if (event.key === "ArrowUp") setAim((a) => ({ ...a, y: Math.min(1, a.y + 0.08) }));
      if (event.key === "ArrowDown") setAim((a) => ({ ...a, y: Math.max(-0.9, a.y - 0.08) }));
      if (event.code === "Space") { event.preventDefault(); shoot(); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [gameStarted, stage, shoot]);
  const reset = () => { setGoals(0); setShots(0); setShotToken(0); setResult(null); setUnlocked([]); setActiveUnlock(null); setGameStarted(false); };
  const handlePointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.clientY > window.innerHeight * 0.78) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = MathUtils.clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const y = MathUtils.clamp((e.clientY - rect.top) / rect.height, 0, 1);
    setPointer({ x: x * 100, y: y * 100 });
    setAim({ x: (x - 0.5) * 1.65, y: (0.52 - y) * 1.45 });
  };
  return <div className="relative h-dvh min-h-[620px] w-full overflow-hidden bg-[#07111a] text-white">
    <Canvas shadows dpr={[1, 1.7]} camera={{ position: [0, 5.6, 20], fov: 49 }} gl={{ antialias: true, powerPreference: "high-performance" }}>
      <GameWorld aim={aim} shotToken={shotToken} onResolved={resolved} stage={stage} />
    </Canvas>
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/55" />
    <div className="pointer-events-none absolute bottom-2 right-4 z-10 text-[9px] tracking-wide text-white/35">3D footballer model: Mint CC0 library</div>
    <header className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between border-b border-white/10 bg-black/35 px-4 py-3 backdrop-blur-md sm:px-7">
      <div><p className="text-[9px] font-black tracking-[.35em] text-emerald-300">CAREER MODE · PENALTY CHALLENGE</p><h1 className="mt-1 text-sm font-black tracking-wider sm:text-lg">ATHARVA FC <span className="text-white/35">/</span> THE ROAD TO GLORY</h1></div>
      <div className="flex items-center gap-3"><div className="text-right"><p className="text-[9px] tracking-[.2em] text-white/45">GOALS</p><p className="font-mono text-2xl font-black text-amber-300">{String(goals).padStart(2, "0")}<span className="text-sm text-white/40"> / 05</span></p></div></div>
    </header>
    <div className="absolute left-4 top-24 z-20 rounded-xl border border-white/10 bg-black/35 px-4 py-3 backdrop-blur-md sm:left-7"><p className="text-[9px] tracking-[.22em] text-white/45">MATCHDAY 01</p><p className="mt-1 text-xs font-bold">ATHARVA FC <span className="px-2 text-white/35">VS</span> THE KEEPER</p><p className="mt-2 text-[10px] text-emerald-200">SHOTS {shots}/5 · {5 - shots} REMAINING</p></div>
    <div className="absolute right-4 top-24 z-20 hidden rounded-xl border border-white/10 bg-black/35 px-4 py-3 text-right backdrop-blur-md sm:block"><p className="text-[9px] tracking-[.22em] text-white/45">CAREER REWARDS</p><p className="mt-1 text-xs font-bold">{unlocked.length} / 5 UNLOCKED</p><div className="mt-2 flex gap-1">{unlocks.map((item) => <span key={item.id} title={item.title} className={`h-2 w-6 rounded-full ${unlocked.includes(item.id) ? "bg-amber-300" : "bg-white/15"}`} />)}</div></div>
    {!gameStarted && <div className="absolute inset-0 z-30 grid place-items-center bg-black/25 p-6">
      <motion.div key={stage} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} className="max-w-lg text-center">
        <p className="text-[10px] font-black tracking-[.4em] text-emerald-300">{stage === "locker-room" ? "CHAPTER 01 · THE HOME DRESSING ROOM" : stage === "trophy-room" ? "CHAPTER 02 · THE HALL OF HONOUR" : "CHAPTER 03 · MATCHDAY UNDER THE LIGHTS"}</p>
        <h2 className="mt-4 text-4xl font-black uppercase leading-[.98] sm:text-6xl">{stage === "locker-room" ? <>The work<br/><span className="text-amber-300">starts here.</span></> : stage === "trophy-room" ? <>Every win<br/><span className="text-amber-300">leaves a mark.</span></> : <>One shot.<br/><span className="text-amber-300">One legacy.</span></>}</h2>
        <p className="mx-auto mt-5 max-w-sm text-sm leading-6 text-white/75">{stage === "locker-room" ? "Step into the changing room. This is where preparation becomes performance." : stage === "trophy-room" ? "Walk past the silverware and memories. Your own career story is waiting on the pitch." : "Take five penalties. Score goals to unlock the player profile, skills, projects, career history and contact details. Aim with your mouse or touch, then shoot."}</p>
        <button onClick={() => { if (stage === "locker-room") setStage("trophy-room"); else if (stage === "trophy-room") setStage("stadium"); else setGameStarted(true); }} className="mt-7 rounded-xl bg-emerald-400 px-8 py-4 text-sm font-black tracking-[.16em] text-black shadow-[0_0_45px_rgba(52,211,153,.25)] hover:bg-emerald-300">{stage === "locker-room" ? "ENTER THE TROPHY TUNNEL" : stage === "trophy-room" ? "WALK OUT TO THE PITCH" : "KICK OFF"} <span className="ml-2">→</span></button>
      </motion.div>
    </div>}
    {gameStarted && stage === "stadium" && <div className="absolute inset-0 z-10" onPointerMove={handlePointer} onPointerDown={handlePointer} style={{ touchAction: "none" }}>
      <div className="pointer-events-none absolute left-1/2 top-[43%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${pointer.x}%`, top: `${pointer.y}%` }}><Crosshair size={32} className="text-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,.9)]" /></div>
      <div className="pointer-events-auto absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3">
        <p className="rounded-full border border-white/15 bg-black/45 px-4 py-2 text-[10px] font-bold tracking-[.2em] text-white/75 backdrop-blur-md">AIM AT THE GOAL · TAP / CLICK TO POSITION</p>
        <button onClick={shoot} disabled={shots >= 5 || (shotToken > shots && result === null)} className="rounded-full border-4 border-white/30 bg-gradient-to-b from-amber-300 to-amber-500 px-12 py-4 text-lg font-black tracking-[.18em] text-black shadow-[0_8px_35px_rgba(245,158,11,.4)] transition hover:scale-105 disabled:opacity-40">SHOOT</button>
      </div>
    </div>}
    <AnimatePresence>{result && <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute bottom-28 left-1/2 z-30 -translate-x-1/2 rounded-2xl border border-white/20 bg-black/65 px-8 py-4 text-center backdrop-blur-xl"><p className={`text-3xl font-black tracking-[.2em] ${result === "GOAL" ? "text-emerald-300" : result === "SAVED" ? "text-amber-300" : "text-white"}`}>{result === "GOAL" ? "GOOOOOAL!" : result === "SAVED" ? "WHAT A SAVE!" : "OFF TARGET!"}</p><p className="mt-1 text-xs text-white/60">{result === "GOAL" ? "A new chapter of the portfolio has been unlocked." : "Reset your aim and take the next shot."}</p>{shots >= 5 && <button onClick={reset} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-xs font-bold"><RotateCcw size={14}/> PLAY AGAIN</button>}</motion.div>}</AnimatePresence>
    {shots >= 5 && !result && <div className="absolute bottom-8 left-1/2 z-30 -translate-x-1/2"><button onClick={reset} className="rounded-xl bg-white px-6 py-3 text-sm font-black text-black">PLAY AGAIN</button></div>}
    <footer className="absolute bottom-4 left-4 z-20 hidden items-center gap-2 text-[9px] tracking-[.2em] text-white/35 sm:flex"><GoalIcon size={13}/> PENALTY SHOOTOUT <span>·</span> SCORE TO UNLOCK THE PORTFOLIO</footer>
    <AnimatePresence>{activeUnlock && <UnlockCard unlock={activeUnlock} onClose={() => setActiveUnlock(null)} />}</AnimatePresence>
  </div>;
}

