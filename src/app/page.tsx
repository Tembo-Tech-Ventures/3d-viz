"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import DropZone from "@/components/DropZone";

const ModelViewer = dynamic(() => import("@/components/ModelViewer"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-900">
      <p className="text-white">Loading viewer...</p>
    </div>
  ),
});

interface ModelState {
  url: string;
  fileType: string;
}

export default function Home() {
  const [model, setModel] = useState<ModelState | null>(null);

  const handleFileLoad = (url: string, fileType: string) => {
    if (model?.url) {
      URL.revokeObjectURL(model.url);
    }
    setModel({ url, fileType });
  };

  useEffect(() => {
    return () => {
      if (model?.url) {
        URL.revokeObjectURL(model.url);
      }
    };
  }, [model?.url]);

  return (
    <main className="w-screen h-screen relative overflow-hidden">
      <DropZone onFileLoad={handleFileLoad} hasModel={!!model} />
      {model && <ModelViewer url={model.url} fileType={model.fileType} />}
    </main>
  );
}
