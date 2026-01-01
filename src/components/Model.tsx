"use client";

import { useEffect, useRef } from "react";
import { useLoader, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import * as THREE from "three";

interface ModelProps {
  url: string;
  fileType: string;
}

function GLTFModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const ref = useRef<THREE.Group>(null);
  const { camera } = useThree();

  useEffect(() => {
    if (!ref.current) return;

    const box = new THREE.Box3().setFromObject(ref.current);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    ref.current.position.sub(center);

    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = 2 / maxDim;
    ref.current.scale.setScalar(scale);

    if (camera instanceof THREE.PerspectiveCamera) {
      camera.position.set(0, 0, 3);
      camera.lookAt(0, 0, 0);
    }
  }, [scene, camera]);

  return (
    <group ref={ref}>
      <primitive object={scene.clone()} />
    </group>
  );
}

function OBJModel({ url }: { url: string }) {
  const obj = useLoader(OBJLoader, url);
  const ref = useRef<THREE.Group>(null);
  const { camera } = useThree();

  useEffect(() => {
    if (!ref.current) return;

    obj.traverse((child) => {
      if (child instanceof THREE.Mesh && !child.material) {
        child.material = new THREE.MeshStandardMaterial({ color: 0x888888 });
      }
    });

    const box = new THREE.Box3().setFromObject(ref.current);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    ref.current.position.sub(center);

    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = 2 / maxDim;
    ref.current.scale.setScalar(scale);

    if (camera instanceof THREE.PerspectiveCamera) {
      camera.position.set(0, 0, 3);
      camera.lookAt(0, 0, 0);
    }
  }, [obj, camera]);

  return (
    <group ref={ref}>
      <primitive object={obj.clone()} />
    </group>
  );
}

function STLModel({ url }: { url: string }) {
  const geometry = useLoader(STLLoader, url);
  const ref = useRef<THREE.Mesh>(null);
  const { camera } = useThree();

  useEffect(() => {
    if (!ref.current) return;

    geometry.computeBoundingBox();
    const box = geometry.boundingBox!;
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    geometry.translate(-center.x, -center.y, -center.z);

    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = 2 / maxDim;
    ref.current.scale.setScalar(scale);

    if (camera instanceof THREE.PerspectiveCamera) {
      camera.position.set(0, 0, 3);
      camera.lookAt(0, 0, 0);
    }
  }, [geometry, camera]);

  return (
    <mesh ref={ref} geometry={geometry}>
      <meshStandardMaterial color={0x888888} />
    </mesh>
  );
}

export default function Model({ url, fileType }: ModelProps) {
  switch (fileType) {
    case ".glb":
    case ".gltf":
      return <GLTFModel url={url} />;
    case ".obj":
      return <OBJModel url={url} />;
    case ".stl":
      return <STLModel url={url} />;
    default:
      return null;
  }
}
