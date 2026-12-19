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
      ctx.fillStyle = `rgba(${tone},${tone},${tone},0.22)`;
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
  // Keep uniform vertex attributes across Extrude/Torus/Cylinder/Sphere/Lathe before mergeGeometries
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
 * Builds the symmetrical eight-spoked Dharma wheel matching the grayscale Blender
 * geometry reference cleanly across front and three-quarter angles:
 * - Substantial central domed hub
 * - Secondary concentric inner ring
 * - Clean circular outer ring
 * - Eight equally spaced cylindrical radial spokes
 * - Eight spherical terminal knobs
 * Merged strictly into 3 BufferGeometries (1 per metallic finish tier -> 3 draw calls).
 */
export function buildMergedWheelGeometries(
  quality: 'mobile' | 'desktop' = 'desktop'
): MergedWheelGeometrySet {
  const ringCurveSegs = quality === 'mobile' ? 48 : 72;
  const latheSegs = quality === 'mobile' ? 20 : 32;
  const tubeRadialSegs = quality === 'mobile' ? 10 : 14;
  const tubeTubularSegs = quality === 'mobile' ? 48 : 72;
  const sphereWidthSegs = quality === 'mobile' ? 20 : 32;
  const sphereHeightSegs = quality === 'mobile' ? 14 : 24;
  const spokeSegs = quality === 'mobile' ? 12 : 16;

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

  // 1. Primary Circular Outer Ring (r = 1.44..1.78, matching reference band thickness & placement)
  const mainOuterRim = createBeveledRingGeometry(1.44, 1.78, 0.14, 0.026, 0.032, ringCurveSegs);
  primaryParts.push(normalizeAndBake(mainOuterRim));
  mainOuterRim.dispose();

  // Polished gold bevel edges along outer/inner ring chamfers + subtle recessed bronze channel groove
  const outerChamfer = new THREE.TorusGeometry(1.78, 0.018, tubeRadialSegs, tubeTubularSegs);
  const innerChamfer = new THREE.TorusGeometry(1.44, 0.018, tubeRadialSegs, tubeTubularSegs);
  highlightParts.push(normalizeAndBake(outerChamfer, compose(0, 0, 0, 0, 0, 0.088)));
  highlightParts.push(normalizeAndBake(outerChamfer, compose(0, 0, 0, 0, 0, -0.088)));
  highlightParts.push(normalizeAndBake(innerChamfer, compose(0, 0, 0, 0, 0, 0.088)));
  highlightParts.push(normalizeAndBake(innerChamfer, compose(0, 0, 0, 0, 0, -0.088)));
  outerChamfer.dispose();
  innerChamfer.dispose();

  const ringGroove = createBeveledRingGeometry(1.565, 1.655, 0.016, 0.008, 0.008, ringCurveSegs);
  bronzeParts.push(normalizeAndBake(ringGroove, compose(0, 0, 0, 0, 0, 0.098)));
  bronzeParts.push(normalizeAndBake(ringGroove, compose(0, 0, 0, 0, 0, -0.098)));
  ringGroove.dispose();

  // 2. Secondary Concentric Inner Ring surrounding the hub dome (r = 0.38..0.54)
  const innerConcentricRing = createBeveledRingGeometry(
    0.38,
    0.54,
    0.13,
    0.022,
    0.026,
    ringCurveSegs
  );
  primaryParts.push(normalizeAndBake(innerConcentricRing));
  innerConcentricRing.dispose();

  const innerRingLip = new THREE.TorusGeometry(0.54, 0.014, tubeRadialSegs, tubeTubularSegs);
  highlightParts.push(normalizeAndBake(innerRingLip, compose(0, 0, 0, 0, 0, 0.082)));
  highlightParts.push(normalizeAndBake(innerRingLip, compose(0, 0, 0, 0, 0, -0.082)));
  innerRingLip.dispose();

  const innerRecessSeam = new THREE.TorusGeometry(0.37, 0.018, tubeRadialSegs, latheSegs);
  bronzeParts.push(normalizeAndBake(innerRecessSeam, compose(0, 0, 0, 0, 0, 0.082)));
  bronzeParts.push(normalizeAndBake(innerRecessSeam, compose(0, 0, 0, 0, 0, -0.082)));
  innerRecessSeam.dispose();

  // 3. Substantial Central Domed Hub (matching sculpted central sphere boss in Blender reference)
  const hubProfile = [
    new THREE.Vector2(0.0, 0.33),
    new THREE.Vector2(0.11, 0.315),
    new THREE.Vector2(0.21, 0.265),
    new THREE.Vector2(0.295, 0.185),
    new THREE.Vector2(0.345, 0.09),
    new THREE.Vector2(0.36, 0.0),
  ];
  const halfHub = new THREE.LatheGeometry(hubProfile, latheSegs);
  halfHub.rotateX(Math.PI / 2);
  primaryParts.push(normalizeAndBake(halfHub));
  primaryParts.push(normalizeAndBake(halfHub, compose(0, Math.PI, 0, 0, 0, 0)));
  halfHub.dispose();

  // Subtle polished equatorial rim around central hub sphere
  const hubBelt = new THREE.TorusGeometry(0.352, 0.02, tubeRadialSegs, latheSegs);
  highlightParts.push(normalizeAndBake(hubBelt));
  hubBelt.dispose();

  // 4. Eight Equally Spaced Radial Spokes + Eight Spherical Terminal Knobs
  // Spokes extend continuously from r = 0.26 (anchored in hub) straight through r = 1.44..1.78
  // out to r = 2.24 (seating cleanly inside the 0.42-radius spheres centered at r = 2.48).
  const spokeTemplate = new THREE.CylinderGeometry(0.088, 0.088, 1.98, spokeSegs);
  const terminalSphereTemplate = new THREE.SphereGeometry(0.42, sphereWidthSegs, sphereHeightSegs);
  const subtleSeamCollar = new THREE.TorusGeometry(0.094, 0.015, 8, spokeSegs);
  subtleSeamCollar.rotateX(Math.PI / 2);

  const bakeAlongRay = (
    geo: THREE.BufferGeometry,
    angle: number,
    radialDist: number
  ): THREE.BufferGeometry => {
    const tMat = new THREE.Matrix4().makeTranslation(0, radialDist, 0);
    const rMat = new THREE.Matrix4().makeRotationZ(angle);
    return normalizeAndBake(geo, new THREE.Matrix4().multiplyMatrices(rMat, tMat));
  };

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    primaryParts.push(bakeAlongRay(spokeTemplate, angle, 1.25));
    primaryParts.push(bakeAlongRay(terminalSphereTemplate, angle, 2.48));

    // Restrained recessed bronze collars at ring intersections and sphere neck for real metallic separation
    bronzeParts.push(bakeAlongRay(subtleSeamCollar, angle, 1.435));
    bronzeParts.push(bakeAlongRay(subtleSeamCollar, angle, 1.785));
    bronzeParts.push(bakeAlongRay(subtleSeamCollar, angle, 2.09));
  }

  spokeTemplate.dispose();
  terminalSphereTemplate.dispose();
  subtleSeamCollar.dispose();

  const primaryBrassGeo = mergeGeometries(primaryParts, false)!;
  const highlightBrassGeo = mergeGeometries(highlightParts, false)!;
  const patinaBronzeGeo = mergeGeometries(bronzeParts, false)!;

  primaryParts.forEach((g) => g.dispose());
  highlightParts.forEach((g) => g.dispose());
  bronzeParts.forEach((g) => g.dispose());

  return { primaryBrassGeo, highlightBrassGeo, patinaBronzeGeo };
}

/**
 * Compatibility helper preserved cleanly for `/the-wheel/design-preview` prototype stages.
 */
export function buildMahoragaDharmaWheel(quality: 'mobile' | 'desktop' = 'desktop'): {
  group: THREE.Group;
  bumpMap: THREE.CanvasTexture;
} {
  const { primaryBrassGeo, highlightBrassGeo, patinaBronzeGeo } = buildMergedWheelGeometries(quality);
  const bumpMap = createBrushedMetalTexture(quality === 'mobile' ? 64 : 128);

  const burnishedGold = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#C5A46B'),
    metalness: 0.9,
    roughness: 0.28,
    bumpMap,
    bumpScale: 0.007,
    envMapIntensity: 1.1,
  });

  const radiantGold = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#DFC48D'),
    metalness: 0.94,
    roughness: 0.2,
    bumpMap,
    bumpScale: 0.004,
    envMapIntensity: 1.2,
  });

  const shadowedBronze = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4E3918'),
    metalness: 0.84,
    roughness: 0.46,
    bumpMap,
    bumpScale: 0.009,
    envMapIntensity: 0.88,
  });

  const wheelGroup = new THREE.Group();
  wheelGroup.add(
    new THREE.Mesh(primaryBrassGeo, burnishedGold),
    new THREE.Mesh(highlightBrassGeo, radiantGold),
    new THREE.Mesh(patinaBronzeGeo, shadowedBronze)
  );

  return { group: wheelGroup, bumpMap };
}
