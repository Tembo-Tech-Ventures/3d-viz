"use client";

import { useState, useCallback, useEffect, DragEvent } from "react";

const SUPPORTED_FORMATS = [".glb", ".gltf", ".obj", ".stl"];

interface DropZoneProps {
  onFileLoad: (url: string, fileType: string) => void;
  hasModel: boolean;
}

export default function DropZone({ onFileLoad, hasModel }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Listen for drag events at window level to detect when files are dragged into the browser
  useEffect(() => {
    if (!hasModel) return;

    let dragCounter = 0;

    const handleWindowDragEnter = (e: globalThis.DragEvent) => {
      e.preventDefault();
      dragCounter++;
      if (dragCounter === 1) {
        setIsDragging(true);
      }
    };

    const handleWindowDragLeave = (e: globalThis.DragEvent) => {
      e.preventDefault();
      dragCounter--;
      if (dragCounter === 0) {
        setIsDragging(false);
        setIsDraggingOver(false);
      }
    };

    const handleWindowDrop = () => {
      dragCounter = 0;
      setIsDragging(false);
      setIsDraggingOver(false);
    };

    window.addEventListener("dragenter", handleWindowDragEnter);
    window.addEventListener("dragleave", handleWindowDragLeave);
    window.addEventListener("drop", handleWindowDrop);

    return () => {
      window.removeEventListener("dragenter", handleWindowDragEnter);
      window.removeEventListener("dragleave", handleWindowDragLeave);
      window.removeEventListener("drop", handleWindowDrop);
    };
  }, [hasModel]);

  const getFileExtension = (filename: string): string => {
    return filename.slice(filename.lastIndexOf(".")).toLowerCase();
  };

  const isValidFile = (filename: string): boolean => {
    const ext = getFileExtension(filename);
    return SUPPORTED_FORMATS.includes(ext);
  };

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(true);
    setError(null);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      setIsDraggingOver(false);
      setError(null);

      const files = e.dataTransfer.files;
      if (files.length === 0) return;

      const file = files[0];
      if (!isValidFile(file.name)) {
        setError(
          `Unsupported file format. Please use: ${SUPPORTED_FORMATS.join(", ")}`
        );
        return;
      }

      const url = URL.createObjectURL(file);
      const fileType = getFileExtension(file.name);
      onFileLoad(url, fileType);
    },
    [onFileLoad]
  );

  if (hasModel) {
    // Only enable pointer events when user is dragging a file into the window
    // Otherwise, let mouse events pass through to the Canvas for orbit controls
    return (
      <div
        className={`absolute inset-0 z-10 ${isDragging ? "pointer-events-auto" : "pointer-events-none"}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {isDragging && (
          <div
            className={`absolute inset-0 flex items-center justify-center transition-colors ${
              isDraggingOver
                ? "bg-blue-500/30 border-4 border-dashed border-blue-500"
                : "bg-blue-500/10"
            }`}
          >
            <p className="text-2xl font-semibold text-blue-600 bg-white/80 px-6 py-3 rounded-lg">
              Drop to replace model
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`absolute inset-0 flex items-center justify-center z-10 transition-colors ${
        isDraggingOver ? "bg-blue-500/20" : "bg-gray-100"
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div
        className={`border-4 border-dashed rounded-lg p-12 text-center transition-colors ${
          isDraggingOver ? "border-blue-500 bg-blue-50" : "border-gray-300"
        }`}
      >
        <div className="text-6xl mb-4">📦</div>
        <h2 className="text-2xl font-semibold text-gray-700 mb-2">
          Drop a 3D file here
        </h2>
        <p className="text-gray-500">
          Supported formats: {SUPPORTED_FORMATS.join(", ")}
        </p>
        {error && <p className="text-red-500 mt-4">{error}</p>}
      </div>
    </div>
  );
}
