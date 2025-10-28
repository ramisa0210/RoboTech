"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface LessonPlayerProps {
  modelUrl: string;
}

function RobotModel({ modelUrl, activeStep }: { modelUrl: string; activeStep: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, nodes }: any = useGLTF(modelUrl);

  // Rotate and float animation
  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() / 4) * 0.2;
      groupRef.current.position.y = Math.sin(clock.getElapsedTime()) * 0.1;
    }
  });

  // Highlight parts based on lesson step
  const highlightParts = [
    "Body",      // Step 0
    "Wheels",    // Step 1
    "Sensors",   // Step 2
    "Brain",     // Step 3
  ];

  // Apply emissive glow to active part
  useEffect(() => {
    if (!nodes) return;
    Object.keys(nodes).forEach((key) => {
      const mesh = nodes[key];
      if (mesh.material) {
        if (key === highlightParts[activeStep]) {
          (mesh.material as THREE.MeshStandardMaterial).emissive = new THREE.Color(0x8b5cf6); // purple glow
          (mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.8;
        } else {
          (mesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x000000);
          (mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
        }
      }
    });
  }, [activeStep, nodes]);

  return <primitive ref={groupRef} object={scene} scale={2.5} />;
}

export default function LessonPlayer3D({ modelUrl }: LessonPlayerProps) {
  const [lessonStep, setLessonStep] = useState(0);
  const lessonSteps = [
    "Step 1: This is the robot body. It holds all main components.",
    "Step 2: Adding the wheels. These provide mobility.",
    "Step 3: Sensors attached. They detect obstacles.",
    "Step 4: AI Brain added! The robot can now make decisions.",
    "Lesson Complete 🎉 Try rotating and zooming to explore!",
  ];

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden">
      {/* 3D Canvas */}
      <Canvas camera={{ position: [5, 5, 8], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 10]} intensity={1} />
        <directionalLight position={[-10, 5, -5]} intensity={0.5} />
        <Suspense fallback={<Html center>Loading 3D Robot...</Html>}>
          <RobotModel modelUrl={modelUrl} activeStep={lessonStep} />
        </Suspense>
        <OrbitControls enableZoom enablePan={false} maxPolarAngle={Math.PI / 2} />
        <gridHelper args={[10, 10, "white", "gray"]} position={[0, -1.5, 0]} />
      </Canvas>

      {/* Lesson Overlay */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/70 text-white p-4 rounded-lg shadow-lg w-11/12 md:w-3/4 max-w-lg transition-all">
        <p className="text-lg">{lessonSteps[lessonStep]}</p>
        <div className="flex justify-between mt-3">
          <button
            onClick={() => setLessonStep((s) => Math.max(s - 1, 0))}
            disabled={lessonStep === 0}
            className="px-4 py-2 rounded bg-gray-700 hover:bg-gray-600 disabled:opacity-50"
          >
            Previous
          </button>
          <button
            onClick={() => setLessonStep((s) => Math.min(s + 1, lessonSteps.length - 1))}
            disabled={lessonStep === lessonSteps.length - 1}
            className="px-4 py-2 rounded bg-purple-600 hover:bg-purple-500 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
