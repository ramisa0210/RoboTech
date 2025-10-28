'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, Text } from "@react-three/drei";
import useSound from "use-sound";

// -------------------------------
// Types & constants
// -------------------------------

type PlayerId = 0 | 1;

type Player = {
  id: PlayerId;
  name: string;
  color: string;
  position: THREE.Vector3;
  hp: number;
};

type Shot = {
  active: boolean;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  owner: PlayerId | null;
  age: number;
};

type Aim = {
  angleDeg: number; // 10-80
  power: number; // 0.15-1.0
};

const WORLD = {
  terrainWidth: 60,
  terrainDepth: 40,
  terrainHeight: 10,
  robotRadius: 1.25,
  playerY: 2.8,
  baseDamage: 34,
  // Water physics
  gravity: -9.8,          // base gravity
  buoyancy: 6.2,          // upward force in water
  dragLinear: 0.7,        // linear drag factor
  dragQuadratic: 0.12,    // quadratic drag factor
  currentMax: 3.5,        // horizontal current strength |m/s|
  currentOsc: 0.25,       // slow oscillation for current
};

const CAMERA = {
  defaultPos: new THREE.Vector3(0, 18, 40),
  defaultLook: new THREE.Vector3(0, 6, 0),
};

const UI = {
  angleRate: 60,   // deg/s
  powerRate: 0.6,  // per second
};

const KEY = {
  left: ["ArrowLeft", "a", "A"],
  right: ["ArrowRight", "d", "D"],
  up: ["ArrowUp", "w", "W"],
  down: ["ArrowDown", "s", "S"],
  fire: [" ", "Enter"],
  reset: ["r", "R"],
};

// -------------------------------
// Utilities
// -------------------------------

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function circleHitXZ(p: THREE.Vector3, c: THREE.Vector3, r: number) {
  const dx = p.x - c.x;
  const dz = p.z - c.z;
  return dx * dx + dz * dz <= r * r;
}

function terrainHeightAt(x: number, z: number) {
  // Gentle seabed terraces
  const base = 0.5 * Math.sin(x * 0.12) + 0.4 * Math.cos(z * 0.18);
  const terraced = Math.round(base * 5) / 5;
  return Math.max(0, terraced * 2.2);
}

function useKeys() {
  const [keys, setKeys] = useState<Record<string, boolean>>({});
  useEffect(() => {
    const down = (e: KeyboardEvent) => setKeys(k => ({ ...k, [e.key]: true }));
    const up = (e: KeyboardEvent) => setKeys(k => ({ ...k, [e.key]: false }));
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);
  const pressed = React.useCallback((list: string[] | string) => {
    if (typeof list === "string") return !!keys[list];
    return list.some(k => keys[k]);
  }, [keys]);
  return { pressed };
}

// -------------------------------
// Main game scene
// -------------------------------

function GameScene() {
  const { pressed } = useKeys();

  // Sound: defer ambient until first user interaction to satisfy autoplay policies
  const [audioReady, setAudioReady] = useState(false);
  const [playLaunch] = useSound("/sounds/launch.mp3", { volume: 0.6, soundEnabled: audioReady });
  const [playImpact] = useSound("/sounds/impact.mp3", { volume: 0.7, soundEnabled: audioReady });
  const [playHit] = useSound("/sounds/hit.mp3", { volume: 0.8, soundEnabled: audioReady });
  const [playAmbient] = useSound("/sounds/ambient.mp3", { volume: 0.25, loop: true, soundEnabled: audioReady });

  useEffect(() => {
    if (!audioReady) return;
    playAmbient();
  }, [audioReady, playAmbient]);

  // First interaction handler (key/touch/click)
  useEffect(() => {
    const unlock = () => setAudioReady(true);
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const [players, setPlayers] = useState<Player[]>(() => [
    { id: 0, name: "Jaguar Diver", color: "#ff8c69", position: new THREE.Vector3(-18, WORLD.playerY, -5), hp: 100 },
    { id: 1, name: "Quetzal Diver", color: "#4fd1c5", position: new THREE.Vector3(18, WORLD.playerY, 5), hp: 100 },
  ]);
  const [current, setCurrent] = useState<PlayerId>(0);
  const [aim, setAim] = useState<Aim>({ angleDeg: 50, power: 0.42 });
  const [shot, setShot] = useState<Shot>({
    active: false,
    position: new THREE.Vector3(),
    velocity: new THREE.Vector3(),
    owner: null,
    age: 0,
  });

  const [currentFlow, setCurrentFlow] = useState<number>(() => (Math.random() * 2 - 1) * WORLD.currentMax);
  const [message, setMessage] = useState<string>("");

  // Camera soft follow via globals
  const camTarget = useRef(CAMERA.defaultLook.clone());
  const camPosTarget = useRef(CAMERA.defaultPos.clone());
  const followProjectile = useRef(false);

  const resetCamera = useCallback((snap = false) => {
    camTarget.current.copy(CAMERA.defaultLook);
    camPosTarget.current.copy(CAMERA.defaultPos);
    followProjectile.current = false;
    if (snap) {
      const cam = (window as any).__r3f?.root?.getState?.().camera as THREE.PerspectiveCamera | undefined;
      if (cam) {
        cam.position.copy(CAMERA.defaultPos);
        cam.lookAt(CAMERA.defaultLook);
      }
    }
  }, []);

  const fire = useCallback(() => {
    if (shot.active) return;
    const shooter = players[current];
    const angleRad = (aim.angleDeg * Math.PI) / 180;
    const forward = current === 0 ? 1 : -1;

    // Slight upward bias; torpedoes want to rise a bit in water
    const dir = new THREE.Vector3(
      forward,
      Math.sin(angleRad) * 0.9 + 0.1,
      current === 0 ? 0.15 : -0.15
    ).normalize();

    const speed = 22 * aim.power; // slower than air
    const velocity = dir.multiplyScalar(speed).add(new THREE.Vector3(currentFlow, 0, 0));
    const spawn = shooter.position.clone().add(new THREE.Vector3(0.7 * forward, 0.6, 0));

    setShot({ active: true, position: spawn, velocity, owner: current, age: 0 });
    setMessage(`${shooter.name} launches a torpedo!`);
    followProjectile.current = true;

    // Sound
    playLaunch();
  }, [aim, current, currentFlow, players, shot.active, playLaunch]);

  // Touch/mobile controls helpers
  const adjustAngle = (delta: number) => setAim(a => ({ ...a, angleDeg: clamp(a.angleDeg + delta, 10, 80) }));
  const adjustPower = (delta: number) => setAim(a => ({ ...a, power: clamp(a.power + delta, 0.15, 1.0) }));
  const fireAction = () => fire();

  useFrame((state, dt) => {
    const dtClamped = Math.min(dt, 1 / 30);

    // Input (when not shooting)
    if (!shot.active) {
      let a = aim.angleDeg;
      let p = aim.power;

      if (pressed(KEY.up)) a += UI.angleRate * dtClamped;
      if (pressed(KEY.down)) a -= UI.angleRate * dtClamped;
      a = clamp(a, 10, 80);

      if (pressed(KEY.right)) p += UI.powerRate * dtClamped;
      if (pressed(KEY.left)) p -= UI.powerRate * dtClamped;
      p = clamp(p, 0.15, 1.0);

      if (a !== aim.angleDeg || p !== aim.power) setAim({ angleDeg: a, power: p });

      if (pressed(KEY.fire)) fire();
    }

    // Water current slowly oscillates
    setCurrentFlow(prev => clamp(
      prev + Math.sin(state.clock.elapsedTime * WORLD.currentOsc) * 0.002,
      -WORLD.currentMax,
      WORLD.currentMax
    ));

    // Projectile physics (water)
    if (shot.active) {
      const pos = shot.position.clone();
      const vel = shot.velocity.clone();
      let age = shot.age + dtClamped;

      // Forces
      const buoy = WORLD.buoyancy;           // upward buoyancy
      const grav = WORLD.gravity;            // downward gravity
      vel.y += (grav + buoy) * dtClamped;    // net vertical acceleration

      // Drag: linear + quadratic approximation
      const speed = vel.length();
      const dragMag = WORLD.dragLinear * speed + WORLD.dragQuadratic * speed * speed;
      const drag = vel.clone().multiplyScalar(-1).normalize().multiplyScalar(dragMag * dtClamped);
      if (isFinite(drag.x)) vel.add(drag);

      // Ambient current (x-axis)
      vel.x += (currentFlow - vel.x) * 0.06 * dtClamped;

      // Integrate
      pos.addScaledVector(vel, dtClamped);

      // Seabed collision
      const seabedY = terrainHeightAt(pos.x, pos.z);
      let hit = false;
      let targetHit: PlayerId | null = null;

      if (pos.y <= seabedY + 0.15) {
        pos.y = seabedY + 0.15;
        hit = true;
      }

      // Robot collision
      if (!hit) {
        for (const p of players) {
          if (p.id !== shot.owner && circleHitXZ(pos, p.position, WORLD.robotRadius + 0.65)) {
            hit = true;
            targetHit = p.id;
            break;
          }
        }
      }

      // Lifetime fail-safe (don’t float forever)
      if (!hit && age > 12) hit = true;

      if (hit) {
        if (targetHit !== null) {
          setPlayers(prev =>
            prev.map(p =>
              p.id === targetHit
                ? { ...p, hp: Math.max(0, p.hp - Math.round(WORLD.baseDamage * (0.7 + Math.random() * 0.6))) }
                : p
            )
          );
          setMessage("Direct hit!");
          playHit();
        } else {
          setMessage("Torpedo detonation!");
          playImpact();
        }

        setShot({ active: false, position: new THREE.Vector3(), velocity: new THREE.Vector3(), owner: null, age: 0 });
        followProjectile.current = false;

        // Next turn after a short pause
        setTimeout(() => {
          setCurrent(c => (c === 0 ? 1 : 0));
          setMessage("");
          resetCamera();
        }, 650);
      } else {
        setShot({ active: true, position: pos, velocity: vel, owner: shot.owner, age });
        if (followProjectile.current) {
          const followPos = pos.clone().add(new THREE.Vector3(0, 4.5, 10));
          camPosTarget.current = followPos;
          camTarget.current = pos.clone();
        }
      }
    }

    // Camera smoothing
    const cam = (window as any).__r3f?.root?.getState?.().camera as THREE.PerspectiveCamera | undefined;
    if (cam) {
      const k = 1 - Math.pow(0.00016, dtClamped);
      cam.position.lerp(camPosTarget.current, k);
      const currentLook = new THREE.Vector3();
      cam.getWorldDirection(currentLook);
      const desired = camTarget.current.clone();
      const lookPoint = cam.position.clone().add(currentLook);
      const newLook = lookPoint.lerp(desired, k);
      cam.lookAt(newLook);
    }
  });

  const reset = useCallback(() => {
    setPlayers([
      { id: 0, name: "Jaguar Diver", color: "#ff8c69", position: new THREE.Vector3(-18, WORLD.playerY, -5), hp: 100 },
      { id: 1, name: "Quetzal Diver", color: "#4fd1c5", position: new THREE.Vector3(18, WORLD.playerY, 5), hp: 100 },
    ]);
    setCurrent(0);
    setAim({ angleDeg: 50, power: 0.42 });
    setShot({ active: false, position: new THREE.Vector3(), velocity: new THREE.Vector3(), owner: null, age: 0 });
    setMessage("");
    resetCamera(true);
  }, [resetCamera]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (KEY.reset.includes(e.key)) reset();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reset]);

  // Win check
  useEffect(() => {
    const aDead = players[0].hp <= 0;
    const bDead = players[1].hp <= 0;
    if (aDead || bDead) {
      setMessage(aDead && bDead ? "Draw!" : aDead ? `${players[1].name} surfaces victorious!` : `${players[0].name} surfaces victorious!`);
    }
  }, [players]);

  return (
    <>
      {/* Lighting: underwater bluish ambience */}
      <hemisphereLight args={["#6cb7ff", "#0a2940", 0.7]} />
      <directionalLight position={[20, 30, 10]} intensity={0.5} />
      <pointLight position={[0, 10, 0]} intensity={0.8} color={"#78c7ff"} distance={80} decay={2} />

      {/* Water surface shimmer */}
      <WaterSurface />

      {/* Seafloor and props */}
      <Seabed />
      <KelpField />
      <AncientTemple position={[0, terrainHeightAt(0, 0) + 1.4, 0]} />

      {/* Players */}
      {players.map(p => (
        <DiverRobot key={p.id} player={p} isCurrent={p.id === current && !shot.active} />
      ))}

      {/* Torpedo + bubbles */}
      {shot.active && <Torpedo position={shot.position} velocity={shot.velocity} />}

      {/* HUD & Controls */}
      <Hud
        players={players}
        current={current}
        aim={aim}
        currentFlow={currentFlow}
        message={message}
        onAngleUp={() => adjustAngle(+2)}
        onAngleDown={() => adjustAngle(-2)}
        onPowerUp={() => adjustPower(+0.03)}
        onPowerDown={() => adjustPower(-0.03)}
        onFire={fireAction}
        onReset={reset}
      />
    </>
  );
}

// -------------------------------
// Visuals
// -------------------------------

function WaterSurface() {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (matRef.current) {
      matRef.current.emissiveIntensity = 0.15 + Math.sin(t * 1.5) * 0.06;
      matRef.current.roughness = 0.2 + Math.sin(t * 0.8) * 0.05;
      matRef.current.metalness = 0.1 + Math.sin(t * 0.6) * 0.04;
    }
  });
  return (
    <mesh position={[0, 28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[240, 240, 1, 1]} />
      <meshStandardMaterial
        ref={matRef}
        color={"#74c2ff"}
        transparent
        opacity={0.16}
        emissive={"#9fd7ff"}
      />
    </mesh>
  );
}

function Seabed() {
  const tiles = useMemo(() => {
    const items: { pos: [number, number, number]; scale: [number, number, number]; color: string }[] = [];
    const step = 2;
    for (let x = -WORLD.terrainWidth; x <= WORLD.terrainWidth; x += step) {
      for (let z = -WORLD.terrainDepth; z <= WORLD.terrainDepth; z += step) {
        const h = terrainHeightAt(x, z);
        items.push({
          pos: [x, h / 2 - 0.05, z],
          scale: [step * 0.98, Math.max(0.4, h), step * 0.98],
          color: h > 6 ? "#2a3f3a" : h > 3 ? "#24353a" : "#20333a",
        });
      }
    }
    return items;
  }, []);

  return (
    <group>
      {/* Far backdrop */}
      <mesh position={[0, 0, -120]}>
        <planeGeometry args={[380, 120]} />
        <meshBasicMaterial color={"#0a1b2a"} />
      </mesh>
      {/* Bottom base */}
      <mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color={"#0b2130"} />
      </mesh>
      {tiles.map((b, i) => (
        <mesh key={i} position={b.pos} castShadow receiveShadow>
          <boxGeometry args={b.scale} />
          <meshStandardMaterial color={b.color} roughness={0.95} metalness={0.02} />
        </mesh>
      ))}
      <SuspensionParticles />
    </group>
  );
}

function SuspensionParticles() {
  const count = 220;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 0] = THREE.MathUtils.randFloatSpread(WORLD.terrainWidth * 2);
      arr[i * 3 + 1] = Math.random() * 24 + 2;
      arr[i * 3 + 2] = THREE.MathUtils.randFloatSpread(WORLD.terrainDepth * 2);
    }
    return arr;
  }, []);
  const ref = useRef<THREE.Points>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!ref.current) return;
    const geo = ref.current.geometry as THREE.BufferGeometry;
    const arr = geo.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const ix = i * 3, iy = ix + 1, iz = ix + 2;
      arr[iy] += Math.sin(t * 0.6 + i) * 0.0015;
      arr[ix] += Math.sin(t * 0.3 + i) * 0.001;
      arr[iz] += Math.cos(t * 0.25 + i) * 0.001;
    }
    geo.attributes.position.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color={"#9fd7ff"} size={0.06} transparent opacity={0.35} />
    </points>
  );
}

function KelpField() {
  const kelps = useMemo(() => {
    const items: { pos: [number, number, number]; height: number; sway: number }[] = [];
    for (let i = 0; i < 26; i++) {
      const x = THREE.MathUtils.randFloatSpread(WORLD.terrainWidth * 1.6);
      const z = THREE.MathUtils.randFloatSpread(WORLD.terrainDepth * 1.6);
      const y = terrainHeightAt(x, z);
      items.push({ pos: [x, y, z], height: Math.random() * 4 + 3, sway: Math.random() * 2 + 0.5 });
    }
    return items;
  }, []);

  return (
    <group>
      {kelps.map((k, i) => (
        <Kelp key={i} position={k.pos} height={k.height} sway={k.sway} />
      ))}
    </group>
  );
}

function Kelp({ position, height, sway }: { position: [number, number, number]; height: number; sway: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) {
      ref.current.rotation.z = Math.sin(t * 0.7 * sway) * 0.25;
    }
  });
  return (
    <group position={[position[0], position[1], position[2]]}>
      <mesh ref={ref} position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.08, 0.16, height, 8]} />
        <meshStandardMaterial color={"#2ca893"} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <sphereGeometry args={[0.22, 10, 10]} />
        <meshStandardMaterial color={"#184b43"} />
      </mesh>
    </group>
  );
}

function AncientTemple({ position = [0, 0, 0] as [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[5.5, 1.1, 5.5]} />
        <meshStandardMaterial color={"#425962"} roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[4.3, 1.1, 4.3]} />
        <meshStandardMaterial color={"#496871"} roughness={0.95} />
      </mesh>
      <mesh position={[0, 2.2, 0]} castShadow>
        <boxGeometry args={[3.1, 1.1, 3.1]} />
        <meshStandardMaterial color={"#517a84"} roughness={0.95} />
      </mesh>
      <mesh position={[0, 3.4, 0]} castShadow>
        <cylinderGeometry args={[0.9, 1.1, 1.4, 10]} />
        <meshStandardMaterial color={"#98c1d9"} roughness={0.8} />
      </mesh>
    </group>
  );
}

function DiverRobot({ player, isCurrent }: { player: Player; isCurrent: boolean }) {
  // Idle micro-buoyancy bob
  const bob = useRef(0);
  useFrame((_, dt) => (bob.current += dt * 2.4));
  const y = terrainHeightAt(player.position.x, player.position.z);
  return (
    <group position={[player.position.x, y + WORLD.robotRadius + 0.1 + Math.sin(bob.current) * 0.06, player.position.z]}>
      {/* Body */}
      <mesh castShadow>
        <sphereGeometry args={[WORLD.robotRadius, 26, 26]} />
        <meshStandardMaterial color={player.color} metalness={0.55} roughness={0.35} />
      </mesh>
      {/* Halo ring */}
      <mesh position={[0, 1.6, 0]}>
        <torusGeometry args={[0.85, 0.14, 12, 24]} />
        <meshStandardMaterial
          color={"#8be1ff"}
          emissive={isCurrent ? "#8be1ff" : "#143a4c"}
          emissiveIntensity={isCurrent ? 0.85 : 0.25}
          metalness={0.2}
          roughness={0.7}
        />
      </mesh>
      {/* Name/HP */}
      <Text position={[0, 2.5, 0]} color={"#e2f6ff"} fontSize={0.5} anchorX="center" anchorY="bottom" outlineWidth={0.02} outlineColor="#00121a">
        {player.name} ({player.hp})
      </Text>
      {/* Small bubbles from vents */}
      <RobotBubbles />
    </group>
  );
}

function RobotBubbles() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.children.forEach((m, i) => {
      m.position.y += 0.02 + Math.sin(t * 2 + i) * 0.002;
      m.position.x += Math.sin(t * 1.5 + i) * 0.002;
      if (m.position.y > 3.5) m.position.y = 0.2;
    });
  });
  return (
    <group ref={ref} position={[0.2, 0.2, 0]}>
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} position={[Math.random() * 0.4 - 0.2, Math.random() * 0.8, Math.random() * 0.4 - 0.2]}>
          <sphereGeometry args={[0.05 + Math.random() * 0.05, 8, 8]} />
          <meshBasicMaterial color={"#c9f1ff"} transparent opacity={0.6} />
        </mesh>
      ))}
    </group>
  );
}

function Torpedo({ position, velocity }: { position: THREE.Vector3; velocity: THREE.Vector3 }) {
  const body = useRef<THREE.Mesh>(null);
  const trail = useRef<THREE.Points>(null);

  useFrame(() => {
    // Orient to velocity
    if (body.current && velocity.lengthSq() > 0.0001) {
      const dir = velocity.clone().normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
      body.current.quaternion.slerp(quat, 0.5);
    }
    // Simple bubble trail rise
    if (trail.current) {
      const geo = trail.current.geometry as THREE.BufferGeometry;
      const arr = geo.attributes.position.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] += 0.01 + Math.random() * 0.006;
      }
      geo.attributes.position.needsUpdate = true;
    }
  });

  const bubblePositions = useMemo(() => {
    const count = 30;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 0] = -0.3 + Math.random() * 0.6;
      arr[i * 3 + 1] = -0.3 + Math.random() * 0.6;
      arr[i * 3 + 2] = -0.3 + Math.random() * 0.6;
    }
    return arr;
  }, []);

  return (
    <group position={[position.x, position.y, position.z]}>
      <mesh ref={body} castShadow>
        <cylinderGeometry args={[0.14, 0.16, 1.0, 12]} />
        <meshStandardMaterial color={"#e86f6f"} metalness={0.7} roughness={0.35} emissive={"#2b1d1d"} />
      </mesh>
      <mesh position={[0, 0, -0.6]}>
        <coneGeometry args={[0.16, 0.3, 12]} />
        <meshStandardMaterial color={"#ffd27d"} emissive={"#553b13"} emissiveIntensity={0.3} />
      </mesh>
      {/* Bubble trail */}
      <points ref={trail} position={[0, 0, -0.2]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" array={bubblePositions} count={bubblePositions.length / 3} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial color={"#c9f1ff"} size={0.05} transparent opacity={0.6} />
      </points>
    </group>
  );
}

// -------------------------------
// HUD + Responsive mobile controls
// -------------------------------

function Hud({
  players,
  current,
  aim,
  currentFlow,
  message,
  onAngleUp,
  onAngleDown,
  onPowerUp,
  onPowerDown,
  onFire,
  onReset,
}: {
  players: Player[];
  current: PlayerId;
  aim: Aim;
  currentFlow: number;
  message: string;
  onAngleUp: () => void;
  onAngleDown: () => void;
  onPowerUp: () => void;
  onPowerDown: () => void;
  onFire: () => void;
  onReset: () => void;
}) {
  return (
    <Html fullscreen>
      <div style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        fontFamily: "Inter, system-ui, Arial",
        color: "#e4f6ff",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        // Responsive text paddings
        fontSize: "clamp(14px, 2.2vw, 18px)",
        padding: "clamp(8px, 2vw, 16px)",
      }}>
        {/* Top bar */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          padding: "0 0 clamp(8px, 2vw, 12px) 0",
          background: "linear-gradient(180deg, rgba(3,17,26,0.65), rgba(3,17,26,0.0))",
          pointerEvents: "none",
        }}>
          <div style={{ display: "flex", gap: 10 }}>
            <Badge label={players[0].name} value={`${players[0].hp}`} color={players[0].color} />
            <Badge label={players[1].name} value={`${players[1].hp}`} color={players[1].color} />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Badge label="Current" value={`${currentFlow.toFixed(1)}`} color={currentFlow >= 0 ? "#7ed3ff" : "#f7b267"} />
            <Badge label="Turn" value={players[current].name} color={players[current].color} />
          </div>
        </div>

        {/* Center message */}
        {message && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              fontSize: "clamp(18px, 3vw, 28px)",
              padding: "10px 14px",
              background: "rgba(3,17,26,0.5)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 10,
              pointerEvents: "none",
              textAlign: "center",
              minWidth: "min(80vw, 420px)",
            }}
          >
            {message}
          </div>
        )}

        {/* Bottom controls: responsive panel with mobile buttons */}
        <div style={{
          width: "100%",
          display: "flex",
          justifyContent: "center",
          pointerEvents: "none",
        }}>
          <Panel>
            <Row label="Angle">
              <strong style={{ color: "#fff", fontSize: "clamp(16px, 2.4vw, 20px)" }}>{aim.angleDeg.toFixed(0)}°</strong>
              <span style={{ marginLeft: 8, opacity: 0.7, display: "none" }}>↑/↓</span>
              <div style={{ display: "flex", gap: 8, marginLeft: "auto" }}>
                <Button onClick={onAngleDown}>-</Button>
                <Button onClick={onAngleUp}>+</Button>
              </div>
            </Row>
            <Row label="Power">
              <Meter value={aim.power} />
              <span style={{ marginLeft: 8, opacity: 0.7, display: "none" }}>←/→</span>
              <div style={{ display: "flex", gap: 8, marginLeft: "auto" }}>
                <Button onClick={onPowerDown}>-</Button>
                <Button onClick={onPowerUp}>+</Button>
              </div>
            </Row>
            <Row label="Actions">
              <div style={{ display: "flex", gap: 10, width: "100%", justifyContent: "flex-end" }}>
                <Button primary onClick={onFire}>FIRE</Button>
                <Button onClick={onReset}>RESET</Button>
              </div>
            </Row>
          </Panel>
        </div>
      </div>
    </Html>
  );
}

function Badge({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{
      display: "flex",
      gap: 8,
      alignItems: "center",
      background: "rgba(0,0,0,0.35)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 8,
      padding: "6px 10px",
      pointerEvents: "none",
    }}>
      <span style={{ width: 8, height: 8, borderRadius: "50%", background: color, boxShadow: `0 0 10px ${color}66` }} />
      <span style={{ opacity: 0.78 }}>{label}:</span>
      <strong style={{ color: "#fff" }}>{value}</strong>
    </div>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      pointerEvents: "auto",
      background: "rgba(7,24,36,0.55)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 10,
      padding: "clamp(10px, 2vw, 14px)",
      width: "min(92vw, 720px)",
      boxSizing: "border-box",
      backdropFilter: "blur(4px)",
      margin: "clamp(6px, 1.5vh, 14px)",
    }}>
      {children}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: 10,
      margin: "clamp(6px, 1vh, 10px) 0",
      flexWrap: "wrap"
    }}>
      <div style={{ width: "auto", minWidth: 70, opacity: 0.75 }}>{label}</div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, minWidth: 160 }}>{children}</div>
    </div>
  );
}

function Button({ onClick, children, primary }: { onClick: () => void; children: React.ReactNode; primary?: boolean }) {
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick();
      }}
      style={{
        pointerEvents: "auto",
        padding: "clamp(8px, 2.5vw, 12px) clamp(12px, 3vw, 16px)",
        borderRadius: 8,
        border: "1px solid rgba(255,255,255,0.12)",
        background: primary ? "linear-gradient(180deg, #ff7a7a, #e84a4a)" : "rgba(13,34,48,0.7)",
        color: "#eaf7ff",
        fontWeight: 700,
        letterSpacing: 0.3,
        cursor: "pointer",
        fontSize: "clamp(14px, 2.4vw, 16px)",
        transform: "translateZ(0)",
        outline: "none",
      }}
    >
      {children}
    </button>
  );
}

function Meter({ value }: { value: number }) {
  return (
    <div style={{ position: "relative", flex: 1, height: 10, background: "#153243", borderRadius: 9999, overflow: "hidden", minWidth: 120 }}>
      <div style={{
        position: "absolute", inset: 0, transform: `scaleX(${value})`, transformOrigin: "left",
        background: "linear-gradient(90deg, #54d1db, #7ed3ff, #ffd27d)"
      }} />
    </div>
  );
}

// -------------------------------
// Root component
// -------------------------------

export default function UnderwaterMayanDeathRobots() {
  const onCreated = useCallback(({ camera }: { camera: THREE.PerspectiveCamera }) => {
    (window as any).__r3f = { root: { getState: () => ({ camera }) } };
  }, []);

  // Make sure the container is truly full-viewport and responsive
  return (
    <div
      style={{
        width: "100vw",
        height: "100svh", // small viewport height for mobile browser UI
        maxHeight: "100vh",
        background: "radial-gradient(ellipse at top, #051521, #02080d 65%)",
        overflow: "hidden",
        margin: 0,
        padding: 0,
      }}
    >
      <Canvas
        shadows
        camera={{ position: [CAMERA.defaultPos.x, CAMERA.defaultPos.y, CAMERA.defaultPos.z], fov: 54, near: 0.1, far: 400 }}
        onCreated={onCreated}
      >
        <fog attach="fog" args={["#082032", 30, 160]} />
        <GameScene />
      </Canvas>
    </div>
  );
}
