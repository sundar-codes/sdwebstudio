import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { WheelChapterPalette } from '../../data/wheelChapters';

interface GoldenWheelCanvasProps {
  chapterIndex: number;
  replayToken: number;
  palette: WheelChapterPalette;
  modelUrl?: string;
  onTurnStart?: () => void;
  onTurnComplete?: () => void;
}

// Automatically detects any user-supplied .glb/.gltf placed in src/assets/models/ without issuing failing network requests
const bundledModels = import.meta.glob('../../assets/models/*.{glb,gltf}', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function resolveBundledModelUrl(): string | null {
  const entries = Object.values(bundledModels);
  return entries.length > 0 ? entries[0] : null;
}

function checkWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Builds the temporary procedural 3D golden 8-spoked adaptation wheel
 * when a custom GLB/GLTF asset has not yet been supplied.
 */
function buildProceduralGoldenWheel(): THREE.Group {
  const wheelGroup = new THREE.Group();

  const goldPrimary = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#D4AF37'),
    metalness: 0.92,
    roughness: 0.22,
    emissive: new THREE.Color('#4A360B'),
    emissiveIntensity: 0.22,
  });

  const goldHighlight = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#F3DE9D'),
    metalness: 0.95,
    roughness: 0.16,
    emissive: new THREE.Color('#5E4510'),
    emissiveIntensity: 0.28,
  });

  const goldBronze = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#9F7D38'),
    metalness: 0.88,
    roughness: 0.34,
  });

  // Outer sculpted rim
  const outerRim = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.145, 28, 96), goldPrimary);
  wheelGroup.add(outerRim);

  // Stepped bevel rims
  const rimAccentFront = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.04, 16, 96), goldHighlight);
  rimAccentFront.position.z = 0.125;
  wheelGroup.add(rimAccentFront);

  const rimAccentBack = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.04, 16, 96), goldHighlight);
  rimAccentBack.position.z = -0.125;
  wheelGroup.add(rimAccentBack);

  // Inner concentric structural ring
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.065, 20, 72), goldBronze);
  wheelGroup.add(innerRing);

  // Central hub assembly
  const hubBody = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 36), goldPrimary);
  hubBody.rotation.x = Math.PI / 2;
  wheelGroup.add(hubBody);

  const hubCollar = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 16, 48), goldHighlight);
  hubCollar.position.z = 0.1;
  wheelGroup.add(hubCollar);

  const hubCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 1), goldHighlight);
  hubCore.scale.set(1, 1, 0.55);
  hubCore.position.z = 0.14;
  wheelGroup.add(hubCore);

  // Eight radial spokes + handle finials (45deg intervals)
  const spokeCount = 8;
  const spokeGeo = new THREE.CylinderGeometry(0.055, 0.07, 2.38, 18);
  const collarGeo = new THREE.TorusGeometry(0.11, 0.032, 14, 24);
  const finialGeo = new THREE.SphereGeometry(0.185, 24, 24);

  for (let i = 0; i < spokeCount; i++) {
    const angle = (i / spokeCount) * Math.PI * 2;
    const spokeHolder = new THREE.Group();
    spokeHolder.rotation.z = angle;

    const spoke = new THREE.Mesh(spokeGeo, goldPrimary);
    spoke.position.y = 1.48;
    spokeHolder.add(spoke);

    const collar = new THREE.Mesh(collarGeo, goldBronze);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 2.28;
    spokeHolder.add(collar);

    const finial = new THREE.Mesh(finialGeo, goldHighlight);
    finial.position.y = 2.66;
    spokeHolder.add(finial);

    wheelGroup.add(spokeHolder);
  }

  return wheelGroup;
}

export const GoldenWheelCanvas: React.FC<GoldenWheelCanvasProps> = ({
  chapterIndex,
  replayToken,
  palette,
  modelUrl,
  onTurnStart,
  onTurnComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglAvailable] = useState<boolean>(() => checkWebGLSupport());
  const [modelSource, setModelSource] = useState<'loading' | 'glb' | 'procedural'>('loading');

  const wheelRootRef = useRef<THREE.Group | null>(null);
  const accentLightRef = useRef<THREE.PointLight | null>(null);
  const particleMatRef = useRef<THREE.PointsMaterial | null>(null);
  const particleBoostRef = useRef<number>(0);
  const prevChapterRef = useRef<number>(chapterIndex);
  const prevReplayRef = useRef<number>(replayToken);
  const onTurnStartRef = useRef(onTurnStart);
  const onTurnCompleteRef = useRef(onTurnComplete);

  onTurnStartRef.current = onTurnStart;
  onTurnCompleteRef.current = onTurnComplete;

  useEffect(() => {
    if (!webglAvailable || !mountRef.current) return;

    const container = mountRef.current;
    const width = container.clientWidth || 340;
    const height = container.clientHeight || 340;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();

    const computeCameraZ = (aspect: number) => (aspect < 1 ? 9.6 / Math.max(aspect, 0.72) : 9.6);

    const initialAspect = width / height;
    const camera = new THREE.PerspectiveCamera(36, initialAspect, 0.1, 100);
    camera.position.set(0, 0, computeCameraZ(initialAspect));

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight('#FFF5DB', 0.85);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight('#FFE5A3', 2.6);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#C2A878', 1.8);
    rimLight.position.set(-5, -4, -3);
    scene.add(rimLight);

    const chapterAccentLight = new THREE.PointLight(palette.particleHex, 2.2, 18);
    chapterAccentLight.position.set(0, 2.5, 4);
    scene.add(chapterAccentLight);
    accentLightRef.current = chapterAccentLight;

    const particleCount = 110;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 2.4 + Math.random() * 2.4;
      const theta = Math.random() * Math.PI * 2;
      particlePositions[i * 3] = Math.cos(theta) * r;
      particlePositions[i * 3 + 1] = Math.sin(theta) * r;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 2.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color(palette.particleHex),
      size: 0.05,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    particleMatRef.current = particleMat;
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const wheelHolder = new THREE.Group();
    wheelHolder.rotation.x = 0.16;
    wheelHolder.rotation.y = -0.18;
    scene.add(wheelHolder);

    const wheelPivot = new THREE.Group();
    wheelPivot.rotation.z = -(chapterIndex * (Math.PI / 4));
    wheelHolder.add(wheelPivot);
    wheelRootRef.current = wheelPivot;

    let isDisposed = false;

    const resolvedModelUrl = modelUrl || resolveBundledModelUrl();

    const attachModel = async () => {
      if (resolvedModelUrl) {
        try {
          const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
          if (isDisposed) return;

          const loader = new GLTFLoader();
          loader.load(
            resolvedModelUrl,
            (gltf) => {
              if (isDisposed) return;
              const model = gltf.scene;
              const box = new THREE.Box3().setFromObject(model);
              const size = new THREE.Vector3();
              box.getSize(size);
              const maxDim = Math.max(size.x, size.y, size.z) || 1;
              const scale = 5.4 / maxDim;
              model.scale.setScalar(scale);

              const centeredBox = new THREE.Box3().setFromObject(model);
              const center = new THREE.Vector3();
              centeredBox.getCenter(center);
              model.position.sub(center);

              wheelPivot.add(model);
              setModelSource('glb');
            },
            undefined,
            () => {
              if (isDisposed) return;
              wheelPivot.add(buildProceduralGoldenWheel());
              setModelSource('procedural');
            }
          );
          return;
        } catch {
          if (isDisposed) return;
        }
      }

      wheelPivot.add(buildProceduralGoldenWheel());
      setModelSource('procedural');
    };

    attachModel();

    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.3;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.24;
    };
    container.addEventListener('pointermove', handlePointerMove, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          const aspect = w / h;
          camera.aspect = aspect;
          camera.position.z = computeCameraZ(aspect);
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
        }
      }
    });
    resizeObserver.observe(container);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        wheelHolder.rotation.y += (-0.18 + pointerX - wheelHolder.rotation.y) * 0.04;
        wheelHolder.rotation.x += (0.16 + pointerY - wheelHolder.rotation.x) * 0.04;
        wheelHolder.position.y = Math.sin(elapsed * 1.1) * 0.05;

        const speed = 0.05 + particleBoostRef.current * 0.45;
        particles.rotation.z += speed * 0.008;
        particleBoostRef.current *= 0.94;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          mat.dispose();
        }
      });

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglAvailable, modelUrl]);

  useEffect(() => {
    if (accentLightRef.current) {
      accentLightRef.current.color.set(palette.particleHex);
    }
    if (particleMatRef.current) {
      particleMatRef.current.color.set(palette.particleHex);
    }
  }, [palette.particleHex]);

  useEffect(() => {
    const wheelPivot = wheelRootRef.current;
    if (!wheelPivot) return;

    const isChapterChange = prevChapterRef.current !== chapterIndex;
    const isReplay = prevReplayRef.current !== replayToken;

    prevChapterRef.current = chapterIndex;
    prevReplayRef.current = replayToken;

    if (!isChapterChange && !isReplay) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targetRotation = -(chapterIndex * (Math.PI / 4));

    if (prefersReducedMotion) {
      wheelPivot.rotation.z = targetRotation;
      onTurnStartRef.current?.();
      onTurnCompleteRef.current?.();
      return;
    }

    onTurnStartRef.current?.();
    particleBoostRef.current = 1.0;

    gsap.killTweensOf(wheelPivot.rotation);

    if (isReplay) {
      wheelPivot.rotation.z = targetRotation + Math.PI / 4;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        onTurnCompleteRef.current?.();
      },
    });

    tl.to(wheelPivot.rotation, {
      z: targetRotation - 0.045,
      duration: 0.62,
      ease: 'power3.inOut',
    }).to(wheelPivot.rotation, {
      z: targetRotation,
      duration: 0.14,
      ease: 'back.out(2.2)',
    });

    if (accentLightRef.current) {
      gsap.fromTo(
        accentLightRef.current,
        { intensity: 4.5 },
        { intensity: 2.2, duration: 0.85, ease: 'power2.out' }
      );
    }
  }, [chapterIndex, replayToken]);

  if (!webglAvailable) {
    return (
      <div className="w-full aspect-square max-h-[300px] sm:max-h-[380px] md:max-h-[440px] flex flex-col items-center justify-center p-6 text-center rounded-3xl border border-[#C2A878]/25 bg-black/40">
        <div className="w-24 h-24 rounded-full border-2 border-[#C2A878]/60 flex items-center justify-center mb-4">
          <span className="font-serif text-2xl text-[#C2A878]">0{chapterIndex}</span>
        </div>
        <p className="font-sans text-xs uppercase tracking-[0.2em] text-[#C2A878]">
          3D WebGL Fallback Active
        </p>
        <p className="font-sans text-xs text-[#9CA3AF] mt-2 max-w-xs">
          Your device or browser has WebGL disabled. Chapter progression and controls remain fully accessible.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-square max-h-[300px] sm:max-h-[380px] md:max-h-[440px] select-none">
      {/* Radial ambient halo behind the 3D Golden Wheel */}
      <div
        className="absolute inset-8 rounded-full blur-[80px] pointer-events-none transition-colors duration-700"
        style={{ backgroundColor: palette.glowPrimary }}
        aria-hidden="true"
      />

      {/* Interactive 3D Canvas Container */}
      <div
        ref={mountRef}
        className="relative z-10 w-full h-full"
        aria-label={`Interactive 3D Golden Wheel — Chapter ${chapterIndex}`}
      />

      {/* Transparent model integration badge */}
      {modelSource !== 'loading' && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 pointer-events-none whitespace-nowrap">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-black/50 border border-white/[0.06] font-mono text-[9px] tracking-widest uppercase text-[#9CA3AF]/60">
            {modelSource === 'glb' ? '3D GLB Asset' : '3D Procedural WebGL Wheel'}
          </span>
        </div>
      )}
    </div>
  );
};
