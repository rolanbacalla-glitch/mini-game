"use client";

import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { ChessPlayer, PieceType } from "@/lib/chess/engine";

export type StauntonSpriteKey = `${ChessPlayer}-${PieceType}`;
export type StauntonSpriteMap = Record<StauntonSpriteKey, string>;

const SPRITE_SIZE = 320;
const FELT_HEIGHT = 0.042;
const FELT_COLOR = 0x1d5f3a;
const PIECE_WIDTH_SCALE = 0.91;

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
  const scaledR = radius * PIECE_WIDTH_SCALE;
  const geo = new THREE.CylinderGeometry(scaledR * 0.97, scaledR * 0.99, FELT_HEIGHT, 40);
  const mesh = new THREE.Mesh(geo, feltMat);
  mesh.position.y = FELT_HEIGHT * 0.5;
  return mesh;
}

function makeLathe(
  rawPoints: Array<[number, number]>,
  mat: THREE.Material,
  segments = 48
): THREE.Mesh {
  const pts = rawPoints.map(
    ([r, y]) => new THREE.Vector2(Math.max(0.002, r * PIECE_WIDTH_SCALE), y)
  );
  const geo = new THREE.LatheGeometry(pts, segments);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function buildPawn(wood: THREE.Material, felt: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const baseR = 0.72;
  g.add(makeFeltPad(baseR, felt));

  const body = makeLathe(
    [
      [0.01, FELT_HEIGHT],
      [0.72, FELT_HEIGHT],
      [0.74, 0.1],
      [0.705, 0.175],
      [0.625, 0.235],
      [0.66, 0.295],
      [0.585, 0.36],
      [0.485, 0.42],
      [0.395, 0.56],
      [0.32, 0.72],
      [0.29, 0.85],
      [0.465, 0.89],
      [0.48, 0.945],
      [0.365, 0.99],
      [0.25, 1.02],
    ],
    wood
  );
  g.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.335 * 0.93, 36, 28), wood);
  head.position.y = 1.17;
  g.add(head);

  return g;
}

function buildRook(
  wood: THREE.Material,
  recess: THREE.Material,
  felt: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const baseR = 0.81;
  g.add(makeFeltPad(baseR, felt));

  const body = makeLathe(
    [
      [0.01, FELT_HEIGHT],
      [0.81, FELT_HEIGHT],
      [0.84, 0.115],
      [0.79, 0.195],
      [0.7, 0.26],
      [0.74, 0.32],
      [0.65, 0.39],
      [0.575, 0.48],
      [0.5, 0.75],
      [0.46, 1.0],
      [0.49, 1.16],
      [0.615, 1.245],
      [0.64, 1.305],
      [0.615, 1.35],
      [0.635, 1.51],
      [0.41, 1.51],
      [0.405, 1.33],
      [0.01, 1.33],
    ],
    wood
  );
  g.add(body);

  // Dark inner parapet well for authentic depth
  const well = new THREE.Mesh(
    new THREE.CylinderGeometry(0.41 * PIECE_WIDTH_SCALE, 0.402 * PIECE_WIDTH_SCALE, 0.06, 32),
    recess
  );
  well.position.y = 1.345;
  g.add(well);

  // 6 sculpted curved merlon crenellations around the turret rim
  const merlonCount = 6;
  const innerR = 0.41 * PIECE_WIDTH_SCALE;
  const outerR = 0.64 * PIECE_WIDTH_SCALE;
  const spanAngle = ((Math.PI * 2) / merlonCount) * 0.62;
  for (let i = 0; i < merlonCount; i++) {
    const startAngle = i * ((Math.PI * 2) / merlonCount) + 0.11;
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, startAngle, startAngle + spanAngle, false);
    shape.absarc(0, 0, innerR, startAngle + spanAngle, startAngle, true);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.016,
      bevelSegments: 2,
      curveSegments: 12,
    });
    geo.rotateX(-Math.PI / 2);
    const merlon = new THREE.Mesh(geo, wood);
    merlon.position.y = 1.495;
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
  const baseR = 0.82;
  g.add(makeFeltPad(baseR, felt));

  const body = makeLathe(
    [
      [0.01, FELT_HEIGHT],
      [0.82, FELT_HEIGHT],
      [0.845, 0.115],
      [0.8, 0.195],
      [0.705, 0.255],
      [0.75, 0.315],
      [0.65, 0.385],
      [0.525, 0.47],
      [0.425, 0.71],
      [0.35, 0.975],
      [0.31, 1.11],
      [0.525, 1.155],
      [0.54, 1.205],
      [0.425, 1.24],
      [0.46, 1.29],
      [0.325, 1.33],
      [0.44, 1.44],
      [0.475, 1.545],
      [0.41, 1.66],
      [0.27, 1.755],
      [0.12, 1.8],
      [0.01, 1.805],
    ],
    wood
  );
  g.add(body);

  // Diagonal carved mitre cleft notch (dark recessed wedge across upper right face)
  const slotGeo = new THREE.BoxGeometry(
    0.102 * PIECE_WIDTH_SCALE,
    0.325,
    0.46 * PIECE_WIDTH_SCALE
  );
  const slot = new THREE.Mesh(slotGeo, recess);
  slot.position.set(0.16 * PIECE_WIDTH_SCALE, 1.6, 0.2 * PIECE_WIDTH_SCALE);
  slot.rotation.z = -0.58;
  slot.rotation.y = 0.34;
  g.add(slot);

  // Crisp finial knob at the apex
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.128 * 0.93, 24, 18), wood);
  finial.position.y = 1.85;
  g.add(finial);

  return g;
}

function buildKnight(
  wood: THREE.Material,
  recess: THREE.Material,
  felt: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const baseR = 0.85;
  g.add(makeFeltPad(baseR, felt));

  // Classic Staunton turned pedestal base
  const base = makeLathe(
    [
      [0.01, FELT_HEIGHT],
      [0.85, FELT_HEIGHT],
      [0.875, 0.118],
      [0.825, 0.205],
      [0.73, 0.27],
      [0.77, 0.33],
      [0.675, 0.4],
      [0.575, 0.48],
      [0.545, 0.545],
      [0.01, 0.545],
    ],
    wood
  );
  g.add(base);

  // Sculpted Parthenon horse head & sweeping arched neck (facing slightly left-forward)
  const horse = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-0.455, 0.51);
  shape.bezierCurveTo(-0.48, 0.7, -0.365, 0.855, -0.185, 1.025);
  // Throat / underside of jaw
  shape.bezierCurveTo(-0.075, 1.11, -0.085, 1.155, -0.185, 1.155);
  shape.bezierCurveTo(-0.335, 1.155, -0.48, 1.06, -0.58, 1.08);
  // Chin / Lower lip / Muzzle
  shape.bezierCurveTo(-0.675, 1.09, -0.735, 1.165, -0.715, 1.26);
  shape.bezierCurveTo(-0.695, 1.335, -0.6, 1.4, -0.48, 1.445);
  // Nose bridge up toward forehead
  shape.bezierCurveTo(-0.325, 1.505, -0.205, 1.6, -0.11, 1.685);
  // Pointed ear tip
  shape.lineTo(0.01, 1.84);
  shape.bezierCurveTo(0.085, 1.84, 0.128, 1.76, 0.145, 1.67);
  // Sweeping arched crest / mane
  shape.bezierCurveTo(0.355, 1.625, 0.54, 1.47, 0.58, 1.225);
  shape.bezierCurveTo(0.61, 1.025, 0.54, 0.795, 0.47, 0.51);
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.45,
    bevelEnabled: true,
    bevelThickness: 0.135,
    bevelSize: 0.084,
    bevelSegments: 5,
    curveSegments: 22,
  });
  extrudeGeo.translate(0, 0, -0.225);
  extrudeGeo.computeVertexNormals();
  horse.add(new THREE.Mesh(extrudeGeo, wood));

  // Secondary sculpted cheek/ear ridge for real 3D fullness
  const earShape = new THREE.Shape();
  earShape.moveTo(-0.028, 1.615);
  earShape.lineTo(0.086, 1.815);
  earShape.lineTo(0.178, 1.635);
  earShape.closePath();
  const earGeo = new THREE.ExtrudeGeometry(earShape, {
    depth: 0.135,
    bevelEnabled: true,
    bevelThickness: 0.038,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  const earBack = new THREE.Mesh(earGeo, wood);
  earBack.position.set(0.04, -0.01, -0.29);
  horse.add(earBack);

  // Raised mane comb ridge along the back of the neck
  const maneCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.178, 1.645, 0),
    new THREE.Vector3(0.42, 1.535, 0),
    new THREE.Vector3(0.59, 1.26, 0),
    new THREE.Vector3(0.6, 0.945, 0),
    new THREE.Vector3(0.505, 0.605, 0),
  ]);
  const maneGeo = new THREE.TubeGeometry(maneCurve, 24, 0.08, 10, false);
  horse.add(new THREE.Mesh(maneGeo, wood));

  // Subtle carved eye & nostril beads on both sides
  const eyeGeo = new THREE.SphereGeometry(0.045, 12, 10);
  const eyeFront = new THREE.Mesh(eyeGeo, recess);
  eyeFront.position.set(-0.215, 1.47, 0.355);
  horse.add(eyeFront);

  const eyeBack = new THREE.Mesh(eyeGeo, recess);
  eyeBack.position.set(-0.215, 1.47, -0.355);
  horse.add(eyeBack);

  const nostrilGeo = new THREE.SphereGeometry(0.034, 10, 8);
  const nostrilFront = new THREE.Mesh(nostrilGeo, recess);
  nostrilFront.position.set(-0.59, 1.28, 0.315);
  horse.add(nostrilFront);

  // Subtle jaw crease line
  const jawGeo = new THREE.BoxGeometry(0.255, 0.03, 0.055);
  const jaw = new THREE.Mesh(jawGeo, recess);
  jaw.position.set(-0.55, 1.185, 0.345);
  jaw.rotation.z = 0.19;
  horse.add(jaw);

  // Slight dramatic 3/4 turn facing left-forward, scaled radially to match pedestal
  horse.rotation.y = 0.25;
  horse.scale.set(PIECE_WIDTH_SCALE, 1, PIECE_WIDTH_SCALE);
  g.add(horse);

  return g;
}

function buildQueen(
  wood: THREE.Material,
  recess: THREE.Material,
  felt: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const baseR = 0.91;
  g.add(makeFeltPad(baseR, felt));

  const body = makeLathe(
    [
      [0.01, FELT_HEIGHT],
      [0.91, FELT_HEIGHT],
      [0.94, 0.12],
      [0.885, 0.205],
      [0.785, 0.27],
      [0.835, 0.33],
      [0.72, 0.4],
      [0.575, 0.495],
      [0.475, 0.79],
      [0.4, 1.095],
      [0.365, 1.225],
      [0.585, 1.265],
      [0.605, 1.315],
      [0.47, 1.355],
      [0.52, 1.4],
      [0.39, 1.445],
      [0.525, 1.625],
      [0.62, 1.775],
      [0.565, 1.82],
      [0.435, 1.82],
      [0.35, 1.9],
      [0.19, 1.95],
      [0.01, 1.96],
    ],
    wood
  );
  g.add(body);

  // Subtle recessed ring under coronet rim
  const rimShadow = new THREE.Mesh(
    new THREE.TorusGeometry(0.52 * PIECE_WIDTH_SCALE, 0.024, 12, 36),
    recess
  );
  rimShadow.rotation.x = Math.PI / 2;
  rimShadow.position.y = 1.78;
  g.add(rimShadow);

  // 8 classic scalloped coronet points with pearl tips
  const points = 8;
  const pearlGeo = new THREE.SphereGeometry(0.086 * 0.93, 16, 12);
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2 + 0.18;
    const x = Math.cos(a) * 0.575 * PIECE_WIDTH_SCALE;
    const z = Math.sin(a) * 0.575 * PIECE_WIDTH_SCALE;

    const tip = new THREE.Mesh(pearlGeo, wood);
    tip.position.set(x, 1.88, z);
    g.add(tip);
  }

  // Top regal pearl finial
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.15 * 0.93, 24, 18), wood);
  finial.position.y = 2.025;
  g.add(finial);

  return g;
}

function buildKing(
  wood: THREE.Material,
  recess: THREE.Material,
  felt: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const baseR = 0.98;
  g.add(makeFeltPad(baseR, felt));

  const body = makeLathe(
    [
      [0.01, FELT_HEIGHT],
      [0.98, FELT_HEIGHT],
      [1.01, 0.125],
      [0.95, 0.21],
      [0.84, 0.275],
      [0.895, 0.335],
      [0.77, 0.41],
      [0.615, 0.505],
      [0.515, 0.835],
      [0.43, 1.175],
      [0.4, 1.3],
      [0.635, 1.345],
      [0.66, 1.4],
      [0.52, 1.44],
      [0.57, 1.485],
      [0.44, 1.535],
      [0.565, 1.7],
      [0.635, 1.84],
      [0.57, 1.93],
      [0.415, 1.97],
      [0.215, 1.99],
      [0.01, 1.995],
    ],
    wood
  );
  g.add(body);

  // Subtle decorative collar ring beneath domed crown
  const crownBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.59 * PIECE_WIDTH_SCALE, 0.024, 10, 36),
    recess
  );
  crownBand.rotation.x = Math.PI / 2;
  crownBand.position.y = 1.815;
  g.add(crownBand);

  // Iconic chamfered Staunton Cross Finial
  const crossShape = new THREE.Shape();
  const w = 0.095 * PIECE_WIDTH_SCALE;
  const arm = 0.235 * PIECE_WIDTH_SCALE;
  const y0 = 0;
  const y1 = 0.135;
  const y2 = 0.24;
  const y3 = 0.35;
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
    depth: 0.135 * PIECE_WIDTH_SCALE,
    bevelEnabled: true,
    bevelThickness: 0.025 * PIECE_WIDTH_SCALE,
    bevelSize: 0.02 * PIECE_WIDTH_SCALE,
    bevelSegments: 2,
  });
  crossGeo.translate(0, 0, -0.0675 * PIECE_WIDTH_SCALE);
  const cross = new THREE.Mesh(crossGeo, wood);
  cross.position.y = 1.97;
  g.add(cross);

  // Subtle cross collar plinth
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.16 * PIECE_WIDTH_SCALE,
      0.195 * PIECE_WIDTH_SCALE,
      0.068,
      24
    ),
    wood
  );
  plinth.position.y = 1.98;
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

      // Gentler ~15-deg elevation framed to slimmed tournament scale (King ~63% / Pawn ~45.5% of square)
      const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 40);
      camera.position.set(0.18, 2.02, 7.36);
      camera.lookAt(0, 1.03, 0);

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
