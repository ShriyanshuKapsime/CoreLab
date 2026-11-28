import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import type { ComponentId, CPUStateSnapshot } from '../../cpu/types/cpu.types';
import type { InstructionExecutionResult } from '../../cpu/types/event.types';
import type { Instruction } from '../../cpu/types/instruction.types';
import { buildComponentModel } from './component3DRegistry';

interface Chip3DViewerProps {
  componentId: ComponentId;
  chipModel?: string;
  isSimActive?: boolean;
  snapshot: CPUStateSnapshot;
  lastResult?: InstructionExecutionResult | null;
  currentInstruction?: Instruction | null;
}

export const Chip3DViewer: React.FC<Chip3DViewerProps> = ({ 
  componentId, 
  chipModel, 
  isSimActive = false,
  snapshot,
  lastResult = null,
  currentInstruction = null,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [autoRotate, setAutoRotate] = useState(true);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const chipGroupRef = useRef<THREE.Group | null>(null);

  // Drag interaction state (Pointer & Touch for mobile phones & desktop)
  const isDraggingRef = useRef(false);
  const prevMousePos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 360;
    const height = container.clientHeight || 280;

    // 1. Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x131924);

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 3.4, 5.2);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    rendererRef.current = renderer;
    container.replaceChildren(renderer.domElement);

    // 4. Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x38bdf8, 1.4);
    dirLight1.position.set(5, 8, 5);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x34d399, 1.1);
    dirLight2.position.set(-5, 4, -3);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(isSimActive ? 0x34d399 : 0x60a5fa, 2.0, 10);
    pointLight.position.set(0, 2, 2);
    scene.add(pointLight);

    // Ground grid
    const grid = new THREE.GridHelper(10, 20, 0x374151, 0x1f2937);
    grid.position.y = -1.2;
    scene.add(grid);

    // 5. Construct Component-Specific 3D Physical Model via Registry
    const chipGroup = new THREE.Group();
    chipGroupRef.current = chipGroup;
    scene.add(chipGroup);

    buildComponentModel(
      componentId,
      chipGroup,
      isSimActive,
      snapshot,
      lastResult,
      currentInstruction
    );

    // Canvas Mouse & Touch Dragging (Works seamlessly on desktop mouse and smartphone touch)
    const domEl = renderer.domElement;
    domEl.style.touchAction = 'none'; // Essential: prevent smartphone page scrolling when touching 3D model

    const handleStart = (clientX: number, clientY: number) => {
      isDraggingRef.current = true;
      prevMousePos.current = { x: clientX, y: clientY };
      setAutoRotate(false);
    };

    const handleMove = (clientX: number, clientY: number) => {
      if (!isDraggingRef.current || !chipGroupRef.current) return;
      const deltaX = clientX - prevMousePos.current.x;
      const deltaY = clientY - prevMousePos.current.y;

      chipGroupRef.current.rotation.y += deltaX * 0.012;
      chipGroupRef.current.rotation.x = Math.max(
        -Math.PI / 2.2,
        Math.min(Math.PI / 2.2, chipGroupRef.current.rotation.x + deltaY * 0.012)
      );

      prevMousePos.current = { x: clientX, y: clientY };
    };

    const handleEnd = () => {
      isDraggingRef.current = false;
    };

    // Pointer Events (Unified standard for modern browsers)
    const onPointerDown = (e: PointerEvent) => {
      handleStart(e.clientX, e.clientY);
      try {
        domEl.setPointerCapture(e.pointerId);
      } catch (_) {}
    };

    const onPointerMove = (e: PointerEvent) => {
      handleMove(e.clientX, e.clientY);
    };

    const onPointerUp = (e: PointerEvent) => {
      handleEnd();
      try {
        domEl.releasePointerCapture(e.pointerId);
      } catch (_) {}
    };

    // Native Touch Events fallback (guarantees smartphone touch support on iOS Safari & Android)
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handleStart(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        e.preventDefault(); // Stop mobile browser scrolling while dragging 3D model
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const onTouchEnd = () => {
      handleEnd();
    };

    // Mouse Wheel Zoom
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.position.z = Math.max(2.5, Math.min(9.0, camera.position.z + e.deltaY * 0.005));
    };

    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('pointercancel', onPointerUp);

    domEl.addEventListener('touchstart', onTouchStart, { passive: false });
    domEl.addEventListener('touchmove', onTouchMove, { passive: false });
    domEl.addEventListener('touchend', onTouchEnd);
    domEl.addEventListener('touchcancel', onTouchEnd);
    domEl.addEventListener('wheel', onWheel, { passive: false });

    // Animation Loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (autoRotate && chipGroupRef.current && !isDraggingRef.current) {
        chipGroupRef.current.rotation.y += 0.008;
      }

      renderer.render(scene, camera);
    };

    animate();

    // Resize handler
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('pointercancel', onPointerUp);

      domEl.removeEventListener('touchstart', onTouchStart);
      domEl.removeEventListener('touchmove', onTouchMove);
      domEl.removeEventListener('touchend', onTouchEnd);
      domEl.removeEventListener('touchcancel', onTouchEnd);
      domEl.removeEventListener('wheel', onWheel);

      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, [componentId, autoRotate, isSimActive, snapshot, lastResult, currentInstruction]);

  const setViewPreset = (preset: 'iso' | 'top' | 'side') => {
    if (!chipGroupRef.current) return;
    setAutoRotate(false);
    if (preset === 'iso') {
      chipGroupRef.current.rotation.set(0.4, 0.6, 0);
    } else if (preset === 'top') {
      chipGroupRef.current.rotation.set(Math.PI / 2, 0, 0);
    } else if (preset === 'side') {
      chipGroupRef.current.rotation.set(0, 0, 0);
    }
  };

  const handleZoom = (direction: 'in' | 'out') => {
    if (!cameraRef.current) return;
    const delta = direction === 'in' ? -0.8 : 0.8;
    cameraRef.current.position.z = Math.max(2.5, Math.min(9.0, cameraRef.current.position.z + delta));
  };

  return (
    <div className="relative w-full h-[260px] sm:h-[280px] bg-[#111827] rounded-xl overflow-hidden border border-[#374151] select-none touch-none">
      {/* 3D Canvas Mount Point */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing touch-none" />

      {/* Floating 3D Navigation Controls */}
      <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-[#1F2937]/90 backdrop-blur p-1 rounded-lg border border-[#374151] shadow-md z-10">
        <button
          onClick={() => setAutoRotate(!autoRotate)}
          className={`p-1.5 rounded transition-colors cursor-pointer ${
            autoRotate ? 'bg-[#064E3B] text-[#34D399]' : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
          }`}
          title="Toggle Auto Rotation"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => handleZoom('in')}
          className="p-1.5 rounded text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#263342] transition-colors cursor-pointer hidden xs:flex"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => handleZoom('out')}
          className="p-1.5 rounded text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#263342] transition-colors cursor-pointer hidden xs:flex"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => setViewPreset('iso')}
          className="px-2 py-1 text-[10px] font-bold rounded text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#263342] transition-colors cursor-pointer"
          title="Isometric 3D View"
        >
          3D
        </button>

        <button
          onClick={() => setViewPreset('top')}
          className="px-2 py-1 text-[10px] font-bold rounded text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#263342] transition-colors cursor-pointer"
          title="Top-Down Pinout View"
        >
          Top
        </button>

        <button
          onClick={() => setViewPreset('side')}
          className="px-2 py-1 text-[10px] font-bold rounded text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#263342] transition-colors cursor-pointer"
          title="Side Profile View"
        >
          Side
        </button>
      </div>

      {/* Subtle Chip Model Silkscreen Label Overlay */}
      <div className="absolute bottom-2.5 left-3 text-[11px] font-mono pointer-events-none z-10">
        <div className="text-[#34D399] font-bold tracking-wider">{chipModel || 'IC SILICON HARDWARE'}</div>
        <div className="text-[10px] text-[#9CA3AF]">
          <span className="sm:hidden">Touch &amp; Drag to rotate in 3D</span>
          <span className="hidden sm:inline">Interactive 3D Hardware Model • Drag to Rotate</span>
        </div>
      </div>
    </div>
  );
};
