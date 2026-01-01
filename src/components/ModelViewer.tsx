"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import Model from "./Model";

interface ModelViewerProps {
  url: string;
  fileType: string;
}

function LoadingSpinner() {
  return (
    <mesh>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial color="gray" wireframe />
    </mesh>
  );
}

export default function ModelViewer({ url, fileType }: ModelViewerProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 3], fov: 50 }}
      className="bg-gray-900"
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <directionalLight position={[-10, -10, -5]} intensity={0.5} />

      <Suspense fallback={<LoadingSpinner />}>
        <Model url={url} fileType={fileType} />
      </Suspense>

      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={0.5}
        maxDistance={20}
      />
    </Canvas>
  );
}
