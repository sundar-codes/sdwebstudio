import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { WheelChapter } from '../../data/wheelChapters';
import {
  buildMergedWheelGeometries,
  createBrushedMetalTexture,
} from '../../utils/wheelGeometry';
import { RenderCapabilities } from '../../utils/deviceTier';

export type WheelTransitionPhase = 'resting' | 'activating' | 'settling';

interface WheelStageR3FProps {
  chapter: WheelChapter;
  capabilities: RenderCapabilities;
  phase?: WheelTransitionPhase;
  highlighted?: boolean;
  mobileScrolledFade?: boolean;
  modelUrl?: string;
  onPhaseChange?: (phase: WheelTransitionPhase) => void;
  onTurnStart?: () => void;
  onTurnComplete?: () => void;
  onRenderFrame?: () => void;
}

// Automatically detects user-supplied .glb/.gltf placed in src/assets/models/ without issuing failing network fetches
const bundledModels = import.meta.glob('../../assets/models/*.{glb,gltf}', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function resolveBundledModelUrl(): string | null {
  const entries = Object.values(bundledModels);
  return entries.length > 0 ? entries[0] : null;
}

/**
 * Generates lightweight metallic Studio IBL environment only on balanced/high tiers,
 * calling invalidate() once ready and disposing cleanly on unmount.
 */
const StudioLightingEnv: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  const { gl, scene, invalidate } = useThree();

  useEffect(() => {
    if (!enabled) {
      scene.environment = null;
      invalidate();
      return;
    }

    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04);
    scene.environment = target.texture;
    room.dispose();
    pmrem.dispose();

    invalidate();
    const rafId = requestAnimationFrame(() => invalidate());
    const timerId = window.setTimeout(() => invalidate(), 80);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      scene.environment = null;
      target.dispose();
    };
  }, [enabled, gl, scene, invalidate]);

  return null;
};

interface MechanismSceneProps {
  chapter: WheelChapter;
  capabilities: RenderCapabilities;
  highlighted?: boolean;
  modelUrl?: string;
  stageRef: React.RefObject<HTMLDivElement | null>;
  onPhaseChange?: (phase: WheelTransitionPhase) => void;
  onTurnStart?: () => void;
  onTurnComplete?: () => void;
  onRenderFrame?: () => void;
}

const WHEEL_LOCAL_DIAMETER = 5.87;
const CAMERA_FOV_DEG = 34;

const MechanismScene: React.FC<MechanismSceneProps> = ({
  chapter,
  capabilities,
  highlighted = false,
  modelUrl,
  stageRef,
  onPhaseChange,
  onTurnStart,
  onTurnComplete,
  onRenderFrame,
}) => {
  const { camera, size, gl, invalidate } = useThree();
  const renderFrameCountRef = useRef(0);

  useFrame((state) => {
    renderFrameCountRef.current += 1;
    const el = stageRef.current;
    if (el) {
      el.dataset.renderFrames = String(renderFrameCountRef.current);
      // Read draw calls after R3F completes gl.render(scene, camera) at the end of this frame tick
      queueMicrotask(() => {
        if (stageRef.current) {
          stageRef.current.dataset.drawCalls = String(state.gl.info.render.calls);
        }
      });
    }
  });

  const holderGroupRef = useRef<THREE.Group>(null);
  const pivotGroupRef = useRef<THREE.Group>(null);
  const sweepLightRef = useRef<THREE.PointLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  const [customGltfScene, setCustomGltfScene] = useState<THREE.Object3D | null>(null);
  const prevChapterIdxRef = useRef<number>(chapter.index);
  const isFirstMountRef = useRef<boolean>(true);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const onPhaseRef = useRef(onPhaseChange);
  const onTurnStartRef = useRef(onTurnStart);
  const onTurnCompleteRef = useRef(onTurnComplete);
  const onRenderFrameRef = useRef(onRenderFrame);
  onPhaseRef.current = onPhaseChange;
  onTurnStartRef.current = onTurnStart;
  onTurnCompleteRef.current = onTurnComplete;
  onRenderFrameRef.current = onRenderFrame;

  // Compute exact resting target transform based on viewport size (mobile-first precision)
  const targetTransform = useMemo(() => {
    const h = Math.max(size.height, 400);
    const w = Math.max(size.width, 320);
    const isMobile = w < 768;
    const isTablet = w >= 768 && w < 1024;
    const zDist = isMobile ? 12.2 : chapter.restingPose.z;
    const vHalf = zDist * Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV_DEG / 2));
    const visibleHeight = vHalf * 2;

    if (isMobile) {
      // Strictly keep mobile resting wheel ~144-154px centered in open top zone away from typography
      const targetPx = w < 380 ? 142 : 152;
      const centerYPx = 132;
      const restingScale = ((targetPx / h) * visibleHeight) / WHEEL_LOCAL_DIAMETER;
      const worldY = ((h / 2 - centerYPx) / h) * visibleHeight;
      return {
        x: 0,
        y: worldY,
        z: zDist,
        scale: restingScale,
        activeScale: restingScale * 1.12,
        activeX: 0,
        activeY: worldY,
        rx: 0.12,
        ry: -0.08,
      };
    }

    if (isTablet) {
      const targetPx = 186;
      const centerYPx = 154;
      const restingScale = ((targetPx / h) * visibleHeight) / WHEEL_LOCAL_DIAMETER;
      const worldY = ((h / 2 - centerYPx) / h) * visibleHeight;
      return {
        x: 0,
        y: worldY,
        z: 11.8,
        scale: restingScale,
        activeScale: restingScale * 1.18,
        activeX: 0,
        activeY: worldY * 0.72,
        rx: 0.12,
        ry: -0.1,
      };
    }

    return {
      x: chapter.restingPose.x,
      y: chapter.restingPose.y,
      z: chapter.restingPose.z,
      scale: chapter.restingPose.scale,
      activeScale: Math.min(chapter.restingPose.scale * 1.34, 0.72),
      activeX: chapter.restingPose.x * 0.48,
      activeY: chapter.restingPose.y * 0.48 + 0.08,
      rx: chapter.restingPose.rx,
      ry: chapter.restingPose.ry,
    };
  }, [size.width, size.height, chapter.restingPose]);

  // Stable mount-only transform tuples so R3F never overrides GSAP tweens on re-renders
  const initialMountPose = useMemo(
    () => ({
      position: [targetTransform.x, targetTransform.y, 0] as [number, number, number],
      scale: targetTransform.scale,
      rotation: [targetTransform.rx, targetTransform.ry, 0] as [number, number, number],
      pivotRotation: [0, 0, -(chapter.index * (Math.PI / 4))] as [number, number, number],
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // 3-draw-call merged Mahoraga Dharma wheel geometry & brushed-metal bump texture
  const wheelAssets = useMemo(() => {
    const geos = buildMergedWheelGeometries(capabilities.meshQuality);
    const bumpMap = createBrushedMetalTexture(capabilities.meshQuality === 'mobile' ? 64 : 128);

    const brassPrimaryMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#C5A46B'),
      metalness: capabilities.enableEnvMap ? 0.91 : 0.72,
      roughness: capabilities.enableEnvMap ? 0.28 : 0.38,
      bumpMap,
      bumpScale: 0.007,
      envMapIntensity: capabilities.enableEnvMap ? 1.05 : 0.4,
    });

    const brassHighlightMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#DFC48D'),
      metalness: capabilities.enableEnvMap ? 0.94 : 0.78,
      roughness: capabilities.enableEnvMap ? 0.22 : 0.32,
      bumpMap,
      bumpScale: 0.004,
      envMapIntensity: capabilities.enableEnvMap ? 1.15 : 0.45,
    });

    const bronzePatinaMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#5F4721'),
      metalness: capabilities.enableEnvMap ? 0.85 : 0.62,
      roughness: 0.46,
      bumpMap,
      bumpScale: 0.009,
      envMapIntensity: capabilities.enableEnvMap ? 0.9 : 0.35,
    });

    return {
      ...geos,
      bumpMap,
      brassPrimaryMat,
      brassHighlightMat,
      bronzePatinaMat,
    };
  }, [capabilities.meshQuality, capabilities.enableEnvMap]);

  // Dispose merged GPU buffers & textures cleanly (and mark texture dirty on StrictMode remount)
  useEffect(() => {
    wheelAssets.bumpMap.needsUpdate = true;
    return () => {
      wheelAssets.primaryBrassGeo.dispose();
      wheelAssets.highlightBrassGeo.dispose();
      wheelAssets.patinaBronzeGeo.dispose();
      wheelAssets.bumpMap.dispose();
      wheelAssets.brassPrimaryMat.dispose();
      wheelAssets.brassHighlightMat.dispose();
      wheelAssets.bronzePatinaMat.dispose();
    };
  }, [wheelAssets]);

  // Optional compressed GLB loader (GLTFLoader + DRACOLoader + Meshopt + KTX2Loader)
  useEffect(() => {
    const resolved = modelUrl || resolveBundledModelUrl();
    if (!resolved) {
      setCustomGltfScene(null);
      return;
    }

    let cancelled = false;
    let disposeDraco: (() => void) | null = null;
    let disposeKtx2: (() => void) | null = null;

    (async () => {
      try {
        const [{ GLTFLoader }, { DRACOLoader }, { KTX2Loader }, { MeshoptDecoder }] =
          await Promise.all([
            import('three/examples/jsm/loaders/GLTFLoader.js'),
            import('three/examples/jsm/loaders/DRACOLoader.js'),
            import('three/examples/jsm/loaders/KTX2Loader.js'),
            import('three/examples/jsm/libs/meshopt_decoder.module.js'),
          ]);

        if (cancelled) return;

        const loader = new GLTFLoader();
        const dracoLoader = new DRACOLoader();
        dracoLoader.setDecoderPath('/draco/');
        loader.setDRACOLoader(dracoLoader);
        disposeDraco = () => dracoLoader.dispose();

        const ktx2Loader = new KTX2Loader();
        ktx2Loader.setTranscoderPath('/basis/');
        ktx2Loader.detectSupport(gl);
        loader.setKTX2Loader(ktx2Loader);
        disposeKtx2 = () => ktx2Loader.dispose();

        loader.setMeshoptDecoder(MeshoptDecoder);

        loader.load(
          resolved,
          (gltf) => {
            if (cancelled) return;
            const root = gltf.scene;
            const box = new THREE.Box3().setFromObject(root);
            const s = new THREE.Vector3();
            box.getSize(s);
            const maxDim = Math.max(s.x, s.y, s.z) || 1;
            root.scale.setScalar(WHEEL_LOCAL_DIAMETER / maxDim);

            const centeredBox = new THREE.Box3().setFromObject(root);
            const center = new THREE.Vector3();
            centeredBox.getCenter(center);
            root.position.sub(center);

            setCustomGltfScene(root);
            invalidate();
          },
          undefined,
          () => {
            if (!cancelled) setCustomGltfScene(null);
          }
        );
      } catch {
        if (!cancelled) setCustomGltfScene(null);
      }
    })();

    return () => {
      cancelled = true;
      disposeDraco?.();
      disposeKtx2?.();
    };
  }, [modelUrl, gl, invalidate]);

  // Responsive window resize while stationary (or re-aligning without resetting active chapter timeline)
  const latestTransformRef = useRef(targetTransform);
  latestTransformRef.current = targetTransform;
  const latestInvalidateRef = useRef(invalidate);
  latestInvalidateRef.current = invalidate;

  useEffect(() => {
    const holder = holderGroupRef.current;
    const pivot = pivotGroupRef.current;
    if (!holder || !pivot) return;

    camera.position.z = targetTransform.z;
    camera.updateProjectionMatrix();

    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      holder.position.set(targetTransform.x, targetTransform.y, 0);
      holder.scale.setScalar(targetTransform.scale);
      holder.rotation.set(targetTransform.rx, targetTransform.ry, 0);
      pivot.rotation.z = -(chapter.index * (Math.PI / 4));
      invalidate();
      const rafId = requestAnimationFrame(() => invalidate());
      onRenderFrameRef.current?.();
      return () => cancelAnimationFrame(rafId);
    }

    if (prevChapterIdxRef.current === chapter.index && !timelineRef.current?.isActive()) {
      holder.position.set(targetTransform.x, targetTransform.y, 0);
      holder.scale.setScalar(targetTransform.scale);
      holder.rotation.set(targetTransform.rx, targetTransform.ry, 0);
      invalidate();
      onRenderFrameRef.current?.();
      const rafId = requestAnimationFrame(() => {
        camera.position.z = latestTransformRef.current.z;
        camera.updateProjectionMatrix();
        invalidate();
      });
      return () => cancelAnimationFrame(rafId);
    }
  }, [camera, chapter.index, targetTransform, invalidate]);

  // Gentle highlight sheen response when user hovers rotation controls (1 demand frame)
  useEffect(() => {
    keyLightRef.current?.color.set(chapter.atmosphere.keyLightHex);
    rimLightRef.current?.color.set(chapter.atmosphere.rimLightHex);
    if (sweepLightRef.current) {
      sweepLightRef.current.color.set(chapter.atmosphere.sweepLightHex);
      if (!timelineRef.current?.isActive()) {
        sweepLightRef.current.intensity = highlighted ? 0.9 : 0.15;
      }
    }
    invalidate();
  }, [chapter.atmosphere, highlighted, invalidate]);

  // State Machine: STATE A (RESTING) -> STATE B (ACTIVATING) -> STATE C (SETTLING) -> STATE A (RESTING)
  useEffect(() => {
    const holder = holderGroupRef.current;
    const pivot = pivotGroupRef.current;
    const sweepLight = sweepLightRef.current;
    if (!holder || !pivot) return;

    if (prevChapterIdxRef.current === chapter.index) {
      return;
    }

    prevChapterIdxRef.current = chapter.index;
    const tf = latestTransformRef.current;
    const targetRotZ = -(chapter.index * (Math.PI / 4));

    timelineRef.current?.kill();

    if (capabilities.prefersReducedMotion) {
      pivot.rotation.z = targetRotZ;
      holder.position.set(tf.x, tf.y, 0);
      holder.scale.setScalar(tf.scale);
      holder.rotation.set(tf.rx, tf.ry, 0);
      if (sweepLight) sweepLight.intensity = 0.2;
      onTurnStartRef.current?.();
      onTurnCompleteRef.current?.();
      onPhaseRef.current?.('resting');
      latestInvalidateRef.current();
      onRenderFrameRef.current?.();
      return;
    }

    const tickFrame = () => {
      latestInvalidateRef.current();
      onRenderFrameRef.current?.();
    };

    onPhaseRef.current?.('activating');
    onTurnStartRef.current?.();

    const tl = gsap.timeline({
      onUpdate: tickFrame,
      onComplete: () => {
        if (sweepLight) sweepLight.intensity = 0.15;
        const endTf = latestTransformRef.current;
        holder.position.set(endTf.x, endTf.y, 0);
        holder.scale.setScalar(endTf.scale);
        holder.rotation.set(endTf.rx, endTf.ry, 0);
        onPhaseRef.current?.('resting');
        latestInvalidateRef.current();
        onRenderFrameRef.current?.();
      },
    });
    timelineRef.current = tl;

    // STATE B: ACTIVATING (0.00s -> 0.45s) — Wheel steps forward into focal prominence + light sweeps
    tl.to(
      holder.scale,
      {
        x: tf.activeScale,
        y: tf.activeScale,
        z: tf.activeScale,
        duration: 0.36,
        ease: 'power2.out',
      },
      0
    )
      .to(
        holder.position,
        {
          x: tf.activeX,
          y: tf.activeY,
          duration: 0.36,
          ease: 'power2.out',
        },
        0
      )
      .to(
        holder.rotation,
        {
          x: tf.rx * 0.5,
          y: tf.ry * 0.5,
          duration: 0.36,
          ease: 'power2.out',
        },
        0
      )
      .to(
        pivot.rotation,
        {
          z: targetRotZ - 0.04,
          duration: 0.62,
          ease: 'power3.inOut',
        },
        0.04
      );

    if (sweepLight) {
      tl.fromTo(
        sweepLight,
        { intensity: 0.2 },
        { intensity: 3.4, duration: 0.32, ease: 'power2.out' },
        0
      ).fromTo(
        sweepLight.position,
        { x: -3.5, y: 1.5 },
        { x: 3.5, y: -0.5, duration: 0.68, ease: 'sine.inOut' },
        0
      );
    }

    // STATE C: SETTLING (0.46s -> 1.05s) — Lock detent + reveal next chapter + recede cleanly to resting pose
    tl.add(() => {
      onPhaseRef.current?.('settling');
      onTurnCompleteRef.current?.();
    }, 0.48)
      .to(
        pivot.rotation,
        {
          z: targetRotZ,
          duration: 0.18,
          ease: 'back.out(1.6)',
        },
        0.66
      )
      .to(
        holder.scale,
        {
          x: tf.scale,
          y: tf.scale,
          z: tf.scale,
          duration: 0.54,
          ease: 'power3.inOut',
        },
        0.48
      )
      .to(
        holder.position,
        {
          x: tf.x,
          y: tf.y,
          duration: 0.54,
          ease: 'power3.inOut',
        },
        0.48
      )
      .to(
        holder.rotation,
        {
          x: tf.rx,
          y: tf.ry,
          duration: 0.54,
          ease: 'power3.inOut',
        },
        0.48
      );

    if (sweepLight) {
      tl.to(
        sweepLight,
        {
          intensity: 0.15,
          duration: 0.48,
          ease: 'power2.out',
        },
        0.5
      );
    }

    return () => {
      tl.kill();
    };
  }, [chapter.index, capabilities.prefersReducedMotion]);

  return (
    <>
      <StudioLightingEnv enabled={capabilities.enableEnvMap} />

      <ambientLight intensity={capabilities.enableEnvMap ? 0.22 : 0.65} color="#F2EFE8" />

      <directionalLight
        ref={keyLightRef}
        position={[4.2, 5.2, 6.2]}
        intensity={capabilities.enableEnvMap ? 1.85 : 2.2}
        color={chapter.atmosphere.keyLightHex}
        castShadow={capabilities.enableShadows}
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />

      <directionalLight
        ref={rimLightRef}
        position={[-4.5, -3.2, -3.8]}
        intensity={1.05}
        color={chapter.atmosphere.rimLightHex}
      />

      {/* Active transition directional brass sheen sweep */}
      <pointLight
        ref={sweepLightRef}
        position={[0, 1.2, 4.6]}
        intensity={0.15}
        distance={14}
        decay={1.8}
        color={chapter.atmosphere.sweepLightHex}
      />

      <group
        ref={holderGroupRef}
        position={initialMountPose.position}
        scale={initialMountPose.scale}
        rotation={initialMountPose.rotation}
      >
        <group ref={pivotGroupRef} rotation={initialMountPose.pivotRotation}>
          {customGltfScene ? (
            <primitive object={customGltfScene} />
          ) : (
            <>
              <mesh
                geometry={wheelAssets.primaryBrassGeo}
                material={wheelAssets.brassPrimaryMat}
                castShadow={capabilities.enableShadows}
                receiveShadow={capabilities.enableShadows}
              />
              <mesh
                geometry={wheelAssets.highlightBrassGeo}
                material={wheelAssets.brassHighlightMat}
                castShadow={capabilities.enableShadows}
                receiveShadow={capabilities.enableShadows}
              />
              <mesh
                geometry={wheelAssets.patinaBronzeGeo}
                material={wheelAssets.bronzePatinaMat}
                castShadow={capabilities.enableShadows}
                receiveShadow={capabilities.enableShadows}
              />
            </>
          )}
        </group>
      </group>
    </>
  );
};

/**
 * Lightweight static fallback used ONLY when WebGL is unsupported or lost.
 */
const StaticWheelFallback: React.FC<{ chapterNumber: string; isMobile: boolean }> = ({
  chapterNumber,
  isMobile,
}) => (
  <div
    className={`fixed inset-x-0 pointer-events-none flex justify-center z-0 ${
      isMobile ? 'top-[70px]' : 'top-1/2 -translate-y-1/2'
    }`}
    aria-hidden="true"
  >
    <div
      className={`rounded-full border border-[#C5A46B]/30 flex items-center justify-center ${
        isMobile ? 'w-[144px] h-[144px]' : 'w-[280px] h-[280px]'
      }`}
    >
      <div className="w-[62%] h-[62%] rounded-full border border-[#C5A46B]/20 flex items-center justify-center">
        <span className="font-serif text-lg text-[#C5A46B]/70">{chapterNumber}</span>
      </div>
    </div>
  </div>
);

export const WheelStageR3F: React.FC<WheelStageR3FProps> = ({
  chapter,
  capabilities,
  phase = 'resting',
  highlighted,
  mobileScrolledFade = false,
  modelUrl,
  onPhaseChange,
  onTurnStart,
  onTurnComplete,
  onRenderFrame,
}) => {
  const [contextLost, setContextLost] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  if (!capabilities.webglSupported || contextLost) {
    return (
      <StaticWheelFallback
        chapterNumber={chapter.number}
        isMobile={capabilities.isMobileViewport}
      />
    );
  }

  return (
    <div
      ref={stageRef}
      data-testid="wheel-stage"
      data-quality={capabilities.tier}
      data-max-dpr={String(capabilities.maxDpr)}
      data-shadows={String(capabilities.enableShadows)}
      data-phase={phase}
      className={`fixed inset-0 z-10 pointer-events-none select-none transition-opacity duration-300 ${
        mobileScrolledFade ? 'opacity-0 md:opacity-100' : 'opacity-100'
      }`}
      aria-hidden="true"
    >
      <Canvas
        frameloop="demand"
        dpr={[1, capabilities.maxDpr]}
        shadows={capabilities.enableShadows}
        camera={{
          fov: CAMERA_FOV_DEG,
          near: 0.1,
          far: 60,
          position: [0, 0, capabilities.isMobileViewport ? 12.2 : chapter.restingPose.z],
        }}
        gl={{
          antialias: capabilities.tier !== 'low',
          alpha: true,
          preserveDrawingBuffer: true,
          powerPreference: capabilities.tier === 'low' ? 'low-power' : 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl, invalidate }) => {
          invalidate();
          gl.domElement.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault();
              setContextLost(true);
            },
            { once: true }
          );
        }}
      >
        <MechanismScene
          chapter={chapter}
          capabilities={capabilities}
          highlighted={highlighted}
          modelUrl={modelUrl}
          stageRef={stageRef}
          onPhaseChange={onPhaseChange}
          onTurnStart={onTurnStart}
          onTurnComplete={onTurnComplete}
          onRenderFrame={onRenderFrame}
        />
      </Canvas>
    </div>
  );
};
