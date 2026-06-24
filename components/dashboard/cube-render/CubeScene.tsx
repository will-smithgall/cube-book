"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { TrackballControls } from "@react-three/drei";
import * as THREE from "three";

const COLORS: Record<string, string> = {
  U: "#FFFFFF",
  D: "#FFD500",
  F: "#009E60",
  B: "#0051BA",
  R: "#C41E3A",
  L: "#FF5800",
};

interface MoveData {
  axis: "x" | "y" | "z";
  direction: number;
  layer: number;
}

const MOVES: Record<string, MoveData> = {
  R: { axis: "x", direction: -1, layer: 1 },
  L: { axis: "x", direction: 1, layer: -1 },
  U: { axis: "y", direction: -1, layer: 1 },
  D: { axis: "y", direction: 1, layer: -1 },
  F: { axis: "z", direction: -1, layer: 1 },
  B: { axis: "z", direction: 1, layer: -1 },
};

function parseMove(move: string): { face: string; turns: number } {
  const face = move[0];
  let turns = 1;
  if (move.includes("'")) turns = -1;
  if (move.includes("2")) turns = 2;
  return { face, turns };
}

function Sticker({
  position,
  rotation,
  color,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[0.85, 0.85]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

function Cubie({ position }: { position: [number, number, number] }) {
  const [x, y, z] = position;

  return (
    <group>
      <mesh>
        <boxGeometry args={[0.95, 0.95, 0.95]} />
        <meshStandardMaterial color="#111111" />
      </mesh>
      {x === 1 && <Sticker position={[0.48, 0, 0]} rotation={[0, Math.PI / 2, 0]} color={COLORS.R} />}
      {x === -1 && <Sticker position={[-0.48, 0, 0]} rotation={[0, -Math.PI / 2, 0]} color={COLORS.L} />}
      {y === 1 && <Sticker position={[0, 0.48, 0]} rotation={[-Math.PI / 2, 0, 0]} color={COLORS.U} />}
      {y === -1 && <Sticker position={[0, -0.48, 0]} rotation={[Math.PI / 2, 0, 0]} color={COLORS.D} />}
      {z === 1 && <Sticker position={[0, 0, 0.48]} rotation={[0, 0, 0]} color={COLORS.F} />}
      {z === -1 && <Sticker position={[0, 0, -0.48]} rotation={[0, Math.PI, 0]} color={COLORS.B} />}
    </group>
  );
}

function RubiksCube({ moves }: { moves: string[] }) {
  const cubieGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const pivotRef = useRef<THREE.Group>(null);
  const [moveQueue, setMoveQueue] = useState<string[]>([]);
  const animating = useRef(false);
  const animAngle = useRef(0);
  const targetAngle = useRef(0);
  const currentMoveData = useRef<MoveData | null>(null);
  const activeCubies = useRef<THREE.Group[]>([]);
  const [phase, setPhase] = useState<"idle" | "scramble" | "orbit" | "solve">("idle");

  const positions: [number, number, number][] = [];
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (x !== 0 || y !== 0 || z !== 0) positions.push([x, y, z]);

  const getLayerCubies = useCallback((axis: "x" | "y" | "z", layer: number) => {
    const cubies: THREE.Group[] = [];
    cubieGroupRefs.current.forEach((group) => {
      if (!group) return;
      const pos = new THREE.Vector3();
      group.getWorldPosition(pos);
      const coord = Math.round(pos[axis]);
      if (coord === layer) cubies.push(group);
    });
    return cubies;
  }, []);

  const startNextMove = useCallback(() => {
    if (animating.current) return;

    if (moveQueue.length === 0) {
      if (phase === "scramble") {
        setPhase("orbit");
        setTimeout(() => setPhase("solve"), 4000);
      } else if (phase === "solve") {
        setPhase("idle");
        setTimeout(() => setPhase("scramble"), 2000);
      }
      return;
    }

    const move = moveQueue[0];
    setMoveQueue((q) => q.slice(1));

    const { face, turns } = parseMove(move);
    const md = MOVES[face];
    if (!md) return;

    const cubies = getLayerCubies(md.axis, md.layer);
    if (cubies.length === 0) return;

    // Parent cubies under pivot
    const pivot = pivotRef.current!;
    pivot.rotation.set(0, 0, 0);
    cubies.forEach((c) => pivot.attach(c));

    currentMoveData.current = md;
    activeCubies.current = cubies;
    targetAngle.current = (Math.PI / 2) * turns * md.direction;
    animAngle.current = 0;
    animating.current = true;
  }, [moveQueue, phase, getLayerCubies]);

  useFrame((_, delta) => {
    if (!animating.current || !currentMoveData.current || !pivotRef.current) return;

    const speed = 6;
    const step = speed * delta;
    const remaining = targetAngle.current - animAngle.current;

    if (Math.abs(remaining) <= step) {
      // Snap
      pivotRef.current.rotation[currentMoveData.current.axis] = targetAngle.current;

      // Reparent cubies back to scene
      const scene = pivotRef.current.parent!;
      activeCubies.current.forEach((c) => scene.attach(c));
      activeCubies.current = [];
      animating.current = false;
      currentMoveData.current = null;
    } else {
      animAngle.current += Math.sign(remaining) * step;
      pivotRef.current.rotation[currentMoveData.current.axis] = animAngle.current;
    }
  });

  // When animation finishes, trigger next
  useFrame(() => {
    if (!animating.current && moveQueue.length > 0) {
      startNextMove();
    }
  });

  // Set up move queue based on phase
  useEffect(() => {
    if (phase === "scramble" && moves.length > 0) {
      setMoveQueue([...moves]);
    } else if (phase === "solve" && moves.length > 0) {
      // Reverse: invert each move and reverse order
      const reversed = [...moves].reverse().map((m) => {
        if (m.includes("'")) return m.replace("'", "");
        if (m.includes("2")) return m;
        return m + "'";
      });
      setMoveQueue(reversed);
    }
  }, [phase, moves]);

  // Start scrambling on mount
  useEffect(() => {
    if (moves.length > 0) {
      setPhase("scramble");
    }
  }, []);

  return (
    <>
      <group ref={pivotRef} />
      {positions.map((pos, i) => (
        <group
          key={i}
          ref={(el) => {
            cubieGroupRefs.current[i] = el;
          }}
          position={pos}
        >
          <Cubie position={pos} />
        </group>
      ))}
    </>
  );
}

function CameraReset({ resetKey }: { resetKey: string }) {
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  }, [resetKey]);

  return <TrackballControls ref={controlsRef} noZoom noPan rotateSpeed={0.6} dynamicDampingFactor={0.05} />;
}

function SwayingCube({ moves, cubeKey }: { moves: string[]; cubeKey: string }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 0.15;
    groupRef.current.rotation.y = Math.sin(t) * 0.3;
    groupRef.current.rotation.x = Math.sin(t * 0.7) * 0.1;
  });

  return (
    <group ref={groupRef}>
      <RubiksCube key={cubeKey} moves={moves} />
    </group>
  );
}

export default function CubeScene({ moves }: { moves: string[] }) {
  const key = moves.join(" ");

  return (
    <div className="h-full w-full">
      <Canvas camera={{ position: [0, 4, 6], fov: 40 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} />
        <SwayingCube moves={moves} cubeKey={key} />
        <CameraReset resetKey={key} />
      </Canvas>
    </div>
  );
}
