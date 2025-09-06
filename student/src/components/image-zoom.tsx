"use client";

import type React from "react";

import { useState, useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import { X, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

interface ImageZoomProps {
  imageUrl: string;
  alt?: string;
  children: ReactNode;
}

export default function ImageZoom({
  imageUrl,
  alt = "Zoomed image",
  children,
}: ImageZoomProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const MIN_ZOOM = 0.5;
  const MAX_ZOOM = 5;
  const ZOOM_STEP = 0.5;

  // Handle opening the modal
  const openModal = () => {
    setIsOpen(true);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Handle closing the modal
  const closeModal = () => {
    setIsOpen(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Zoom functions
  const zoomIn = () => {
    setZoom((prev) => Math.min(prev + ZOOM_STEP, MAX_ZOOM));
  };

  const zoomOut = () => {
    setZoom((prev) => Math.max(prev - ZOOM_STEP, MIN_ZOOM));
  };

  const resetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Handle mouse wheel zoom
  const handleWheel = (e: WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP;
    setZoom((prev) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev + delta)));
  };

  // Handle mouse drag for panning
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoom > 1) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Handle escape key, prevent body scroll, and add wheel listener
  useEffect(() => {
    if (isOpen) {
      // Prevent body scroll when modal is open
      document.body.style.overflow = "hidden";

      // Handle escape key
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          closeModal();
        }
      };

      // Add wheel event listener for zoom
      const imageContainer = imageContainerRef.current;
      if (imageContainer) {
        imageContainer.addEventListener("wheel", handleWheel, {
          passive: false,
        });
      }

      document.addEventListener("keydown", handleEscape);

      // Cleanup function
      return () => {
        document.body.style.overflow = "unset";
        document.removeEventListener("keydown", handleEscape);
        if (imageContainer) {
          imageContainer.removeEventListener("wheel", handleWheel);
        }
      };
    }
  }, [isOpen]);

  return (
    <>
      {/* Trigger element - clone the child and add click handler */}
      <div onClick={openModal} className="cursor-pointer">
        {children}
      </div>

      {/* Modal overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={closeModal}
        >
          {/* Close button */}
          <button
            onClick={closeModal}
            className="absolute top-4 right-4 z-10 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition-colors"
            aria-label="Close modal"
          >
            <X className="h-6 w-6" />
          </button>

          {/* Zoom controls */}
          <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
            <button
              onClick={zoomIn}
              disabled={zoom >= MAX_ZOOM}
              className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-5 w-5" />
            </button>
            <button
              onClick={zoomOut}
              disabled={zoom <= MIN_ZOOM}
              className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-5 w-5" />
            </button>
            <button
              onClick={resetZoom}
              className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition-colors"
              aria-label="Reset zoom"
            >
              <RotateCcw className="h-5 w-5" />
            </button>
          </div>

          {/* Zoom level indicator */}
          <div className="absolute bottom-4 left-4 z-10 rounded-full bg-white/10 px-3 py-1 text-white text-sm">
            {Math.round(zoom * 100)}%
          </div>

          {/* Image container */}
          <div
            ref={imageContainerRef}
            className="relative max-h-[90vh] max-w-[90vw] w-full h-full flex items-center justify-center p-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            style={{
              cursor: zoom > 1 ? (isDragging ? "grabbing" : "grab") : "default",
            }}
          >
            <div
              className="relative w-full h-full transition-transform duration-200 ease-out"
              style={{
                transform: `scale(${zoom}) translate(${pan.x / zoom}px, ${pan.y / zoom}px)`,
              }}
            >
              <Image
                src={imageUrl || "/placeholder.svg"}
                alt={alt}
                fill
                className="object-contain"
                sizes="90vw"
                priority
              />
            </div>
          </div>

          {/* Instructions */}
          <div className="absolute bottom-4 right-4 z-10 text-white text-sm bg-white/10 rounded-lg px-3 py-2">
            <div>Scroll to zoom • Drag to pan</div>
          </div>
        </div>
      )}
    </>
  );
}
