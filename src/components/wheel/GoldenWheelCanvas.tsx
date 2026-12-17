import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { WheelChapterPalette } from '../../data/wheelChapters';

interface GoldenWheelCanvasProps {
  chapterIndex: number;
  replayToken: number;
  palette: WheelChapterPalette;
  modelUrl?: string;
  onTurnStart?: () => void;
  onTurnComplete?: () => void;
  onWheelClick?: () => void;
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
 * Generates a fine procedural brushed-metal bump map so gilded surfaces catch realistic directional micro-reflections.
 */
function createBrushedMetalTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y++) {
      const shade = 110 + Math.floor(Math.random() * 36);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, size, 1);
    }
    for (let i = 0; i < 400; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const len = 8 + Math.random() * 24;
      const tone = Math.random() > 0.5 ? 165 : 92;
      ctx.fillStyle = `rgba(${tone},${tone},${tone},0.28)`;
      ctx.fillRect(x, y, len, 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/**
 * Creates a chamfered annular ring mesh via ExtrudeGeometry with outer radius, inner hole, and architectural bevels.
 */
function createBeveledRingGeometry(
  innerRadius: number,
  outerRadius: number,
  depth: number,
  bevelSize: number,
  bevelThickness: number
): THREE.ExtrudeGeometry {
  const outerShape = new THREE.Shape();
  outerShape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);

  const holePath = new THREE.Path();
  holePath.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  outerShape.holes.push(holePath);

  const geo = new THREE.ExtrudeGeometry(outerShape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize,
    bevelThickness,
    curveSegments: 96,
  });
  geo.center();
  return geo;
}

/**
 * Builds an intricate Mahoraga-inspired eight-handled Dharma Wheel (Dharmachakra) mesh
 * with stepped antique-gold bevel rings, central mechanical core, rim saddle lugs, and turned lotus finials.
 */
function buildMahoragaDharmaWheel(): {
  group: THREE.Group;
  bumpMap: THREE.CanvasTexture;
} {
  const wheelGroup = new THREE.Group();
  const bumpMap = createBrushedMetalTexture();

  const burnishedGold = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#CFA958'),
    metalness: 0.94,
    roughness: 0.24,
    bumpMap,
    bumpScale: 0.008,
    envMapIntensity: 1.35,
  });

  const radiantGold = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#EDD187'),
    metalness: 0.96,
    roughness: 0.16,
    bumpMap,
    bumpScale: 0.005,
    envMapIntensity: 1.5,
  });

  const shadowedBronze = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#6F5222'),
    metalness: 0.88,
    roughness: 0.42,
    bumpMap,
    bumpScale: 0.01,
    envMapIntensity: 1.1,
  });

  // 1. Primary sculpted architectural outer Dharma ring
  const mainOuterRim = new THREE.Mesh(
    createBeveledRingGeometry(1.66, 2.08, 0.17, 0.045, 0.055),
    burnishedGold
  );
  mainOuterRim.castShadow = true;
  mainOuterRim.receiveShadow = true;
  wheelGroup.add(mainOuterRim);

  // Recessed bronze channel inlay on both front and back outer faces
  const frontInlay = new THREE.Mesh(
    createBeveledRingGeometry(1.78, 1.95, 0.02, 0.01, 0.01),
    shadowedBronze
  );
  frontInlay.position.z = 0.125;
  wheelGroup.add(frontInlay);

  const backInlay = frontInlay.clone();
  backInlay.position.z = -0.125;
  wheelGroup.add(backInlay);

  // Bright chamfered lip edges framing the inlay
  const frontLipInner = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.026, 16, 96),
    radiantGold
  );
  frontLipInner.position.z = 0.135;
  wheelGroup.add(frontLipInner);

  const backLipInner = frontLipInner.clone();
  backLipInner.position.z = -0.135;
  wheelGroup.add(backLipInner);

  const outerCrestTorus = new THREE.Mesh(
    new THREE.TorusGeometry(2.11, 0.032, 16, 96),
    radiantGold
  );
  wheelGroup.add(outerCrestTorus);

  // 2. Secondary inner structural ring
  const innerRing = new THREE.Mesh(
    createBeveledRingGeometry(0.95, 1.14, 0.12, 0.032, 0.038),
    burnishedGold
  );
  innerRing.castShadow = true;
  innerRing.receiveShadow = true;
  wheelGroup.add(innerRing);

  const innerCollarGroove = new THREE.Mesh(
    new THREE.TorusGeometry(1.045, 0.022, 14, 72),
    shadowedBronze
  );
  innerCollarGroove.position.z = 0.088;
  wheelGroup.add(innerCollarGroove);

  const innerCollarGrooveBack = innerCollarGroove.clone();
  innerCollarGrooveBack.position.z = -0.088;
  wheelGroup.add(innerCollarGrooveBack);

  // 3. Multi-stepped Central Mechanical & Ceremonial Hub Core (LatheGeometry symmetric along Z)
  const hubHalfProfile = [
    new THREE.Vector2(0.0, 0.25),
    new THREE.Vector2(0.11, 0.23),
    new THREE.Vector2(0.16, 0.175),
    new THREE.Vector2(0.24, 0.175),
    new THREE.Vector2(0.26, 0.13),
    new THREE.Vector2(0.32, 0.13),
    new THREE.Vector2(0.36, 0.19),
    new THREE.Vector2(0.49, 0.18),
    new THREE.Vector2(0.55, 0.11),
    new THREE.Vector2(0.57, 0.0),
  ];

  const halfHubGeo = new THREE.LatheGeometry(hubHalfProfile, 48);
  halfHubGeo.rotateX(Math.PI / 2);

  const frontHub = new THREE.Mesh(halfHubGeo, burnishedGold);
  frontHub.castShadow = true;
  frontHub.receiveShadow = true;
  wheelGroup.add(frontHub);

  const backHub = new THREE.Mesh(halfHubGeo, burnishedGold);
  backHub.rotation.y = Math.PI;
  backHub.castShadow = true;
  backHub.receiveShadow = true;
  wheelGroup.add(backHub);

  // Recessed bronze core ring & radiant center medallion jewel
  const centerChannel = new THREE.Mesh(
    new THREE.TorusGeometry(0.29, 0.028, 16, 48),
    shadowedBronze
  );
  centerChannel.position.z = 0.155;
  wheelGroup.add(centerChannel);

  const centerChannelBack = centerChannel.clone();
  centerChannelBack.position.z = -0.155;
  wheelGroup.add(centerChannelBack);

  const centerMedallionFront = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.17, 0.08, 32),
    radiantGold
  );
  centerMedallionFront.rotation.x = Math.PI / 2;
  centerMedallionFront.position.z = 0.21;
  wheelGroup.add(centerMedallionFront);

  const centerMedallionBack = centerMedallionFront.clone();
  centerMedallionBack.position.z = -0.21;
  wheelGroup.add(centerMedallionBack);

  // 4. Turned Mahoraga Dharma-wheel handle finial (extending outward beyond outer rim)
  const handleFinialProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.165, 0.0),
    new THREE.Vector2(0.165, 0.06),
    new THREE.Vector2(0.115, 0.085),
    new THREE.Vector2(0.135, 0.125),
    new THREE.Vector2(0.09, 0.165),
    new THREE.Vector2(0.085, 0.28),
    new THREE.Vector2(0.155, 0.34),
    new THREE.Vector2(0.195, 0.37),
    new THREE.Vector2(0.14, 0.405),
    new THREE.Vector2(0.225, 0.51),
    new THREE.Vector2(0.232, 0.60),
    new THREE.Vector2(0.185, 0.70),
    new THREE.Vector2(0.095, 0.765),
    new THREE.Vector2(0.045, 0.81),
    new THREE.Vector2(0.0, 0.845),
  ];
  const handleFinialGeo = new THREE.LatheGeometry(handleFinialProfile, 32);

  // Internal tapered spoke geometries
  const spokeCoreGeo = new THREE.CylinderGeometry(0.068, 0.095, 1.32, 16);
  const spokeSleeveGeo = new THREE.BoxGeometry(0.18, 0.28, 0.24);
  const saddleClampGeo = new THREE.BoxGeometry(0.32, 0.52, 0.34);
  const collarPinGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.37, 12);
  collarPinGeo.rotateX(Math.PI / 2);

  // Between-spoke rim architectural notch lugs (22.5 deg offsets)
  const rimNotchGeo = new THREE.BoxGeometry(0.16, 0.32, 0.28);

  const spokeCount = 8;
  for (let i = 0; i < spokeCount; i++) {
    const angle = (i / spokeCount) * Math.PI * 2;
    const spokeAssembly = new THREE.Group();
    spokeAssembly.rotation.z = angle;

    // Radial structural spoke shaft (hub -> inner ring -> outer rim)
    const spoke = new THREE.Mesh(spokeCoreGeo, burnishedGold);
    spoke.position.y = 1.15;
    spoke.castShadow = true;
    spoke.receiveShadow = true;
    spokeAssembly.add(spoke);

    // Fluted bronze locking sleeve at inner ring intersection
    const innerClamp = new THREE.Mesh(spokeSleeveGeo, shadowedBronze);
    innerClamp.position.y = 1.045;
    innerClamp.castShadow = true;
    spokeAssembly.add(innerClamp);

    // Stepped gold flange where spoke joins hub
    const hubLug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.125, 0.145, 0.14, 16),
      radiantGold
    );
    hubLug.position.y = 0.58;
    spokeAssembly.add(hubLug);

    // Heavy mechanical clamp housing locking handle through outer rim
    const saddleClamp = new THREE.Mesh(saddleClampGeo, shadowedBronze);
    saddleClamp.position.y = 1.87;
    saddleClamp.castShadow = true;
    saddleClamp.receiveShadow = true;
    spokeAssembly.add(saddleClamp);

    const clampPin = new THREE.Mesh(collarPinGeo, radiantGold);
    clampPin.position.y = 1.87;
    spokeAssembly.add(clampPin);

    // Signature protruding turned Mahoraga Dharma finial handle
    const handleFinial = new THREE.Mesh(handleFinialGeo, radiantGold);
    handleFinial.position.y = 2.09;
    handleFinial.castShadow = true;
    handleFinial.receiveShadow = true;
    spokeAssembly.add(handleFinial);

    // Bronze neck collar ring accent on handle shaft
    const handleWaistRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.112, 0.024, 14, 28),
      shadowedBronze
    );
    handleWaistRing.rotation.x = Math.PI / 2;
    handleWaistRing.position.y = 2.31;
    spokeAssembly.add(handleWaistRing);

    wheelGroup.add(spokeAssembly);

    // Mid-bay rim accent clasp at +22.5 degrees
    const notchHolder = new THREE.Group();
    notchHolder.rotation.z = angle + Math.PI / 8;
    const notchBlock = new THREE.Mesh(rimNotchGeo, shadowedBronze);
    notchBlock.position.y = 1.87;
    notchHolder.add(notchBlock);
    wheelGroup.add(notchHolder);
  }

  return { group: wheelGroup, bumpMap };
}

export const GoldenWheelCanvas: React.FC<GoldenWheelCanvasProps> = ({
  chapterIndex,
  replayToken,
  palette,
  modelUrl,
  onTurnStart,
  onTurnComplete,
  onWheelClick,
}) => {
  const mountRef = useRef<HTMLSpanElement>(null);
  const [webglAvailable] = useState<boolean>(() => checkWebGLSupport());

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
    const width = container.clientWidth || 360;
    const height = container.clientHeight || 360;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();

    // Outer radius of wheel + finials is ~2.94; camera Z keeps generous unclipped clearance on any aspect
    const computeCameraZ = (aspect: number) => (aspect < 1 ? 11.2 / Math.max(aspect, 0.72) : 11.2);

    const initialAspect = width / height;
    const camera = new THREE.PerspectiveCamera(34, initialAspect, 0.1, 100);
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
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    // Self-contained studio IBL environment so antique metallic gold renders with realistic specular richness
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Warm cinematic key, cool shadow rim, and chapter-reactive aura light
    const keyLight = new THREE.DirectionalLight('#FFE4A8', 2.4);
    keyLight.position.set(4.5, 6, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#9E8860', 1.4);
    rimLight.position.set(-5, -3.5, -4);
    scene.add(rimLight);

    const chapterAccentLight = new THREE.PointLight(palette.particleHex, 2.0, 20);
    chapterAccentLight.position.set(0, 2.8, 5);
    scene.add(chapterAccentLight);
    accentLightRef.current = chapterAccentLight;

    // Restrained ambient golden dust motes
    const particleCount = 72;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 2.6 + Math.random() * 2.2;
      const theta = Math.random() * Math.PI * 2;
      particlePositions[i * 3] = Math.cos(theta) * r;
      particlePositions[i * 3 + 1] = Math.sin(theta) * r;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 2.2;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color(palette.particleHex),
      size: 0.042,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    particleMatRef.current = particleMat;
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const wheelHolder = new THREE.Group();
    wheelHolder.rotation.x = 0.14;
    wheelHolder.rotation.y = -0.14;
    scene.add(wheelHolder);

    const wheelPivot = new THREE.Group();
    wheelPivot.rotation.z = -(chapterIndex * (Math.PI / 4));
    wheelHolder.add(wheelPivot);
    wheelRootRef.current = wheelPivot;

    let isDisposed = false;
    let proceduralBumpMap: THREE.CanvasTexture | null = null;
    const resolvedModelUrl = modelUrl || resolveBundledModelUrl();

    const mountProceduralWheel = () => {
      const built = buildMahoragaDharmaWheel();
      proceduralBumpMap = built.bumpMap;
      wheelPivot.add(built.group);
    };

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
              const scale = 5.6 / maxDim;
              model.scale.setScalar(scale);

              const centeredBox = new THREE.Box3().setFromObject(model);
              const center = new THREE.Vector3();
              centeredBox.getCenter(center);
              model.position.sub(center);

              wheelPivot.add(model);
            },
            undefined,
            () => {
              if (!isDisposed) mountProceduralWheel();
            }
          );
          return;
        } catch {
          if (isDisposed) return;
        }
      }

      mountProceduralWheel();
    };

    attachModel();

    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.28;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.22;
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
        wheelHolder.rotation.y += (-0.14 + pointerX - wheelHolder.rotation.y) * 0.04;
        wheelHolder.rotation.x += (0.14 + pointerY - wheelHolder.rotation.x) * 0.04;
        wheelHolder.position.y = Math.sin(elapsed * 0.95) * 0.045;

        const speed = 0.04 + particleBoostRef.current * 0.4;
        particles.rotation.z += speed * 0.007;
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

      proceduralBumpMap?.dispose();
      envTarget.dispose();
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

  // Rotate precisely around central Z axis with weighted mechanical settle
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
      z: targetRotation - 0.04,
      duration: 0.68,
      ease: 'power3.inOut',
    }).to(wheelPivot.rotation, {
      z: targetRotation,
      duration: 0.16,
      ease: 'back.out(2.1)',
    });

    if (accentLightRef.current) {
      gsap.fromTo(
        accentLightRef.current,
        { intensity: 4.4 },
        { intensity: 2.0, duration: 0.9, ease: 'power2.out' }
      );
    }
  }, [chapterIndex, replayToken]);

  if (!webglAvailable) {
    return (
      <div className="w-full max-w-[290px] sm:max-w-[360px] md:max-w-[400px] aspect-square mx-auto flex flex-col items-center justify-center text-center">
        <span className="font-serif text-4xl text-[#C9AE74]">0{chapterIndex}</span>
        <p className="font-sans text-xs tracking-[0.2em] uppercase text-[#9CA3AF] mt-3">
          WebGL 3D View Unavailable
        </p>
      </div>
    );
  }

  if (onWheelClick) {
    return (
      <button
        type="button"
        onClick={onWheelClick}
        aria-label={`Turn the Wheel — Chapter ${chapterIndex}`}
        className="relative block w-full max-w-[248px] sm:max-w-[360px] md:max-w-[400px] aspect-square mx-auto select-none cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C9AE74]/50 rounded-full"
      >
        {/* Pure atmospheric light aura behind the wheel — zero box borders */}
        <span
          className="block absolute inset-6 rounded-full blur-[90px] pointer-events-none transition-colors duration-1000"
          style={{ backgroundColor: palette.glowPrimary }}
          aria-hidden="true"
        />

        <span ref={mountRef} className="block relative z-10 w-full h-full" />
      </button>
    );
  }

  return (
    <div
      className="relative w-full max-w-[290px] sm:max-w-[370px] md:max-w-[410px] aspect-square mx-auto select-none"
      aria-label={`Interactive 3D Golden Wheel — Chapter ${chapterIndex}`}
    >
      {/* Pure atmospheric light aura behind the wheel — zero box borders */}
      <div
        className="absolute inset-6 rounded-full blur-[90px] pointer-events-none transition-colors duration-1000"
        style={{ backgroundColor: palette.glowPrimary }}
        aria-hidden="true"
      />

      <span ref={mountRef} className="block relative z-10 w-full h-full" />
    </div>
  );
};
