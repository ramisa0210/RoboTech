'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

export default function RealtimeRobotScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);

    const camera = new THREE.PerspectiveCamera(
      50,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 1.5, 4);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    mountRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 1, 0);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 7.5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    const loader = new GLTFLoader();
    let mixer: THREE.AnimationMixer | null = null;
    const animations = new Map<string, THREE.AnimationAction>();

    loader.load('https://raw.githack.com/KhronosGroup/glTF-Sample-Models/master/2.0/DamagedHelmet/glTF-Binary/DamagedHelmet.glb', (gltf) => {
      const robot = gltf.scene;
      robot.scale.set(1, 1, 1);
      robot.position.set(0, 0, 0);
      scene.add(robot);

      mixer = new THREE.AnimationMixer(robot);
      gltf.animations.forEach((clip) => {
        const action = mixer!.clipAction(clip);
        animations.set(clip.name.toLowerCase(), action);
      });
      
      // Play idle animation by default if it exists
      const idleAnimation = animations.get('idle');
      if (idleAnimation) {
        idleAnimation.play();
      }
    });

    const clock = new THREE.Clock();

    const playAnimation = (animationName: string) => {
      const action = animations.get(animationName.toLowerCase());
      if (action) {
        mixer?.stopAllAction();
        action.reset().play();
      } else {
        console.warn(`Animation "${animationName}" not found.`);
      }
    };

    const handlePlayAnimation = (event: Event) => {
      const customEvent = event as CustomEvent;
      playAnimation(customEvent.detail.animation);
    };

    window.addEventListener('play-animation', handlePlayAnimation);

    function animate() {
      requestAnimationFrame(animate);
      const delta = clock.getDelta();
      if (mixer) {
        mixer.update(delta);
      }
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    const handleResize = () => {
      if (!mountRef.current) return;
      camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('play-animation', handlePlayAnimation);
      mountRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="w-full h-full"></div>;
}