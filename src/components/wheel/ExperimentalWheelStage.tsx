import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { buildMahoragaDharmaWheel, checkWebGLSupport } from '../../utils/wheelGeometry';

export interface WheelCameraPose {
  x?: number;
  y?: number;
  z?: number;
  wheelX?: number;
  wheelY?: number;
  wheelScale?: number;
  rx?: number;
  ry?: number;
  mobileWheelX?: number;
  mobileWheelY?: number;
  mobileWheelScale?: number;
  mobileZ?: number;
}

interface ExperimentalWheelStageProps {
  chapterIndex: number;
  accentHex: string;
  pose: WheelCameraPose;
  particleDensity?: number;
  particleSpread?: number;
  interactiveOrbit?: boolean;
  onTurnStart?: () => void;
  onTurnComplete?: () => void;
  onWheelClick?: () => void;
  className?: string;
}

/**
 * Full-bleed or arbitrary-sized 3D Three.js stage capable of animated camera moves,
 * sculptural angle shifts, and world-space wheel re-composition between chapters.
 */
export const ExperimentalWheelStage: React.FC<ExperimentalWheelStageProps> = ({
  chapterIndex,
  accentHex,
  pose,
  particleDensity = 95,
  particleSpread = 6,
  interactiveOrbit = true,
  onTurnStart,
  onTurnComplete,
  onWheelClick,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglAvailable] = useState<boolean>(() => checkWebGLSupport());

  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const wheelHolderRef = useRef<THREE.Group | null>(null);
  const wheelPivotRef = useRef<THREE.Group | null>(null);
  const accentLightRef = useRef<THREE.PointLight | null>(null);
  const particleMatRef = useRef<THREE.PointsMaterial | null>(null);
  const particleBoostRef = useRef<number>(0);

  const prevChapterRef = useRef<number>(chapterIndex);
  const poseRef = useRef<WheelCameraPose>(pose);
  poseRef.current = pose;
  const onTurnStartRef = useRef(onTurnStart);
  const onTurnCompleteRef = useRef(onTurnComplete);
  onTurnStartRef.current = onTurnStart;
  onTurnCompleteRef.current = onTurnComplete;

  // Store latest target tilt for idle pointer parallax loop
  const targetTiltRef = useRef<{ rx: number; ry: number; baseY: number }>({
    rx: pose.rx ?? 0.14,
    ry: pose.ry ?? -0.14,
    baseY: pose.wheelY ?? 0,
  });

  useEffect(() => {
    if (!webglAvailable || !mountRef.current) return;

    const container = mountRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const initialAspect = width / Math.max(height, 1);

    const camera = new THREE.PerspectiveCamera(34, initialAspect, 0.1, 100);
    const isNarrow = width < 768;
    camera.position.set(
      isNarrow ? 0 : pose.x ?? 0,
      isNarrow ? 0 : pose.y ?? 0,
      isNarrow ? pose.mobileZ ?? pose.z ?? 12.6 : pose.z ?? 10.6
    );
    cameraRef.current = camera;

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

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const keyLight = new THREE.DirectionalLight('#FFE4A8', 2.45);
    keyLight.position.set(4.5, 6, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#9E8860', 1.45);
    rimLight.position.set(-5, -3.5, -4);
    scene.add(rimLight);

    const chapterAccentLight = new THREE.PointLight(accentHex, 2.2, 24);
    chapterAccentLight.position.set(0, 2.8, 5);
    scene.add(chapterAccentLight);
    accentLightRef.current = chapterAccentLight;

    const pPositions = new Float32Array(particleDensity * 3);
    for (let i = 0; i < particleDensity; i++) {
      const r = 1.4 + Math.random() * particleSpread;
      const theta = Math.random() * Math.PI * 2;
      pPositions[i * 3] = Math.cos(theta) * r;
      pPositions[i * 3 + 1] = Math.sin(theta) * r * 0.72;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 3.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color(accentHex),
      size: 0.045,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    particleMatRef.current = particleMat;
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const wheelHolder = new THREE.Group();
    wheelHolder.position.set(
      isNarrow ? pose.mobileWheelX ?? 0 : pose.wheelX ?? 0,
      isNarrow ? pose.mobileWheelY ?? 1.4 : pose.wheelY ?? 0,
      0
    );
    const startScale = isNarrow ? Math.min(pose.mobileWheelScale ?? 0.58, 0.58) : pose.wheelScale ?? 1;
    wheelHolder.scale.setScalar(startScale);
    wheelHolder.rotation.x = pose.rx ?? 0.14;
    wheelHolder.rotation.y = pose.ry ?? -0.14;
    scene.add(wheelHolder);
    wheelHolderRef.current = wheelHolder;

    const wheelPivot = new THREE.Group();
    wheelPivot.rotation.z = -(chapterIndex * (Math.PI / 4));
    wheelHolder.add(wheelPivot);
    wheelPivotRef.current = wheelPivot;

    const { group: wheelMeshGroup, bumpMap } = buildMahoragaDharmaWheel();
    wheelPivot.add(wheelMeshGroup);

    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion || !interactiveOrbit) return;
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 0.28;
      pointerY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 0.22;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          const narrow = w < 768;
          const p = poseRef.current;
          camera.aspect = w / h;
          camera.position.set(
            narrow ? 0 : p.x ?? 0,
            narrow ? 0 : p.y ?? 0,
            narrow ? p.mobileZ ?? p.z ?? 12.6 : p.z ?? 10.6
          );
          camera.updateProjectionMatrix();
          wheelHolder.position.set(
            narrow ? p.mobileWheelX ?? 0 : p.wheelX ?? 0,
            narrow ? p.mobileWheelY ?? 1.4 : p.wheelY ?? 0,
            0
          );
          wheelHolder.scale.setScalar(
            narrow ? Math.min(p.mobileWheelScale ?? 0.58, 0.58) : p.wheelScale ?? 1
          );
          targetTiltRef.current.baseY = narrow ? p.mobileWheelY ?? 1.4 : p.wheelY ?? 0;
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
        const t = targetTiltRef.current;
        wheelHolder.rotation.y += (t.ry + pointerX - wheelHolder.rotation.y) * 0.04;
        wheelHolder.rotation.x += (t.rx + pointerY - wheelHolder.rotation.x) * 0.04;
        wheelHolder.position.y +=
          (t.baseY + Math.sin(elapsed * 0.9) * 0.05 - wheelHolder.position.y) * 0.045;

        const speed = 0.04 + particleBoostRef.current * 0.45;
        particles.rotation.z += speed * 0.007;
        particleBoostRef.current *= 0.94;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);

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

      bumpMap.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglAvailable, particleDensity, particleSpread, interactiveOrbit]);

  // Animate environmental light, camera trajectory, and world-space wheel placement per chapter
  useEffect(() => {
    const wheelPivot = wheelPivotRef.current;
    const wheelHolder = wheelHolderRef.current;
    const camera = cameraRef.current;
    if (!wheelPivot || !wheelHolder || !camera) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isNarrow = window.innerWidth < 768;

    const nextCamX = isNarrow ? 0 : pose.x ?? 0;
    const nextCamY = isNarrow ? 0 : pose.y ?? 0;
    const nextCamZ = isNarrow ? pose.mobileZ ?? pose.z ?? 12.6 : pose.z ?? 10.6;
    const nextWheelX = isNarrow ? pose.mobileWheelX ?? 0 : pose.wheelX ?? 0;
    const nextWheelY = isNarrow ? (pose.mobileWheelY ?? 1.4) : pose.wheelY ?? 0;
    const nextWheelScale = isNarrow ? Math.min(pose.mobileWheelScale ?? 0.58, 0.58) : pose.wheelScale ?? 1;

    targetTiltRef.current = {
      rx: pose.rx ?? 0.14,
      ry: pose.ry ?? -0.14,
      baseY: nextWheelY,
    };

    if (accentLightRef.current) {
      accentLightRef.current.color.set(accentHex);
    }
    if (particleMatRef.current) {
      particleMatRef.current.color.set(accentHex);
    }

    const isChapterChange = prevChapterRef.current !== chapterIndex;
    prevChapterRef.current = chapterIndex;
    const targetRotation = -(chapterIndex * (Math.PI / 4));

    if (prefersReducedMotion) {
      wheelPivot.rotation.z = targetRotation;
      camera.position.set(nextCamX, nextCamY, nextCamZ);
      wheelHolder.position.set(nextWheelX, nextWheelY, 0);
      wheelHolder.scale.setScalar(nextWheelScale);
      wheelHolder.rotation.x = pose.rx ?? 0.14;
      wheelHolder.rotation.y = pose.ry ?? -0.14;
      if (isChapterChange) {
        onTurnStartRef.current?.();
        onTurnCompleteRef.current?.();
      }
      return;
    }

    // Smooth camera & spatial composition glide even when changing rooms
    gsap.to(camera.position, {
      x: nextCamX,
      y: nextCamY,
      z: nextCamZ,
      duration: 1.05,
      ease: 'power3.inOut',
    });

    gsap.to(wheelHolder.position, {
      x: nextWheelX,
      duration: 1.05,
      ease: 'power3.inOut',
    });

    gsap.to(wheelHolder.scale, {
      x: nextWheelScale,
      y: nextWheelScale,
      z: nextWheelScale,
      duration: 1.05,
      ease: 'power3.inOut',
    });

    if (!isChapterChange) return;

    onTurnStartRef.current?.();
    particleBoostRef.current = 1.0;

    gsap.killTweensOf(wheelPivot.rotation);
    const tl = gsap.timeline({
      onComplete: () => {
        onTurnCompleteRef.current?.();
      },
    });

    tl.to(wheelPivot.rotation, {
      z: targetRotation - 0.045,
      duration: 0.72,
      ease: 'power3.inOut',
    }).to(wheelPivot.rotation, {
      z: targetRotation,
      duration: 0.18,
      ease: 'back.out(2.1)',
    });

    if (accentLightRef.current) {
      gsap.fromTo(
        accentLightRef.current,
        { intensity: 4.8 },
        { intensity: 2.2, duration: 0.95, ease: 'power2.out' }
      );
    }
  }, [chapterIndex, accentHex, pose]);

  if (!webglAvailable) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <div className="text-center opacity-70">
          <span className="font-serif text-4xl text-[#C9AE74]">0{chapterIndex}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      onClick={onWheelClick}
      className={`${onWheelClick ? 'cursor-pointer' : ''} ${className}`}
      aria-label={`Interactive 3D Golden Wheel — Chapter ${chapterIndex}`}
    />
  );
};
