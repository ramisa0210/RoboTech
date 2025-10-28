import { useRef, useEffect } from "react";
import { OrbitControls } from "@react-three/drei";
import { Camera, Vector3 } from "three";

export default function use3DControls(camera: Camera, domElement: HTMLElement) {
  const controlsRef = useRef<OrbitControls | null>(null);

  useEffect(() => {
    if (!camera || !domElement) return;
    const controls = new OrbitControls(camera, domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.1;
    controls.minDistance = 1;
    controls.maxDistance = 20;
    controlsRef.current = controls;

    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
    };
    animate();

    return () => {
      controls.dispose();
    };
  }, [camera, domElement]);

  return controlsRef;
}
