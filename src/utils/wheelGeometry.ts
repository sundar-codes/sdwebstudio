import * as THREE from 'three';

/**
 * Checks whether the current browser supports WebGL / WebGL2 rendering.
 */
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
 * Generates a fine procedural brushed-metal bump map so gilded surfaces catch realistic directional micro-reflections.
 */
export function createBrushedMetalTexture(): THREE.CanvasTexture {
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
 * Creates a chamfered annular ring mesh via ExtrudeGeometry with architectural bevels.
 */
export function createBeveledRingGeometry(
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
 * Builds an intricate Mahoraga-inspired eight-handled Dharma Wheel mesh
 * with stepped antique-gold bevel rings, central mechanical core, rim saddle lugs, and turned lotus finials.
 */
export function buildMahoragaDharmaWheel(): {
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

  // 3. Multi-stepped Central Mechanical Hub Core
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

  // 4. Turned Mahoraga Dharma-wheel handle finial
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

  const spokeCoreGeo = new THREE.CylinderGeometry(0.064, 0.088, 1.34, 16);
  // Sculpted cylindrical/chamfered bronze sleeves instead of sharp flat boxes
  const spokeSleeveGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.24, 12);
  const saddleClampGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.36, 8);
  saddleClampGeo.rotateX(Math.PI / 2);
  const collarPinGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.40, 12);
  collarPinGeo.rotateX(Math.PI / 2);
  const rimNotchGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.28, 6);
  rimNotchGeo.rotateX(Math.PI / 2);

  const spokeCount = 8;
  for (let i = 0; i < spokeCount; i++) {
    const angle = (i / spokeCount) * Math.PI * 2;
    const spokeAssembly = new THREE.Group();
    spokeAssembly.rotation.z = angle;

    const spoke = new THREE.Mesh(spokeCoreGeo, burnishedGold);
    spoke.position.y = 1.15;
    spoke.castShadow = true;
    spoke.receiveShadow = true;
    spokeAssembly.add(spoke);

    const innerClamp = new THREE.Mesh(spokeSleeveGeo, shadowedBronze);
    innerClamp.position.y = 1.045;
    innerClamp.castShadow = true;
    spokeAssembly.add(innerClamp);

    const hubLug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.125, 0.145, 0.14, 16),
      radiantGold
    );
    hubLug.position.y = 0.58;
    spokeAssembly.add(hubLug);

    const saddleClamp = new THREE.Mesh(saddleClampGeo, shadowedBronze);
    saddleClamp.position.y = 1.87;
    saddleClamp.castShadow = true;
    saddleClamp.receiveShadow = true;
    spokeAssembly.add(saddleClamp);

    const clampPin = new THREE.Mesh(collarPinGeo, radiantGold);
    clampPin.position.y = 1.87;
    spokeAssembly.add(clampPin);

    const handleFinial = new THREE.Mesh(handleFinialGeo, radiantGold);
    handleFinial.position.y = 2.09;
    handleFinial.castShadow = true;
    handleFinial.receiveShadow = true;
    spokeAssembly.add(handleFinial);

    const handleWaistRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.112, 0.024, 14, 28),
      shadowedBronze
    );
    handleWaistRing.rotation.x = Math.PI / 2;
    handleWaistRing.position.y = 2.31;
    spokeAssembly.add(handleWaistRing);

    wheelGroup.add(spokeAssembly);

    const notchHolder = new THREE.Group();
    notchHolder.rotation.z = angle + Math.PI / 8;
    const notchBlock = new THREE.Mesh(rimNotchGeo, shadowedBronze);
    notchBlock.position.y = 1.87;
    notchHolder.add(notchBlock);
    wheelGroup.add(notchHolder);
  }

  return { group: wheelGroup, bumpMap };
}
