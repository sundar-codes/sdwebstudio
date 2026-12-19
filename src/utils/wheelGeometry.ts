import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export function checkWebGLSupport(): boolean {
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
 * Generates a lightweight brushed-metal bump texture sized adaptively by render quality.
 */
export function createBrushedMetalTexture(size = 128): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y++) {
      const shade = 114 + Math.floor(Math.random() * 28);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, size, 1);
    }
    const scratchCount = Math.floor(size * 2.5);
    for (let i = 0; i < scratchCount; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const len = 6 + Math.random() * 18;
      const tone = Math.random() > 0.5 ? 162 : 96;
      ctx.fillStyle = `rgba(${tone},${tone},${tone},0.24)`;
      ctx.fillRect(x, y, len, 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export function createBeveledRingGeometry(
  innerRadius: number,
  outerRadius: number,
  depth: number,
  bevelSize: number,
  bevelThickness: number,
  curveSegments = 72
): THREE.ExtrudeGeometry {
  const outerShape = new THREE.Shape();
  outerShape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);

  const holePath = new THREE.Path();
  holePath.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  outerShape.holes.push(holePath);

  const geo = new THREE.ExtrudeGeometry(outerShape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize,
    bevelThickness,
    curveSegments,
  });
  geo.center();
  return geo;
}

function normalizeAndBake(
  geometry: THREE.BufferGeometry,
  matrix?: THREE.Matrix4
): THREE.BufferGeometry {
  const baked = geometry.clone();
  if (matrix) {
    baked.applyMatrix4(matrix);
  }
  const nonIndexed = baked.index ? baked.toNonIndexed() : baked;
  if (nonIndexed !== baked) {
    baked.dispose();
  }
  // Keep consistent attributes across Extrude/Torus/Cylinder/Lathe before mergeGeometries
  for (const attrName of Object.keys(nonIndexed.attributes)) {
    if (attrName !== 'position' && attrName !== 'normal' && attrName !== 'uv') {
      nonIndexed.deleteAttribute(attrName);
    }
  }
  if (!nonIndexed.getAttribute('normal')) {
    nonIndexed.computeVertexNormals();
  }
  if (!nonIndexed.getAttribute('uv')) {
    const count = nonIndexed.getAttribute('position').count;
    nonIndexed.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  return nonIndexed;
}

export interface MergedWheelGeometrySet {
  primaryBrassGeo: THREE.BufferGeometry;
  highlightBrassGeo: THREE.BufferGeometry;
  patinaBronzeGeo: THREE.BufferGeometry;
}

/**
 * Builds and merges all Mahoraga-inspired Dharma wheel components into ONLY 3 BufferGeometries
 * (1 per PBR finish tier), cutting GPU draw calls from ~65 down to 3.
 */
export function buildMergedWheelGeometries(
  quality: 'mobile' | 'desktop' = 'desktop'
): MergedWheelGeometrySet {
  const ringCurveSegs = quality === 'mobile' ? 48 : 72;
  const latheSegs = quality === 'mobile' ? 18 : 28;
  const tubeRadialSegs = quality === 'mobile' ? 10 : 14;
  const tubeTubularSegs = quality === 'mobile' ? 48 : 72;

  const primaryParts: THREE.BufferGeometry[] = [];
  const highlightParts: THREE.BufferGeometry[] = [];
  const bronzeParts: THREE.BufferGeometry[] = [];

  const mat = new THREE.Matrix4();
  const rotMat = new THREE.Matrix4();
  const transMat = new THREE.Matrix4();

  const compose = (rx = 0, ry = 0, rz = 0, x = 0, y = 0, z = 0) => {
    mat.identity();
    transMat.makeTranslation(x, y, z);
    rotMat.makeRotationFromEuler(new THREE.Euler(rx, ry, rz));
    mat.multiplyMatrices(transMat, rotMat);
    return mat;
  };

  // 1. Primary Outer Sculpted Dharma Ring
  const mainOuterRim = createBeveledRingGeometry(1.66, 2.08, 0.17, 0.045, 0.055, ringCurveSegs);
  primaryParts.push(normalizeAndBake(mainOuterRim));
  mainOuterRim.dispose();

  // Outer Recessed Bronze Inlays & Brass Lips
  const inlayTemplate = createBeveledRingGeometry(1.78, 1.95, 0.02, 0.01, 0.01, ringCurveSegs);
  bronzeParts.push(normalizeAndBake(inlayTemplate, compose(0, 0, 0, 0, 0, 0.125)));
  bronzeParts.push(normalizeAndBake(inlayTemplate, compose(0, 0, 0, 0, 0, -0.125)));
  inlayTemplate.dispose();

  const lipTemplate = new THREE.TorusGeometry(1.75, 0.026, tubeRadialSegs, tubeTubularSegs);
  highlightParts.push(normalizeAndBake(lipTemplate, compose(0, 0, 0, 0, 0, 0.135)));
  highlightParts.push(normalizeAndBake(lipTemplate, compose(0, 0, 0, 0, 0, -0.135)));
  lipTemplate.dispose();

  const crestTorus = new THREE.TorusGeometry(2.11, 0.032, tubeRadialSegs, tubeTubularSegs);
  highlightParts.push(normalizeAndBake(crestTorus));
  crestTorus.dispose();

  // 2. Inner Structural Ring
  const innerRing = createBeveledRingGeometry(0.95, 1.14, 0.12, 0.032, 0.038, ringCurveSegs);
  primaryParts.push(normalizeAndBake(innerRing));
  innerRing.dispose();

  const innerGrooveTemplate = new THREE.TorusGeometry(1.045, 0.022, tubeRadialSegs, tubeTubularSegs);
  bronzeParts.push(normalizeAndBake(innerGrooveTemplate, compose(0, 0, 0, 0, 0, 0.088)));
  bronzeParts.push(normalizeAndBake(innerGrooveTemplate, compose(0, 0, 0, 0, 0, -0.088)));
  innerGrooveTemplate.dispose();

  // 3. Stepped Central Hub Assembly
  const hubProfile = [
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
  const halfHub = new THREE.LatheGeometry(hubProfile, latheSegs);
  halfHub.rotateX(Math.PI / 2);
  primaryParts.push(normalizeAndBake(halfHub));
  primaryParts.push(normalizeAndBake(halfHub, compose(0, Math.PI, 0, 0, 0, 0)));
  halfHub.dispose();

  const centerChannelTemplate = new THREE.TorusGeometry(0.29, 0.028, tubeRadialSegs, latheSegs);
  bronzeParts.push(normalizeAndBake(centerChannelTemplate, compose(0, 0, 0, 0, 0, 0.155)));
  bronzeParts.push(normalizeAndBake(centerChannelTemplate, compose(0, 0, 0, 0, 0, -0.155)));
  centerChannelTemplate.dispose();

  const medallionTemplate = new THREE.CylinderGeometry(0.15, 0.17, 0.08, latheSegs);
  medallionTemplate.rotateX(Math.PI / 2);
  highlightParts.push(normalizeAndBake(medallionTemplate, compose(0, 0, 0, 0, 0, 0.21)));
  highlightParts.push(normalizeAndBake(medallionTemplate, compose(0, 0, 0, 0, 0, -0.21)));
  medallionTemplate.dispose();

  // 4. Eight Radial Spokes, Collars & Dharma Handle Finials
  const handleProfile = [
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
  const finialTemplate = new THREE.LatheGeometry(handleProfile, latheSegs);
  const spokeTemplate = new THREE.CylinderGeometry(0.064, 0.088, 1.34, 12);
  const hubLugTemplate = new THREE.CylinderGeometry(0.125, 0.145, 0.14, 12);
  const innerClampTemplate = new THREE.CylinderGeometry(0.115, 0.115, 0.24, 10);
  const saddleClampTemplate = new THREE.CylinderGeometry(0.21, 0.21, 0.36, 8);
  saddleClampTemplate.rotateX(Math.PI / 2);
  const clampPinTemplate = new THREE.CylinderGeometry(0.036, 0.036, 0.40, 10);
  clampPinTemplate.rotateX(Math.PI / 2);
  const waistRingTemplate = new THREE.TorusGeometry(0.112, 0.024, 10, 20);
  waistRingTemplate.rotateX(Math.PI / 2);
  const notchTemplate = new THREE.CylinderGeometry(0.12, 0.12, 0.28, 6);
  notchTemplate.rotateX(Math.PI / 2);

  const bakeSpokePart = (
    geo: THREE.BufferGeometry,
    angle: number,
    localY: number
  ): THREE.BufferGeometry => {
    const localMat = new THREE.Matrix4().makeTranslation(0, localY, 0);
    const angleMat = new THREE.Matrix4().makeRotationZ(angle);
    const combined = new THREE.Matrix4().multiplyMatrices(angleMat, localMat);
    return normalizeAndBake(geo, combined);
  };

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    primaryParts.push(bakeSpokePart(spokeTemplate, angle, 1.15));
    highlightParts.push(bakeSpokePart(hubLugTemplate, angle, 0.58));
    bronzeParts.push(bakeSpokePart(innerClampTemplate, angle, 1.045));
    bronzeParts.push(bakeSpokePart(saddleClampTemplate, angle, 1.87));
    highlightParts.push(bakeSpokePart(clampPinTemplate, angle, 1.87));
    highlightParts.push(bakeSpokePart(finialTemplate, angle, 2.09));
    bronzeParts.push(bakeSpokePart(waistRingTemplate, angle, 2.31));
    bronzeParts.push(bakeSpokePart(notchTemplate, angle + Math.PI / 8, 1.87));
  }

  finialTemplate.dispose();
  spokeTemplate.dispose();
  hubLugTemplate.dispose();
  innerClampTemplate.dispose();
  saddleClampTemplate.dispose();
  clampPinTemplate.dispose();
  waistRingTemplate.dispose();
  notchTemplate.dispose();

  const primaryBrassGeo = mergeGeometries(primaryParts, false)!;
  const highlightBrassGeo = mergeGeometries(highlightParts, false)!;
  const patinaBronzeGeo = mergeGeometries(bronzeParts, false)!;

  primaryParts.forEach((g) => g.dispose());
  highlightParts.forEach((g) => g.dispose());
  bronzeParts.forEach((g) => g.dispose());

  return { primaryBrassGeo, highlightBrassGeo, patinaBronzeGeo };
}

/**
 * Legacy helper preserved cleanly for `/the-wheel/design-preview` experimental prototype stage.
 */
export function buildMahoragaDharmaWheel(quality: 'mobile' | 'desktop' = 'desktop'): {
  group: THREE.Group;
  bumpMap: THREE.CanvasTexture;
} {
  const { primaryBrassGeo, highlightBrassGeo, patinaBronzeGeo } = buildMergedWheelGeometries(quality);
  const bumpMap = createBrushedMetalTexture(quality === 'mobile' ? 64 : 128);

  const burnishedGold = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#C5A46B'),
    metalness: 0.92,
    roughness: 0.28,
    bumpMap,
    bumpScale: 0.008,
    envMapIntensity: 1.15,
  });

  const radiantGold = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#DEC187'),
    metalness: 0.95,
    roughness: 0.2,
    bumpMap,
    bumpScale: 0.005,
    envMapIntensity: 1.25,
  });

  const shadowedBronze = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#654A20'),
    metalness: 0.86,
    roughness: 0.44,
    bumpMap,
    bumpScale: 0.01,
    envMapIntensity: 0.95,
  });

  const wheelGroup = new THREE.Group();
  const m1 = new THREE.Mesh(primaryBrassGeo, burnishedGold);
  const m2 = new THREE.Mesh(highlightBrassGeo, radiantGold);
  const m3 = new THREE.Mesh(patinaBronzeGeo, shadowedBronze);
  wheelGroup.add(m1, m2, m3);

  return { group: wheelGroup, bumpMap };
}
