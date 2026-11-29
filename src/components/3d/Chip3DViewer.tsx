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

/**
 * Procedurally generates a lightweight studio reflection environment map.
 * This provides 360-degree specular gloss and realistic reflections to all
 * chip surfaces (ceramic IC packages, metallic pins, gold leads, and die windows).
 */
function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // 1. Studio ambient backdrop gradient (dark tech lab ambient)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 256);
    bgGrad.addColorStop(0, '#1e293b');
    bgGrad.addColorStop(0.35, '#0f172a');
    bgGrad.addColorStop(0.65, '#090d16');
    bgGrad.addColorStop(1, '#020617');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 512, 256);

    // 2. Main Key Light Softbox (Top-center overhead bank: high-intensity white highlight for metallic specular sheen)
    const softboxKey = ctx.createRadialGradient(256, 35, 10, 256, 35, 140);
    softboxKey.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    softboxKey.addColorStop(0.3, 'rgba(240, 249, 255, 0.9)');
    softboxKey.addColorStop(0.7, 'rgba(186, 230, 253, 0.35)');
    softboxKey.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = softboxKey;
    ctx.fillRect(0, 0, 512, 175);

    // 3. Crisp Secondary Softbox (Left-side high softbox for dual specular catch-lights on pins)
    const softboxLeft = ctx.createRadialGradient(90, 70, 5, 90, 70, 100);
    softboxLeft.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    softboxLeft.addColorStop(0.4, 'rgba(56, 189, 248, 0.55)');
    softboxLeft.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = softboxLeft;
    ctx.fillRect(0, 0, 260, 180);

    // 4. Accent Warm/Cyan Edge Catchlight (Right-side rear strip)
    const softboxRight = ctx.createRadialGradient(420, 65, 5, 420, 65, 95);
    softboxRight.addColorStop(0, 'rgba(255, 250, 235, 0.95)');
    softboxRight.addColorStop(0.35, 'rgba(245, 158, 11, 0.45)');
    softboxRight.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = softboxRight;
    ctx.fillRect(260, 0, 252, 180);

    // 5. Floor horizon reflection line (subtle studio floor bounce)
    const floorBounce = ctx.createLinearGradient(0, 180, 0, 256);
    floorBounce.addColorStop(0, 'rgba(30, 41, 59, 0.4)');
    floorBounce.addColorStop(0.5, 'rgba(51, 65, 85, 0.7)');
    floorBounce.addColorStop(1, 'rgba(15, 23, 42, 0.9)');
    ctx.fillStyle = floorBounce;
    ctx.fillRect(0, 180, 512, 76);
  }

  const canvasTexture = new THREE.CanvasTexture(canvas);
  canvasTexture.mapping = THREE.EquirectangularReflectionMapping;
  canvasTexture.colorSpace = THREE.SRGBColorSpace;
  canvasTexture.needsUpdate = true;

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const renderTarget = pmremGenerator.fromEquirectangular(canvasTexture);

  canvasTexture.dispose();
  pmremGenerator.dispose();

  return renderTarget.texture;
}

/**
 * Generates an ambient occlusion contact drop-shadow texture.
 * Fades smoothly outward to anchor physical chips to the inspection surface.
 */
function createContactShadowTexture(size: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const center = size / 2;
    const grad = ctx.createRadialGradient(center, center, size * 0.08, center, center, size * 0.48);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
    grad.addColorStop(0.28, 'rgba(0, 0, 0, 0.65)');
    grad.addColorStop(0.60, 'rgba(0, 0, 0, 0.22)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a clean laser-etched circular reticle for the inspection turntable.
 */
function createStageReticleTexture(size: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const c = size / 2;
    // Circular calibration rings
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.lineWidth = 1.5;
    [c * 0.35, c * 0.65, c * 0.92].forEach((r) => {
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Radial degree tick marks (every 15 degrees)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const rInner = c * 0.86;
      const rOuter = c * 0.94;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(angle) * rInner, c + Math.sin(angle) * rInner);
      ctx.lineTo(c + Math.cos(angle) * rOuter, c + Math.sin(angle) * rOuter);
      ctx.stroke();
    }

    // Center alignment crosshairs
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.beginPath();
    ctx.moveTo(c - 22, c);
    ctx.lineTo(c + 22, c);
    ctx.moveTo(c, c - 22);
    ctx.lineTo(c, c + 22);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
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

  // Spherical camera orbit controller state (prevents Gimbal-lock tumbling and floor clipping)
  const orbitRef = useRef({
    azimuth: 0.65,
    elevation: 0.50,
    distance: 6.2,
    targetAzimuth: 0.65,
    targetElevation: 0.50,
    targetDistance: 6.2,
    minDistance: 3.2,
    maxDistance: 13.0,
    baseDistance: 6.2,
    targetCenter: new THREE.Vector3(0, 0.35, 0),
  });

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
    scene.background = new THREE.Color(0x0e131f);

    // 2. Camera setup with realistic perspective
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    cameraRef.current = camera;

    // 3. Renderer setup with PBR Tone Mapping & Exposure
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    rendererRef.current = renderer;
    container.replaceChildren(renderer.domElement);

    // 4. Studio Environment Reflection Map
    const envTexture = createStudioEnvironment(renderer);
    scene.environment = envTexture;

    // 5. Studio Multi-Point Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.25);
    scene.add(ambientLight);

    // Key Studio Light: neutral daylight on top surfaces, package bevels, and silkscreen
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(6, 12, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    // Fill Light: soft cool fill to illuminate side pins
    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 1.6);
    fillLight.position.set(-6, 7, 5);
    scene.add(fillLight);

    // Rim / Edge Light: creates high-angle specular separation along chamfered edges
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 2.0);
    rimLight.position.set(2, 9, -7);
    scene.add(rimLight);

    // Bounce Light: illuminates underneath the chip and pins
    const bounceLight = new THREE.DirectionalLight(0x94a3b8, 0.9);
    bounceLight.position.set(0, -6, 2);
    scene.add(bounceLight);

    // Dynamic Status Point Light
    const pointLight = new THREE.PointLight(isSimActive ? 0x34d399 : 0x38bdf8, 2.5, 12);
    pointLight.position.set(0, 2.5, 2);
    scene.add(pointLight);

    // 6. Construct Component-Specific 3D Physical Model via Registry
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

    // Compute precise bounding box to center the model and align its base
    chipGroup.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(chipGroup);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    // Center horizontally on X and Z
    chipGroup.position.x = -center.x;
    chipGroup.position.z = -center.z;
    // Align lowest pin/base point so it rests cleanly at y = 0.05 on the plinth surface
    chipGroup.position.y = -box.min.y + 0.05;

    // Position orbit target at the chip's vertical center
    const visualCenterY = (size.y / 2) + 0.05;
    orbitRef.current.targetCenter.set(0, visualCenterY, 0);

    // Calculate optimal camera distance dynamically to prevent ANY top/bottom/side clipping
    const maxDim = Math.max(size.x, size.y * 1.6, size.z);
    const aspect = width / height;
    const fovRad = camera.fov * (Math.PI / 180);
    const vFitDist = (maxDim / 2) / Math.tan(fovRad / 2);
    const hFitDist = vFitDist / Math.max(aspect, 0.6);
    const optimalDistance = Math.max(vFitDist, hFitDist) * 1.55;
    const finalDistance = Math.max(optimalDistance, 5.8);

    orbitRef.current.baseDistance = finalDistance;
    orbitRef.current.distance = finalDistance;
    orbitRef.current.targetDistance = finalDistance;
    orbitRef.current.minDistance = finalDistance * 0.55;
    orbitRef.current.maxDistance = finalDistance * 1.85;

    // 7. Inspection Workbench Pedestal (Semi-conductor probe stage plinth)
    const stageRadius = Math.max(size.x, size.z) * 0.9 + 1.8;
    const stageGeo = new THREE.CylinderGeometry(stageRadius, stageRadius + 0.15, 0.12, 64);
    const stageMat = new THREE.MeshStandardMaterial({
      color: 0x131a27,
      roughness: 0.35,
      metalness: 0.55,
    });
    const stage = new THREE.Mesh(stageGeo, stageMat);
    stage.position.y = -0.06; // Plinth surface sits at y = 0
    stage.receiveShadow = true;
    scene.add(stage);

    // Laser calibration alignment reticle rings on the stage top surface
    const stageTexture = createStageReticleTexture(512);
    const stageRingGeo = new THREE.PlaneGeometry(stageRadius * 1.95, stageRadius * 1.95);
    const stageRingMat = new THREE.MeshStandardMaterial({
      map: stageTexture,
      transparent: true,
      opacity: 0.85,
      roughness: 0.4,
      metalness: 0.3,
    });
    const stageRing = new THREE.Mesh(stageRingGeo, stageRingMat);
    stageRing.rotation.x = -Math.PI / 2;
    stageRing.position.y = 0.002;
    scene.add(stageRing);

    // Realistic Contact Ambient Occlusion Drop Shadow directly beneath the chip
    const shadowGeo = new THREE.PlaneGeometry(Math.max(size.x + 1.2, 3.2), Math.max(size.z + 1.2, 2.4));
    const shadowTexture = createContactShadowTexture(256);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.004;
    scene.add(contactShadow);

    // 8. Canvas Mouse & Touch Dragging (Spherical orbit: smooth, natural, and never tumbling)
    const domEl = renderer.domElement;
    domEl.style.touchAction = 'none'; // Essential: prevent smartphone page scrolling when touching 3D model

    const handleStart = (clientX: number, clientY: number) => {
      isDraggingRef.current = true;
      prevMousePos.current = { x: clientX, y: clientY };
      setAutoRotate(false);
    };

    const handleMove = (clientX: number, clientY: number) => {
      if (!isDraggingRef.current) return;
      const deltaX = clientX - prevMousePos.current.x;
      const deltaY = clientY - prevMousePos.current.y;

      // Horizontal drag smoothly rotates azimuth around the vertical world Y axis
      orbitRef.current.targetAzimuth += deltaX * 0.009;

      // Vertical drag smoothly adjusts elevation pitch
      // Clamped strictly to [0.12, 1.48] radians (approx 7 deg to 85 deg)
      // This ensures the camera NEVER drops below the floor plane or inverts upside down!
      orbitRef.current.targetElevation = Math.max(
        0.12,
        Math.min(1.48, orbitRef.current.targetElevation + deltaY * 0.007)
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
      } catch (_) { }
    };

    const onPointerMove = (e: PointerEvent) => {
      handleMove(e.clientX, e.clientY);
    };

    const onPointerUp = (e: PointerEvent) => {
      handleEnd();
      try {
        domEl.releasePointerCapture(e.pointerId);
      } catch (_) { }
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

    // Smooth Mouse Wheel Zoom along spherical orbit radius
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomDelta = e.deltaY * 0.006;
      orbitRef.current.targetDistance = Math.max(
        orbitRef.current.minDistance,
        Math.min(orbitRef.current.maxDistance, orbitRef.current.targetDistance + zoomDelta)
      );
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

    // Animation Loop with smooth inertial damping
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (autoRotate && !isDraggingRef.current) {
        orbitRef.current.targetAzimuth += 0.005;
      }

      // Smooth damping interpolation
      const orbit = orbitRef.current;
      orbit.azimuth += (orbit.targetAzimuth - orbit.azimuth) * 0.10;
      orbit.elevation += (orbit.targetElevation - orbit.elevation) * 0.10;
      orbit.distance += (orbit.targetDistance - orbit.distance) * 0.10;

      // Spherical to Cartesian coordinate transformation
      const x = orbit.targetCenter.x + orbit.distance * Math.cos(orbit.elevation) * Math.sin(orbit.azimuth);
      const y = orbit.targetCenter.y + orbit.distance * Math.sin(orbit.elevation);
      const z = orbit.targetCenter.z + orbit.distance * Math.cos(orbit.elevation) * Math.cos(orbit.azimuth);

      camera.position.set(x, y, z);
      camera.lookAt(orbit.targetCenter);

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
      envTexture.dispose();
      stageTexture.dispose();
      shadowTexture.dispose();
      renderer.dispose();
    };
  }, [componentId, autoRotate, isSimActive, snapshot, lastResult, currentInstruction]);

  const setViewPreset = (preset: 'iso' | 'top' | 'side') => {
    setAutoRotate(false);
    if (preset === 'iso') {
      orbitRef.current.targetAzimuth = Math.PI / 4;
      orbitRef.current.targetElevation = 0.55;
      orbitRef.current.targetDistance = orbitRef.current.baseDistance;
    } else if (preset === 'top') {
      orbitRef.current.targetElevation = 1.48;
      orbitRef.current.targetDistance = orbitRef.current.baseDistance * 0.95;
    } else if (preset === 'side') {
      orbitRef.current.targetElevation = 0.16;
      orbitRef.current.targetDistance = orbitRef.current.baseDistance * 1.05;
    }
  };

  const handleZoom = (direction: 'in' | 'out') => {
    const delta = direction === 'in' ? -0.8 : 0.8;
    orbitRef.current.targetDistance = Math.max(
      orbitRef.current.minDistance,
      Math.min(orbitRef.current.maxDistance, orbitRef.current.targetDistance + delta)
    );
  };

  return (
    <div className="relative w-full h-[260px] sm:h-[280px] bg-[#111827] rounded-xl overflow-hidden border border-[#374151] select-none touch-none">
      {/* 3D Canvas Mount Point */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing touch-none" />

      {/* Floating 3D Navigation Controls */}
      <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-[#1F2937]/90 backdrop-blur p-1 rounded-lg border border-[#374151] shadow-md z-10">
        <button
          onClick={() => setAutoRotate(!autoRotate)}
          className={`p-1.5 rounded transition-colors cursor-pointer ${autoRotate ? 'bg-[#064E3B] text-[#34D399]' : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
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