"use client";

import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { ChessPlayer, PieceType } from "@/lib/chess/engine";

export type StauntonSpriteKey = `${ChessPlayer}-${PieceType}`;
export type StauntonSpriteMap = Record<StauntonSpriteKey, string>;

const SPRITE_SIZE = 320;
const FELT_HEIGHT = 0.042;
const FELT_COLOR = 0x1d5f3a;

// Shared deterministic PRNG for organic wood grain textures
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createWoodTextures(variant: "light" | "dark"): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d")!;
  const bCtx = bumpCanvas.getContext("2d")!;
  const rCtx = roughCanvas.getContext("2d")!;

  const rng = mulberry32(variant === "light" ? 1849 : 2027);

  // Base wood tone (Warm Ivory Boxwood vs. Deep Espresso-Ebony — calibrated for walnut/maple board)
  const baseR = variant === "light" ? 242 : 44;
  const baseG = variant === "light" ? 228 : 33;
  const baseB = variant === "light" ? 194 : 24;

  const cImg = cCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  const phaseA = rng() * Math.PI * 2;
  const phaseB = rng() * Math.PI * 2;
  const phaseC = rng() * Math.PI * 2;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Smooth flowing turned-wood grain ribbons
      const warp =
        Math.sin(u * Math.PI * 4 + phaseA) * 0.045 +
        Math.sin(v * Math.PI * 6 + u * Math.PI * 2 + phaseB) * 0.028 +
        Math.cos(u * Math.PI * 10 - v * Math.PI * 4 + phaseC) * 0.012;

      const rings = Math.sin((u * 16 + v * 2.2 + warp * 14) * Math.PI * 2);
      const fineFiber =
        Math.sin((u * 96 + warp * 28) * Math.PI * 2) * 0.25 +
        Math.sin((v * 52 + u * 8) * Math.PI * 2) * 0.12;
      const micro = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
      const grain = rings * 0.55 + fineFiber * 0.35 + (micro - 0.5) * 0.08;

      const idx = (y * size + x) * 4;
      const amp = variant === "light" ? 22 : 13;
      const r = Math.max(0, Math.min(255, Math.round(baseR + grain * amp)));
      const g = Math.max(0, Math.min(255, Math.round(baseG + grain * (amp * 0.88))));
      const b = Math.max(0, Math.min(255, Math.round(baseB + grain * (amp * 0.72))));

      cImg.data[idx] = r;
      cImg.data[idx + 1] = g;
      cImg.data[idx + 2] = b;
      cImg.data[idx + 3] = 255;

      const bump = Math.max(0, Math.min(255, Math.round(128 + grain * 48)));
      bImg.data[idx] = bump;
      bImg.data[idx + 1] = bump;
      bImg.data[idx + 2] = bump;
      bImg.data[idx + 3] = 255;

      const roughVal = variant === "light" ? 112 : 98;
      const rough = Math.max(55, Math.min(200, Math.round(roughVal - grain * 26)));
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap, roughnessMap };
}

export function createStauntonMaterialSet(
  variant: "light" | "dark",
  maxAnisotropy: number
) {
  const textures = createWoodTextures(variant);
  textures.map.anisotropy = maxAnisotropy;
  textures.bumpMap.anisotropy = maxAnisotropy;
  textures.roughnessMap.anisotropy = maxAnisotropy;

  const wood = new THREE.MeshPhysicalMaterial({
    color: variant === "light" ? 0xfcf6e8 : 0xf0e6d8,
    map: textures.map,
    bumpMap: textures.bumpMap,
    bumpScale: variant === "light" ? 0.018 : 0.014,
    roughnessMap: textures.roughnessMap,
    roughness: variant === "light" ? 0.62 : 0.54,
    metalness: 0.02,
    clearcoat: variant === "light" ? 0.18 : 0.28,
    clearcoatRoughness: variant === "light" ? 0.36 : 0.28,
    envMapIntensity: variant === "light" ? 0.44 : 0.56,
  });

  // Darker recess material for Bishop mitre cut & Rook interior well
  const recess = new THREE.MeshStandardMaterial({
    color: variant === "light" ? 0x6b522c : 0x0b0805,
    roughness: 0.88,
    metalness: 0,
  });

  // Subtle green baize felt pad beneath every piece (signature Option 1 detail)
  const felt = new THREE.MeshStandardMaterial({
    color: FELT_COLOR,
    roughness: 0.96,
    metalness: 0,
  });

  return {
    wood,
    recess,
    felt,
    textures: [textures.map, textures.bumpMap, textures.roughnessMap],
  };
}

function makeFeltPad(radius: number, feltMat: THREE.Material): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(radius * 0.97, radius * 0.99, FELT_HEIGHT, 40);
  const mesh = new THREE.Mesh(geo, feltMat);
  mesh.position.y = FELT_HEIGHT * 0.5;
  return mesh;
}

function makeLathe(
  rawPoints: Array<[number, number]>,
  mat: THREE.Material,
  segments = 48
): THREE.Mesh {
  const pts = rawPoints.map(([r, y]) => new THREE.Vector2(Math.max(0.002, r), y));
  const geo = new THREE.LatheGeometry(pts, segments);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function buildPawn(wood: THREE.Material, felt: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const baseR = 0.44;
  g.add(makeFeltPad(baseR, felt));

  const body = makeLathe(
    [
      [0.01, FELT_HEIGHT],
      [0.44, FELT_HEIGHT],
      [0.45, 0.085],
      [0.43, 0.145],
      [0.37, 0.195],
      [0.4, 0.245],
      [0.36, 0.3],
      [0.29, 0.35],
      [0.22, 0.49],
      [0.175, 0.66],
      [0.155, 0.8],
      [0.275, 0.835],
      [0.285, 0.885],
      [0.21, 0.925],
      [0.14, 0.955],
    ],
    wood
  );
  g.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.245, 36, 28), wood);
  head.position.y = 1.155;
  g.add(head);

  return g;
}

function buildRook(
  wood: THREE.Material,
  recess: THREE.Material,
  felt: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const baseR = 0.48;
  g.add(makeFeltPad(baseR, felt));

  const body = makeLathe(
    [
      [0.01, FELT_HEIGHT],
      [0.48, FELT_HEIGHT],
      [0.49, 0.095],
      [0.465, 0.165],
      [0.41, 0.22],
      [0.435, 0.27],
      [0.375, 0.335],
      [0.32, 0.42],
      [0.27, 0.68],
      [0.25, 0.92],
      [0.275, 1.07],
      [0.375, 1.145],
      [0.395, 1.2],
      [0.375, 1.235],
      [0.39, 1.38],
      [0.255, 1.38],
      [0.25, 1.22],
      [0.01, 1.22],
    ],
    wood
  );
  g.add(body);

  // Dark inner parapet well for authentic depth
  const well = new THREE.Mesh(new THREE.CylinderGeometry(0.252, 0.248, 0.05, 32), recess);
  well.position.y = 1.235;
  g.add(well);

  // 6 sculpted curved merlon crenellations around the turret rim
  const merlonCount = 6;
  const innerR = 0.255;
  const outerR = 0.395;
  const spanAngle = (Math.PI * 2) / merlonCount * 0.6;
  for (let i = 0; i < merlonCount; i++) {
    const startAngle = i * ((Math.PI * 2) / merlonCount) + 0.12;
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, startAngle, startAngle + spanAngle, false);
    shape.absarc(0, 0, innerR, startAngle + spanAngle, startAngle, true);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 12,
    });
    geo.rotateX(-Math.PI / 2);
    const merlon = new THREE.Mesh(geo, wood);
    merlon.position.y = 1.37;
    g.add(merlon);
  }

  return g;
}

function buildBishop(
  wood: THREE.Material,
  recess: THREE.Material,
  felt: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const baseR = 0.5;
  g.add(makeFeltPad(baseR, felt));

  const body = makeLathe(
    [
      [0.01, FELT_HEIGHT],
      [0.5, FELT_HEIGHT],
      [0.51, 0.1],
      [0.485, 0.17],
      [0.425, 0.23],
      [0.455, 0.28],
      [0.39, 0.35],
      [0.305, 0.43],
      [0.24, 0.66],
      [0.19, 0.94],
      [0.17, 1.07],
      [0.315, 1.11],
      [0.325, 1.155],
      [0.255, 1.19],
      [0.275, 1.235],
      [0.195, 1.275],
      [0.275, 1.38],
      [0.305, 1.49],
      [0.265, 1.61],
      [0.17, 1.71],
      [0.075, 1.765],
      [0.01, 1.77],
    ],
    wood
  );
  g.add(body);

  // Diagonal carved mitre cleft notch (dark recessed wedge across upper right face)
  const slotGeo = new THREE.BoxGeometry(0.068, 0.29, 0.42);
  const slot = new THREE.Mesh(slotGeo, recess);
  slot.position.set(0.115, 1.56, 0.16);
  slot.rotation.z = -0.58;
  slot.rotation.y = 0.35;
  g.add(slot);

  // Crisp finial knob at the apex
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 18), wood);
  finial.position.y = 1.83;
  g.add(finial);

  return g;
}

function buildKnight(
  wood: THREE.Material,
  recess: THREE.Material,
  felt: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const baseR = 0.5;
  g.add(makeFeltPad(baseR, felt));

  // Classic Staunton turned pedestal base
  const base = makeLathe(
    [
      [0.01, FELT_HEIGHT],
      [0.5, FELT_HEIGHT],
      [0.515, 0.1],
      [0.485, 0.175],
      [0.425, 0.235],
      [0.455, 0.29],
      [0.395, 0.355],
      [0.335, 0.43],
      [0.315, 0.495],
      [0.01, 0.495],
    ],
    wood
  );
  g.add(base);

  // Sculpted Parthenon horse head & sweeping arched neck (facing slightly left-forward)
  const horse = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-0.28, 0.46);
  shape.bezierCurveTo(-0.3, 0.62, -0.22, 0.78, -0.1, 0.96);
  // Throat / underside of jaw
  shape.bezierCurveTo(-0.04, 1.05, -0.05, 1.09, -0.12, 1.09);
  shape.bezierCurveTo(-0.22, 1.09, -0.32, 1.02, -0.39, 1.03);
  // Chin / Lower lip / Muzzle
  shape.bezierCurveTo(-0.46, 1.04, -0.5, 1.1, -0.49, 1.18);
  shape.bezierCurveTo(-0.48, 1.24, -0.41, 1.29, -0.33, 1.33);
  // Nose bridge up toward forehead
  shape.bezierCurveTo(-0.22, 1.4, -0.14, 1.5, -0.07, 1.59);
  // Pointed ear tip
  shape.lineTo(0.01, 1.74);
  shape.bezierCurveTo(0.06, 1.74, 0.09, 1.66, 0.1, 1.58);
  // Sweeping arched crest / mane
  shape.bezierCurveTo(0.24, 1.54, 0.36, 1.39, 0.39, 1.15);
  shape.bezierCurveTo(0.41, 0.96, 0.36, 0.74, 0.31, 0.46);
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.3,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.07,
    bevelSegments: 5,
    curveSegments: 22,
  });
  extrudeGeo.translate(0, 0, -0.15);
  extrudeGeo.computeVertexNormals();
  horse.add(new THREE.Mesh(extrudeGeo, wood));

  // Secondary sculpted cheek/ear ridge for real 3D fullness
  const earShape = new THREE.Shape();
  earShape.moveTo(-0.02, 1.52);
  earShape.lineTo(0.06, 1.7);
  earShape.lineTo(0.12, 1.54);
  earShape.closePath();
  const earGeo = new THREE.ExtrudeGeometry(earShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  const earBack = new THREE.Mesh(earGeo, wood);
  earBack.position.set(0.03, -0.01, -0.2);
  horse.add(earBack);

  // Raised mane comb ridge along the back of the neck
  const maneCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.12, 1.56, 0),
    new THREE.Vector3(0.29, 1.44, 0),
    new THREE.Vector3(0.4, 1.18, 0),
    new THREE.Vector3(0.41, 0.88, 0),
    new THREE.Vector3(0.34, 0.56, 0),
  ]);
  const maneGeo = new THREE.TubeGeometry(maneCurve, 24, 0.055, 10, false);
  horse.add(new THREE.Mesh(maneGeo, wood));

  // Subtle carved eye & nostril beads on both sides
  const eyeGeo = new THREE.SphereGeometry(0.032, 12, 10);
  const eyeFront = new THREE.Mesh(eyeGeo, recess);
  eyeFront.position.set(-0.14, 1.39, 0.21);
  horse.add(eyeFront);

  const eyeBack = new THREE.Mesh(eyeGeo, recess);
  eyeBack.position.set(-0.14, 1.39, -0.21);
  horse.add(eyeBack);

  const nostrilGeo = new THREE.SphereGeometry(0.024, 10, 8);
  const nostrilFront = new THREE.Mesh(nostrilGeo, recess);
  nostrilFront.position.set(-0.4, 1.2, 0.18);
  horse.add(nostrilFront);

  // Subtle jaw crease line
  const jawGeo = new THREE.BoxGeometry(0.18, 0.022, 0.04);
  const jaw = new THREE.Mesh(jawGeo, recess);
  jaw.position.set(-0.37, 1.12, 0.215);
  jaw.rotation.z = 0.2;
  horse.add(jaw);

  // Slight dramatic 3/4 turn facing left-forward
  horse.rotation.y = 0.26;
  g.add(horse);

  return g;
}

function buildQueen(
  wood: THREE.Material,
  recess: THREE.Material,
  felt: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const baseR = 0.54;
  g.add(makeFeltPad(baseR, felt));

  const body = makeLathe(
    [
      [0.01, FELT_HEIGHT],
      [0.54, FELT_HEIGHT],
      [0.555, 0.105],
      [0.525, 0.18],
      [0.46, 0.245],
      [0.495, 0.3],
      [0.425, 0.375],
      [0.335, 0.465],
      [0.265, 0.78],
      [0.215, 1.12],
      [0.195, 1.26],
      [0.345, 1.3],
      [0.36, 1.35],
      [0.275, 1.39],
      [0.305, 1.435],
      [0.225, 1.48],
      [0.32, 1.66],
      [0.385, 1.82],
      [0.345, 1.86],
      [0.265, 1.86],
      [0.21, 1.94],
      [0.11, 1.99],
      [0.01, 2.0],
    ],
    wood
  );
  g.add(body);

  // Subtle recessed ring under coronet rim
  const rimShadow = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.018, 12, 36),
    recess
  );
  rimShadow.rotation.x = Math.PI / 2;
  rimShadow.position.y = 1.825;
  g.add(rimShadow);

  // 8 classic scalloped coronet points with pearl tips
  const points = 8;
  const pearlGeo = new THREE.SphereGeometry(0.058, 16, 12);
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2 + 0.18;
    const x = Math.cos(a) * 0.36;
    const z = Math.sin(a) * 0.36;

    const tip = new THREE.Mesh(pearlGeo, wood);
    tip.position.set(x, 1.915, z);
    g.add(tip);
  }

  // Top regal pearl finial
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 18), wood);
  finial.position.y = 2.08;
  g.add(finial);

  return g;
}

function buildKing(
  wood: THREE.Material,
  recess: THREE.Material,
  felt: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const baseR = 0.56;
  g.add(makeFeltPad(baseR, felt));

  const body = makeLathe(
    [
      [0.01, FELT_HEIGHT],
      [0.56, FELT_HEIGHT],
      [0.58, 0.11],
      [0.545, 0.19],
      [0.475, 0.255],
      [0.515, 0.315],
      [0.44, 0.39],
      [0.345, 0.49],
      [0.275, 0.85],
      [0.225, 1.24],
      [0.205, 1.38],
      [0.365, 1.425],
      [0.38, 1.48],
      [0.29, 1.52],
      [0.325, 1.565],
      [0.245, 1.615],
      [0.33, 1.79],
      [0.38, 1.95],
      [0.34, 2.045],
      [0.24, 2.09],
      [0.12, 2.11],
      [0.01, 2.115],
    ],
    wood
  );
  g.add(body);

  // Subtle decorative collar ring beneath domed crown
  const crownBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.355, 0.016, 10, 36),
    recess
  );
  crownBand.rotation.x = Math.PI / 2;
  crownBand.position.y = 1.92;
  g.add(crownBand);

  // Iconic chamfered Staunton Cross Finial
  const crossShape = new THREE.Shape();
  const w = 0.058;
  const arm = 0.145;
  const y0 = 0;
  const y1 = 0.14;
  const y2 = 0.245;
  const y3 = 0.365;
  crossShape.moveTo(-w, y0);
  crossShape.lineTo(w, y0);
  crossShape.lineTo(w, y1);
  crossShape.lineTo(arm, y1);
  crossShape.lineTo(arm, y2);
  crossShape.lineTo(w, y2);
  crossShape.lineTo(w, y3);
  crossShape.lineTo(-w, y3);
  crossShape.lineTo(-w, y2);
  crossShape.lineTo(-arm, y2);
  crossShape.lineTo(-arm, y1);
  crossShape.lineTo(-w, y1);
  crossShape.closePath();

  const crossGeo = new THREE.ExtrudeGeometry(crossShape, {
    depth: 0.095,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.016,
    bevelSegments: 2,
  });
  crossGeo.translate(0, 0, -0.0475);
  const cross = new THREE.Mesh(crossGeo, wood);
  cross.position.y = 2.09;
  g.add(cross);

  // Subtle cross collar plinth
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.12, 0.055, 24),
    wood
  );
  plinth.position.y = 2.095;
  g.add(plinth);

  return g;
}

function buildPieceMesh(
  type: PieceType,
  wood: THREE.Material,
  recess: THREE.Material,
  felt: THREE.Material
): THREE.Group {
  switch (type) {
    case "p":
      return buildPawn(wood, felt);
    case "r":
      return buildRook(wood, recess, felt);
    case "n":
      return buildKnight(wood, recess, felt);
    case "b":
      return buildBishop(wood, recess, felt);
    case "q":
      return buildQueen(wood, recess, felt);
    case "k":
      return buildKing(wood, recess, felt);
  }
}

export function detectSoftwareGl(): boolean {
  try {
    const testCanvas = document.createElement("canvas");
    const gl = testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((node) => {
    if (node instanceof THREE.Mesh) {
      node.geometry.dispose();
    }
  });
}

let cachedSprites: StauntonSpriteMap | null = null;
let pendingBake: Promise<StauntonSpriteMap | null> | null = null;

/**
 * Bakes all 12 Classic Staunton Wood 3D pieces (White ivory boxwood + Black espresso-ebony,
 * each with green felt base pads, procedural wood grain, PMREM studio reflections, and
 * transparent RGBA backgrounds) once per browser session using a single ephemeral WebGLRenderer.
 */
export function getStauntonSprites(): Promise<StauntonSpriteMap | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (cachedSprites) return Promise.resolve(cachedSprites);
  if (pendingBake) return pendingBake;

  pendingBake = new Promise<StauntonSpriteMap | null>((resolve) => {
    try {
      const isSoftwareGl = detectSoftwareGl();
      const canvas = document.createElement("canvas");
      canvas.width = SPRITE_SIZE;
      canvas.height = SPRITE_SIZE;

      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isSoftwareGl,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance",
      });
      renderer.setSize(SPRITE_SIZE, SPRITE_SIZE, false);
      renderer.setPixelRatio(1);
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;

      const scene = new THREE.Scene();

      // Studio environment reflections for natural satin wood clearcoat sheen
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmrem.dispose();

      // Balanced 3-point warm/cool studio rig (tuned separately for ivory boxwood vs. espresso-ebony)
      const hemiLight = new THREE.HemisphereLight(0xf3f6ff, 0x4b3824, 0.95);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.55);
      keyLight.position.set(-3.2, 4.4, 4.2);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xdce8ff, 0.85);
      fillLight.position.set(3.5, 2.0, 2.6);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xfff6e8, 2.1);
      rimLight.position.set(2.2, 3.0, -3.6);
      scene.add(rimLight);

      const backRim = new THREE.DirectionalLight(0xfff2dc, 1.3);
      backRim.position.set(-2.4, 2.8, -3.2);
      scene.add(backRim);

      // Shared 19-degree elevated front camera so every piece preserves exact FIDE height hierarchy
      const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 40);
      camera.position.set(0.32, 2.48, 7.65);
      camera.lookAt(0, 1.13, 0);

      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const lightMats = createStauntonMaterialSet("light", maxAniso);
      const darkMats = createStauntonMaterialSet("dark", maxAniso);

      const result = {} as StauntonSpriteMap;
      const types: PieceType[] = ["k", "q", "b", "n", "r", "p"];

      for (const player of [1, 2] as const) {
        const isLight = player === 1;
        const mats = isLight ? lightMats : darkMats;

        // Calibrated studio rim & key balance: sculptural ivory shading and deep satin ebony edges
        rimLight.intensity = isLight ? 1.15 : 2.35;
        backRim.intensity = isLight ? 0.8 : 1.55;
        keyLight.intensity = isLight ? 1.85 : 2.35;
        fillLight.intensity = isLight ? 0.55 : 0.92;

        for (const type of types) {
          const piece = buildPieceMesh(type, mats.wood, mats.recess, mats.felt);
          scene.add(piece);

          // Synchronous render before immediate toDataURL() export
          renderer.render(scene, camera);
          result[`${player}-${type}`] = canvas.toDataURL("image/png");

          scene.remove(piece);
          disposeObject3D(piece);
        }
      }

      // Clean up all GPU resources immediately after baking sprites
      for (const m of [lightMats, darkMats]) {
        m.wood.dispose();
        m.recess.dispose();
        m.felt.dispose();
        m.textures.forEach((t) => t.dispose());
      }
      envTex.dispose();
      renderer.dispose();
      renderer.forceContextLoss();

      cachedSprites = result;
      resolve(result);
    } catch {
      resolve(null);
    }
  });

  return pendingBake;
}
