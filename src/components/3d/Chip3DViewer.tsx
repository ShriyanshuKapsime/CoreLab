import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Lightbulb, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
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

/**
 * Generates an atmospheric volumetric beam texture with realistic vertical and radial falloff.
 */
function createVolumetricBeamTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined' || !document.createElement) return null;
  try {
    const canvas = document.createElement('canvas');
    if (!canvas.getContext) return null;
    canvas.width = 128;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, 'rgba(255, 252, 240, 0.70)');
    grad.addColorStop(0.12, 'rgba(235, 248, 255, 0.48)');
    grad.addColorStop(0.35, 'rgba(186, 230, 253, 0.26)');
    grad.addColorStop(0.65, 'rgba(125, 211, 252, 0.10)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 512);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  } catch {
    return null;
  }
}

/**
 * Generates a soft ground contact light pool texture with gaussian radial decay.
 */
function createGroundLightPoolTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined' || !document.createElement) return null;
  try {
    const canvas = document.createElement('canvas');
    if (!canvas.getContext) return null;
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const grad = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
    grad.addColorStop(0, 'rgba(255, 250, 240, 0.55)');
    grad.addColorStop(0.22, 'rgba(224, 242, 254, 0.35)');
    grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.14)');
    grad.addColorStop(0.8, 'rgba(14, 165, 233, 0.03)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  } catch {
    return null;
  }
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
  const [spotlightEnabled, setSpotlightEnabled] = useState(true);

  const autoRotateRef = useRef(autoRotate);
  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const chipGroupRef = useRef<THREE.Group | null>(null);

  // Spotlight elements refs for instant interactive toggling without remounting WebGL
  const spotLightRef = useRef<THREE.SpotLight | null>(null);
  const beamGroupRef = useRef<THREE.Group | null>(null);
  const beamMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const groundPoolMeshRef = useRef<THREE.Mesh | null>(null);
  const fixtureLensMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  // Drag interaction state (Pointer & Touch for mobile phones & desktop)
  const isDraggingRef = useRef(false);
  const prevMousePos = useRef({ x: 0, y: 0 });

  // Sync spotlight toggle state with Three.js elements
  useEffect(() => {
    if (spotLightRef.current) {
      spotLightRef.current.intensity = spotlightEnabled ? 5.2 : 0.0;
    }
    if (beamGroupRef.current) {
      beamGroupRef.current.visible = spotlightEnabled;
    }
    if (groundPoolMeshRef.current) {
      groundPoolMeshRef.current.visible = spotlightEnabled;
    }
    if (fixtureLensMatRef.current) {
      fixtureLensMatRef.current.emissiveIntensity = spotlightEnabled ? 2.8 : 0.0;
    }
  }, [spotlightEnabled]);

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 360;
    const height = container.clientHeight || 280;

    // 1. Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x0e131d);

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 3.4, 5.2);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // 3. High-Fidelity Renderer setup with Soft Shadow Mapping and ACES Tone Mapping
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    rendererRef.current = renderer;
    container.replaceChildren(renderer.domElement);

    // 4. Realistic Lighting Architecture

    // A. Ambient Studio Fill (Subtle baseline illumination)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.38);
    scene.add(ambientLight);

    // B. Primary Overhead Studio Key Spotlight (Realistic PBR Illumination)
    const spotPos = new THREE.Vector3(2.2, 5.2, 2.4);
    const targetObj = new THREE.Object3D();
    targetObj.position.set(0, 0, 0);
    scene.add(targetObj);

    const spotLight = new THREE.SpotLight(0xfffbf0, spotlightEnabled ? 5.2 : 0.0, 22, Math.PI / 4.8, 0.52, 1.8);
    spotLight.position.copy(spotPos);
    spotLight.target = targetObj;
    spotLight.castShadow = true;
    spotLight.shadow.mapSize.width = 2048;
    spotLight.shadow.mapSize.height = 2048;
    spotLight.shadow.camera.near = 0.5;
    spotLight.shadow.camera.far = 16;
    spotLight.shadow.camera.fov = 36;
    spotLight.shadow.bias = -0.0004;
    spotLight.shadow.normalBias = 0.02;
    spotLight.shadow.radius = 2.4;
    scene.add(spotLight);
    spotLightRef.current = spotLight;

    // C. Physical Studio Spotlight Fixture Head (Realistic 3D Lamp Housing & Glowing Lens)
    const fixtureGroup = new THREE.Group();
    fixtureGroup.position.copy(spotPos);
    const fixtureAimDir = new THREE.Vector3(0, 0, 0).sub(spotPos).normalize();
    fixtureGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), fixtureAimDir);

    // Lamp Barrel Body
    const bodyGeo = new THREE.CylinderGeometry(0.22, 0.26, 0.5, 20);
    bodyGeo.translate(0, 0.25, 0);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x18202c, roughness: 0.35, metalness: 0.85 });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    fixtureGroup.add(bodyMesh);

    // Bezel Ring
    const ringGeo = new THREE.TorusGeometry(0.22, 0.03, 12, 24);
    ringGeo.rotateX(Math.PI / 2);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.2, metalness: 0.9 });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    fixtureGroup.add(ringMesh);

    // Glowing Emitter Lens Face
    const lensGeo = new THREE.CircleGeometry(0.2, 24);
    lensGeo.rotateX(-Math.PI / 2);
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfffaf0,
      emissiveIntensity: spotlightEnabled ? 2.8 : 0.0,
      roughness: 0.1,
    });
    fixtureLensMatRef.current = lensMat;
    const lensMesh = new THREE.Mesh(lensGeo, lensMat);
    fixtureGroup.add(lensMesh);

    // Mounting Bracket Yoke
    const yokeGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.4, 8);
    yokeGeo.translate(0, 0.5, 0);
    const yokeMat = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.5, metalness: 0.8 });
    const yokeMesh = new THREE.Mesh(yokeGeo, yokeMat);
    fixtureGroup.add(yokeMesh);

    scene.add(fixtureGroup);

    // D. Volumetric Light Cone (Atmospheric Spotlight Beam in 3D Space)
    const beamTarget = new THREE.Vector3(0, -0.6, 0);
    const beamDist = spotPos.distanceTo(beamTarget);
    const beamGeo = new THREE.CylinderGeometry(0.12, 2.35, beamDist, 32, 4, true);
    beamGeo.translate(0, -beamDist / 2, 0);

    const beamTex = createVolumetricBeamTexture();
    const beamMat = beamTex
      ? new THREE.MeshBasicMaterial({
          map: beamTex,
          transparent: true,
          opacity: 0.38,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      : new THREE.MeshBasicMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.12,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
    beamMatRef.current = beamMat;

    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    const beamGroup = new THREE.Group();
    beamGroup.position.copy(spotPos);
    const beamDir = new THREE.Vector3().subVectors(beamTarget, spotPos).normalize();
    beamGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), beamDir);
    beamGroup.add(beamMesh);
    beamGroup.visible = spotlightEnabled;
    beamGroupRef.current = beamGroup;
    scene.add(beamGroup);

    // E. Realistic Studio Ground Floor with Shadow Reception & Radial Light Pool
    const floorGeo = new THREE.PlaneGeometry(16, 16);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x0c1017, roughness: 0.88, metalness: 0.15 });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -1.21;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Ground light pool (soft illuminated circle on floor)
    const poolGeo = new THREE.PlaneGeometry(5.2, 5.2);
    poolGeo.rotateX(-Math.PI / 2);
    const poolTex = createGroundLightPoolTexture();
    const poolMat = poolTex
      ? new THREE.MeshBasicMaterial({
          map: poolTex,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      : new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.1,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
    const poolMesh = new THREE.Mesh(poolGeo, poolMat);
    poolMesh.position.set(0.12, -1.205, 0.12);
    poolMesh.visible = spotlightEnabled;
    groundPoolMeshRef.current = poolMesh;
    scene.add(poolMesh);

    // F. Secondary Cool-Toned Rim Spotlight (Defines back edge geometry & pins)
    const rimSpot = new THREE.SpotLight(0x38bdf8, 1.3, 18, Math.PI / 3.8, 0.65, 1.8);
    rimSpot.position.set(-3.2, 4.2, -2.8);
    rimSpot.target = targetObj;
    rimSpot.castShadow = false;
    scene.add(rimSpot);

    // G. Dynamic Simulation Activity Indicator Point Light
    const statusPointLight = new THREE.PointLight(isSimActive ? 0x34d399 : 0x60a5fa, 1.6, 8);
    statusPointLight.position.set(0, 1.8, 1.8);
    scene.add(statusPointLight);

    // Ground Reference Grid
    const grid = new THREE.GridHelper(10, 20, 0x374151, 0x1e293b);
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

    // Enable castShadow and receiveShadow on all meshes in the 3D component model
    chipGroup.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    // 6. Canvas Mouse & Touch Dragging (Works seamlessly on desktop mouse and smartphone touch)
    const domEl = renderer.domElement;
    domEl.style.touchAction = 'none'; // Essential: prevent smartphone page scrolling while dragging 3D model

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

    // Animation Loop with Subtle Atmospheric Breathing
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (autoRotateRef.current && chipGroupRef.current && !isDraggingRef.current) {
        chipGroupRef.current.rotation.y += 0.008;
      }

      // Subtle atmospheric beam pulsation
      if (beamMatRef.current && spotlightEnabled) {
        const time = performance.now() * 0.001;
        beamMatRef.current.opacity = 0.36 + Math.sin(time * 1.5) * 0.025;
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
  }, [componentId, isSimActive, snapshot, lastResult, currentInstruction]);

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
    <div className="relative w-full h-[260px] sm:h-[280px] bg-[#0e131d] rounded-xl overflow-hidden border border-[#374151] select-none touch-none shadow-inner">
      {/* 3D Canvas Mount Point */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing touch-none" />

      {/* Floating 3D Navigation & Realistic Spotlight Controls */}
      <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-[#1F2937]/90 backdrop-blur p-1 rounded-lg border border-[#374151] shadow-md z-10">
        {/* Realistic Studio Spotlight Toggle */}
        <button
          onClick={() => setSpotlightEnabled(!spotlightEnabled)}
          className={`px-2 py-1.5 rounded transition-colors cursor-pointer flex items-center gap-1 text-[10px] font-mono font-bold ${
            spotlightEnabled 
              ? 'bg-[#064E3B] text-[#34D399] border border-[#059669]/40 shadow-sm' 
              : 'text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#263342]'
          }`}
          title={spotlightEnabled ? 'Disable Studio Spotlight' : 'Enable Studio Spotlight'}
        >
          <Lightbulb className={`w-3.5 h-3.5 ${spotlightEnabled ? 'fill-[#34D399]/30 text-[#34D399]' : ''}`} />
          <span>Spotlight</span>
        </button>

        {/* Auto-Rotation Toggle */}
        <button
          onClick={() => setAutoRotate(!autoRotate)}
          className={`p-1.5 rounded transition-colors cursor-pointer ${
            autoRotate ? 'bg-[#064E3B] text-[#34D399]' : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
          }`}
          title="Toggle Auto Rotation"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>

        {/* Zoom Controls */}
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

        {/* View Angle Presets */}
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

      {/* Silkscreen Hardware Specifications & Illumination Indicator */}
      <div className="absolute bottom-2.5 left-3 text-[11px] font-mono pointer-events-none z-10">
        <div className="flex items-center gap-2">
          <span className="text-[#34D399] font-bold tracking-wider">{chipModel || 'IC SILICON HARDWARE'}</span>
          {spotlightEnabled && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#064E3B]/80 text-[#34D399] border border-[#059669]/30 font-semibold tracking-tight">
              Studio Spotlight
            </span>
          )}
        </div>
        <div className="text-[10px] text-[#9CA3AF]">
          <span className="sm:hidden">Touch &amp; Drag to rotate • Realistic Lighting</span>
          <span className="hidden sm:inline">Photorealistic 3D Physical Model • Studio Spotlight Illumination</span>
        </div>
      </div>
    </div>
  );
};