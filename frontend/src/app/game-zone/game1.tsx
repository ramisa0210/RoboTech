'use client';

import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { Suspense, useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { Html, OrbitControls } from '@react-three/drei';

interface Position { x: number; z: number; }
interface Player { position: Position; health: number; score: number; lives: number; }
interface Zombie { id: number; position: Position; speed: number; modelUrl: string; dead?: boolean; }
interface Bullet { id: number; position: Position; direction: Position; }
interface Particle { id: number; position: [number, number, number]; velocity: [number, number, number]; lifetime: number; }

const PLAYER_SPEED = 0.3;
const BULLET_SPEED = 0.7;
const ZOMBIE_MODELS = ['/models/zombie1.glb','/models/zombie2.glb','/models/zombie3.glb'];

// -------- Audio --------
const bgSound = new Audio('/assets/bg-loop.mp3');
bgSound.loop = true;
bgSound.volume = 0.3;

const hitSounds = [
  new Audio('/assets/bg-loop.mp3'),
  new Audio('/assets/zom1.mp3'),
  new Audio('/assets/zom2.mp3')
];

// -------- 3D Models --------
const ZombieModel = ({ modelUrl, position }: { modelUrl: string; position: [number, number, number] }) => {
  const gltf = useLoader(GLTFLoader, modelUrl);
  gltf.scene.traverse((child: any) => {
    if (child.isMesh) child.material.color.setHex(0x88ff88);
  });
  // Increase zombie size for better visibility
  return <primitive object={gltf.scene} position={position} scale={1.2} />;
};

const BulletModel = ({ position }: { position: [number, number, number] }) => (
  <mesh position={position}>
    <sphereGeometry args={[0.15, 8, 8]} />
    <meshStandardMaterial color="yellow" />
  </mesh>
);

const GunModel = ({ position, rotation, recoil }: { position: [number, number, number]; rotation: [number, number, number]; recoil: number }) => {
  const gltf = useLoader(GLTFLoader, '/models/gun.glb');
  return <primitive object={gltf.scene} position={[position[0], position[1]+recoil, position[2]]} rotation={rotation} scale={0.5} />;
};

const ParticleSystem = ({ particles }: { particles: Particle[] }) => (
  <>
    {particles.map(p => (
      <mesh key={p.id} position={p.position}>
        <sphereGeometry args={[0.05, 6, 6]} />
        <meshStandardMaterial color="red" />
      </mesh>
    ))}
  </>
);

// -------- Environment --------
const Environment = () => {
  const lightRef = useRef<THREE.DirectionalLight>(null!);
  useFrame(({ clock }) => {
    if (lightRef.current) {
      lightRef.current.position.x = Math.sin(clock.getElapsedTime()*0.2)*10;
      lightRef.current.position.z = Math.cos(clock.getElapsedTime()*0.2)*10;
    }
  });
  return (
    <>
      <mesh rotation={[-Math.PI/2,0,0]} receiveShadow>
        <planeGeometry args={[50,50]} />
        <meshStandardMaterial color="#333344" />
      </mesh>
      <directionalLight ref={lightRef} position={[5,10,5]} intensity={1.5} castShadow />
      <ambientLight intensity={0.9} />
      <fog attach="fog" args={['#222',5,35]} />
    </>
  );
};

// -------- Game Scene Logic --------
const GameScene = ({ player, setPlayer, zombies, setZombies, bullets, setBullets, particles, setParticles, gameOver, setGameOver }: any) => {
  const keysPressed = useRef<Set<string>>(new Set());
  const zombieIdCounter = useRef(0);
  const particleIdCounter = useRef(0);
  const recoil = useRef(0);

  useEffect(()=>{ if(!bgSound.paused) bgSound.play(); },[]);

  useEffect(()=>{
    const handleKeyDown=(e:KeyboardEvent)=>keysPressed.current.add(e.key);
    const handleKeyUp=(e:KeyboardEvent)=>keysPressed.current.delete(e.key);
    window.addEventListener('keydown',handleKeyDown);
    window.addEventListener('keyup',handleKeyUp);
    return ()=>{window.removeEventListener('keydown',handleKeyDown); window.removeEventListener('keyup',handleKeyUp);}
  },[]);

  useEffect(()=>{
    if(gameOver) return;
    const interval=setInterval(()=>{
      const side=Math.floor(Math.random()*4);
      let x=0,z=0; const dist=8;
      switch(side){
        case 0: x=Math.random()*10-5; z=-dist; break;
        case 1: x=dist; z=Math.random()*10-5; break;
        case 2: x=Math.random()*10-5; z=dist; break;
        case 3: x=-dist; z=Math.random()*10-5; break;
      }
      setZombies((prev:Zombie[])=>[...prev,{id:zombieIdCounter.current++,position:{x,z},speed:0.03+Math.random()*0.03,modelUrl: ZOMBIE_MODELS[Math.floor(Math.random()*ZOMBIE_MODELS.length)]}]);
    },2000);
    return ()=>clearInterval(interval);
  },[gameOver]);

  useFrame(()=>{
    if(gameOver) return;

    // Player movement
    setPlayer((prev:Player)=>{
      let {x,z}=prev.position;
      if(keysPressed.current.has('w')||keysPressed.current.has('ArrowUp')) z-=PLAYER_SPEED;
      if(keysPressed.current.has('s')||keysPressed.current.has('ArrowDown')) z+=PLAYER_SPEED;
      if(keysPressed.current.has('a')||keysPressed.current.has('ArrowLeft')) x-=PLAYER_SPEED;
      if(keysPressed.current.has('d')||keysPressed.current.has('ArrowRight')) x+=PLAYER_SPEED;
      return {...prev, position:{x,z}};
    });

    // Zombies move
    setZombies((prev:Zombie[])=>prev.map(z=>{
      if(z.dead) return z;
      const dx=player.position.x-z.position.x;
      const dz=player.position.z-z.position.z;
      const distance=Math.sqrt(dx*dx+dz*dz);
      const dir={x:dx/distance,z:dz/distance};
      return {...z, position:{x:z.position.x+dir.x*z.speed,z:z.position.z+dir.z*z.speed}};
    }));

    // Auto-shoot bullets toward closest zombie
    const closestZombie = zombies.filter(z=>!z.dead).sort((a,b)=>{
      const d1=Math.hypot(a.position.x-player.position.x,a.position.z-player.position.z);
      const d2=Math.hypot(b.position.x-player.position.x,b.position.z-player.position.z);
      return d1-d2;
    })[0];

    if(closestZombie){
      const dx=closestZombie.position.x-player.position.x;
      const dz=closestZombie.position.z-player.position.z;
      const distance=Math.sqrt(dx*dx+dz*dz);
      if(distance>0){
        const direction={x:dx/distance,z:dz/distance};
        // Shoot automatically at rate-limited interval
        if(Math.random()<0.03){
          setBullets(prev=>[...prev,{id:Date.now(),position:{...player.position},direction}]);
          recoil.current=0.2;
        }
      }
    }

    // Move bullets
    setBullets((prev:Bullet[])=>prev.map(b=>({...b, position:{x:b.position.x+b.direction.x*BULLET_SPEED,z:b.position.z+b.direction.z*BULLET_SPEED}}))
      .filter(b=>Math.abs(b.position.x)<20 && Math.abs(b.position.z)<20)
    );

    // Bullet-Zombie collisions with blood/flesh particles
    bullets.forEach(b=>{
      zombies.forEach(z=>{
        if(z.dead) return;
        const dx=z.position.x-b.position.x;
        const dz=z.position.z-b.position.z;
        if(Math.sqrt(dx*dx+dz*dz)<0.8){ // bigger hitbox
          z.dead=true;
          hitSounds[Math.floor(Math.random()*hitSounds.length)].play();
          const newParticles:Particle[]=[];
          for(let i=0;i<15;i++){
            const angle=Math.random()*2*Math.PI;
            const speed=Math.random()*0.1;
            newParticles.push({id:particleIdCounter.current++,position:[z.position.x,0.2,z.position.z],velocity:[Math.cos(angle)*speed,Math.random()*0.1,Math.sin(angle)*speed],lifetime:40});
          }
          setParticles(prev=>[...prev,...newParticles]);
          setPlayer(prev=>({...prev, score:prev.score+10}));
        }
      });
    });

    setZombies(prev=>prev.filter(z=>!z.dead));

    // Zombie-Player collisions
    zombies.forEach(z=>{
      if(z.dead) return;
      const dx=player.position.x-z.position.x;
      const dz=player.position.z-z.position.z;
      if(Math.sqrt(dx*dx+dz*dz)<0.7){
        setPlayer(prev=>{
          const lives=prev.lives-1;
          if(lives<=0) setGameOver(true);
          return {...prev, lives};
        });
        z.dead=true;
      }
    });

    // Smooth recoil recovery
    if(recoil.current>0) recoil.current-=0.01;
  });

  return <GunModel position={[player.position.x,0.25,player.position.z]} rotation={[0,0,0]} recoil={recoil.current} />;
};

// -------- Page Component --------
const ZombieShooter3D: React.FC = () => {
  const [player,setPlayer] = useState<Player>({position:{x:0,z:0},health:100,score:0,lives:5});
  const [zombies,setZombies] = useState<Zombie[]>([]);
  const [bullets,setBullets] = useState<Bullet[]>([]);
  const [particles,setParticles] = useState<Particle[]>([]);
  const [gameOver,setGameOver] = useState(false);

  useEffect(()=>{ bgSound.play(); },[]);

  const restartGame = ()=>{
    setPlayer({position:{x:0,z:0},health:100,score:0,lives:5});
    setZombies([]);
    setBullets([]);
    setParticles([]);
    setGameOver(false);
    if(bgSound.paused) bgSound.play();
  };

  return (
    <div style={{width:'100vw',height:'100vh',background:'#222244',color:'white'}}>
      <div style={{position:'absolute',top:10,left:10,zIndex:10}}>
        <p>Lives: {player.lives}</p>
        <p>Score: {player.score}</p>
        <button onClick={restartGame}>Restart</button>
      </div>

      <Canvas camera={{position:[0,10,15], fov:60}}>
        <Suspense fallback={<Html>Loading...</Html>}>
          <Environment/>
          <GameScene
            player={player} setPlayer={setPlayer}
            zombies={zombies} setZombies={setZombies}
            bullets={bullets} setBullets={setBullets}
            particles={particles} setParticles={setParticles}
            gameOver={gameOver} setGameOver={setGameOver}
          />
          {zombies.map(z=><ZombieModel key={z.id} modelUrl={z.modelUrl} position={[z.position.x,0,z.position.z]}/>)}
          {bullets.map(b=><BulletModel key={b.id} position={[b.position.x,0.25,b.position.z]}/>)}
          <ParticleSystem particles={particles}/>
        </Suspense>
        <OrbitControls enablePan={false} enableZoom={false}/>
      </Canvas>

      {gameOver && (
        <div style={{position:'absolute',inset:0,backgroundColor:'rgba(0,0,0,0.8)',display:'flex',flexDirection:'column',justifyContent:'center',alignItems:'center',color:'white'}}>
          <h1>Game Over!</h1>
          <p>Score: {player.score}</p>
          <button onClick={restartGame}>Play Again</button>
        </div>
      )}
    </div>
  );
};

export default ZombieShooter3D;
