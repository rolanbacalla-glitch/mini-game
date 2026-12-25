"use client";

import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { EmblemSpec, Player } from "@/lib/connect-4/engine";
import {
  createStauntonMaterialSet,
  detectSoftwareGl,
} from "@/lib/chess/staunton3d";

export type Connect4IconKey = EmblemSpec["iconKey"];
export type Connect4SpriteKey = `${Player}-${Connect4IconKey}`;
export type Connect4SpriteMap = Partial<Record<Connect4SpriteKey, string>>;

const SPRITE_SIZE = 320;
const DISC_RADIUS = 0.72;
const DISC_DEPTH = 0.28;

/**
 * Turns a thick upright wooden Connect 4 token disc centered on Z=0
 * (facing +Z toward the viewer). Player 1 gets a smooth rounded outer rim;
 * Player 2 gets a slightly stepped tactile shoulder to complement its dashed collar.
 */
function buildTokenBodyGeometry(isGroovedVariant: boolean): THREE.LatheGeometry {
  const r = DISC_RADIUS;
  const halfD = DISC_DEPTH * 0.5;
  const faceZ = halfD;

  // Profile in (radius, localY), later rotated +90deg around X so localY -> +Z
  const pts: Array<[number, number]> = [
    // Flat back & bevel
    [0.01, -halfD],
    [r * 0.88, -halfD],
    [r * 0.96, -halfD + 0.032],
    [r, -halfD + 0.075],
    // Thick turned outer edge barrel
    [r * 1.01, 0],
    [r, halfD - 0.075],
    [r * 0.96, halfD - 0.025],
    // Rounded outer front rim lip
    [r * 0.90, faceZ],
    [r * 0.84, faceZ],
    // First carved concentric collar groove
    [r * 0.805, faceZ - (isGroovedVariant ? 0.032 : 0.022)],
    [r * 0.765, faceZ - (isGroovedVariant ? 0.032 : 0.022)],
    [r * 0.73, faceZ - 0.008],
    // Subtle raised inner ridge ring framing the emblem well
    [r * 0.675, faceZ - 0.008],
    [r * 0.645, faceZ - 0.03],
    // Gentle concave centre medallion dish where the inlaid emblem sits
    [r * 0.56, faceZ - 0.038],
    [r * 0.28, faceZ - 0.042],
    [0.01, faceZ - 0.044],
  ];

  const vecs = pts.map(([x, y]) => new THREE.Vector2(Math.max(0.002, x), y));
  const geo = new THREE.LatheGeometry(vecs, 64);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function extrudeCentered(
  shapes: THREE.Shape | THREE.Shape[],
  targetMaxDim = 0.58
): THREE.ExtrudeGeometry {
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth: 0.046,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.011,
    bevelSegments: 2,
    curveSegments: 20,
  });

  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const size = new THREE.Vector3();
  bb.getSize(size);
  const maxSpan = Math.max(size.x, size.y, 0.001);
  const scale = targetMaxDim / maxSpan;
  geo.scale(scale, scale, 1);

  geo.computeBoundingBox();
  const center = new THREE.Vector3();
  geo.boundingBox!.getCenter(center);
  geo.translate(-center.x, -center.y, -center.z);
  geo.computeVertexNormals();
  return geo;
}

function buildCoffeeShapes(): THREE.Shape[] {
  const shapes: THREE.Shape[] = [];

  // Mug body
  const cup = new THREE.Shape();
  cup.moveTo(-0.34, 0.16);
  cup.lineTo(0.24, 0.16);
  cup.lineTo(0.21, -0.18);
  cup.quadraticCurveTo(0.18, -0.34, -0.05, -0.34);
  cup.quadraticCurveTo(-0.28, -0.34, -0.31, -0.18);
  cup.closePath();
  shapes.push(cup);

  // Curved right handle loop
  const handle = new THREE.Shape();
  handle.moveTo(0.21, 0.11);
  handle.lineTo(0.32, 0.11);
  handle.quadraticCurveTo(0.46, 0.11, 0.46, -0.04);
  handle.quadraticCurveTo(0.46, -0.19, 0.31, -0.19);
  handle.lineTo(0.19, -0.19);
  handle.lineTo(0.19, -0.11);
  handle.lineTo(0.29, -0.11);
  handle.quadraticCurveTo(0.38, -0.11, 0.38, -0.04);
  handle.quadraticCurveTo(0.38, 0.03, 0.29, 0.03);
  handle.lineTo(0.21, 0.03);
  handle.closePath();
  shapes.push(handle);

  // Saucer bar underneath
  const saucer = new THREE.Shape();
  saucer.moveTo(-0.42, -0.39);
  saucer.quadraticCurveTo(-0.44, -0.45, -0.36, -0.46);
  saucer.lineTo(0.28, -0.46);
  saucer.quadraticCurveTo(0.36, -0.45, 0.34, -0.39);
  saucer.closePath();
  shapes.push(saucer);

  // Two crisp rising steam wisps
  for (const sx of [-0.17, 0.02]) {
    const s = new THREE.Shape();
    s.moveTo(sx - 0.035, 0.24);
    s.quadraticCurveTo(sx + 0.04, 0.33, sx - 0.02, 0.43);
    s.quadraticCurveTo(sx - 0.05, 0.49, sx + 0.01, 0.52);
    s.quadraticCurveTo(sx + 0.05, 0.49, sx + 0.035, 0.43);
    s.quadraticCurveTo(sx + 0.095, 0.33, sx + 0.025, 0.24);
    s.closePath();
    shapes.push(s);
  }

  return shapes;
}

function buildCroissantShapes(): THREE.Shape[] {
  const shapes: THREE.Shape[] = [];

  // Central plump arch segment
  const mid = new THREE.Shape();
  mid.moveTo(-0.19, 0.22);
  mid.quadraticCurveTo(0, 0.36, 0.19, 0.22);
  mid.lineTo(0.14, -0.05);
  mid.quadraticCurveTo(0, 0.04, -0.14, -0.05);
  mid.closePath();
  shapes.push(mid);

  // Left mid flank
  const l1 = new THREE.Shape();
  l1.moveTo(-0.24, 0.19);
  l1.quadraticCurveTo(-0.37, 0.1, -0.42, -0.07);
  l1.lineTo(-0.2, -0.16);
  l1.quadraticCurveTo(-0.18, -0.01, -0.19, 0.12);
  l1.closePath();
  shapes.push(l1);

  // Left curled tip
  const l2 = new THREE.Shape();
  l2.moveTo(-0.44, -0.11);
  l2.quadraticCurveTo(-0.47, -0.27, -0.34, -0.33);
  l2.quadraticCurveTo(-0.22, -0.36, -0.18, -0.25);
  l2.lineTo(-0.22, -0.2);
  l2.closePath();
  shapes.push(l2);

  // Right mid flank
  const r1 = new THREE.Shape();
  r1.moveTo(0.24, 0.19);
  r1.quadraticCurveTo(0.37, 0.1, 0.42, -0.07);
  r1.lineTo(0.2, -0.16);
  r1.quadraticCurveTo(0.18, -0.01, 0.19, 0.12);
  r1.closePath();
  shapes.push(r1);

  // Right curled tip
  const r2 = new THREE.Shape();
  r2.moveTo(0.44, -0.11);
  r2.quadraticCurveTo(0.47, -0.27, 0.34, -0.33);
  r2.quadraticCurveTo(0.22, -0.36, 0.18, -0.25);
  r2.lineTo(0.22, -0.2);
  r2.closePath();
  shapes.push(r2);

  return shapes;
}

function buildCatShapes(): THREE.Shape {
  const s = new THREE.Shape();
  // Cat head silhouette with pointed ears
  s.moveTo(0, -0.36);
  s.quadraticCurveTo(0.39, -0.36, 0.42, -0.02);
  s.quadraticCurveTo(0.44, 0.15, 0.38, 0.43);
  s.lineTo(0.16, 0.25);
  s.quadraticCurveTo(0, 0.31, -0.16, 0.25);
  s.lineTo(-0.38, 0.43);
  s.quadraticCurveTo(-0.44, 0.15, -0.42, -0.02);
  s.quadraticCurveTo(-0.39, -0.36, 0, -0.36);
  s.closePath();

  // Cutout eyes for unmistakable instant readability
  const eyeL = new THREE.Path();
  eyeL.absellipse(-0.15, 0.01, 0.055, 0.068, 0, Math.PI * 2, true, 0);
  s.holes.push(eyeL);

  const eyeR = new THREE.Path();
  eyeR.absellipse(0.15, 0.01, 0.055, 0.068, 0, Math.PI * 2, true, 0);
  s.holes.push(eyeR);

  // Subtle nose triangle cutout
  const nose = new THREE.Path();
  nose.moveTo(0, -0.17);
  nose.lineTo(-0.055, -0.095);
  nose.lineTo(0.055, -0.095);
  nose.closePath();
  s.holes.push(nose);

  return s;
}

function buildFishShape(): THREE.Shape {
  const s = new THREE.Shape();
  // Streamlined fish facing left with forked tail fin
  s.moveTo(-0.46, 0);
  s.quadraticCurveTo(-0.26, 0.29, 0.1, 0.22);
  s.lineTo(0.24, 0.06);
  s.lineTo(0.46, 0.26);
  s.lineTo(0.36, 0);
  s.lineTo(0.46, -0.26);
  s.lineTo(0.24, -0.06);
  s.lineTo(0.1, -0.22);
  s.quadraticCurveTo(-0.26, -0.29, -0.46, 0);
  s.closePath();

  const eye = new THREE.Path();
  eye.absarc(-0.22, 0.04, 0.055, 0, Math.PI * 2, true);
  s.holes.push(eye);

  return s;
}

function buildSunShapes(): THREE.Shape[] {
  const shapes: THREE.Shape[] = [];

  // Central solar disc
  const core = new THREE.Shape();
  core.absarc(0, 0, 0.22, 0, Math.PI * 2, false);
  shapes.push(core);

  // 8 crisp tapered sun rays
  const rayCount = 8;
  for (let i = 0; i < rayCount; i++) {
    const a = (i / rayCount) * Math.PI * 2;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const px = -sin;
    const py = cos;
    const r0 = 0.29;
    const r1 = 0.45;
    const w0 = 0.048;
    const w1 = 0.028;

    const ray = new THREE.Shape();
    ray.moveTo(cos * r0 - px * w0, sin * r0 - py * w0);
    ray.lineTo(cos * r1 - px * w1, sin * r1 - py * w1);
    ray.lineTo(cos * r1 + px * w1, sin * r1 + py * w1);
    ray.lineTo(cos * r0 + px * w0, sin * r0 + py * w0);
    ray.closePath();
    shapes.push(ray);
  }

  return shapes;
}

function buildMoonShape(): THREE.Shape {
  const s = new THREE.Shape();
  // Classic balanced crescent moon
  s.absarc(0, 0, 0.41, Math.PI * 0.22, Math.PI * 1.78, false);
  s.quadraticCurveTo(-0.08, -0.02, 0.315, 0.26);
  s.closePath();
  return s;
}

function buildStarShape(): THREE.Shape {
  const s = new THREE.Shape();
  const points = 5;
  const outer = 0.44;
  const inner = 0.19;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

function buildAnchorShapes(): THREE.Shape[] {
  const shapes: THREE.Shape[] = [];

  // Top shackle ring
  const ring = new THREE.Shape();
  ring.absarc(0, 0.31, 0.115, 0, Math.PI * 2, false);
  const ringHole = new THREE.Path();
  ringHole.absarc(0, 0.31, 0.056, 0, Math.PI * 2, true);
  ring.holes.push(ringHole);
  shapes.push(ring);

  // Main anchor shank
  const shank = new THREE.Shape();
  shank.moveTo(-0.045, 0.21);
  shank.lineTo(0.045, 0.21);
  shank.lineTo(0.045, -0.34);
  shank.lineTo(-0.045, -0.34);
  shank.closePath();
  shapes.push(shank);

  // Crossbar stock
  const stock = new THREE.Shape();
  stock.moveTo(-0.24, 0.12);
  stock.lineTo(0.24, 0.12);
  stock.lineTo(0.24, 0.04);
  stock.lineTo(-0.24, 0.04);
  stock.closePath();
  shapes.push(stock);

  // Curved lower fluke arms
  const flukes = new THREE.Shape();
  flukes.moveTo(-0.34, -0.09);
  flukes.quadraticCurveTo(-0.32, -0.35, 0, -0.4);
  flukes.quadraticCurveTo(0.32, -0.35, 0.34, -0.09);
  flukes.lineTo(0.39, -0.04);
  flukes.lineTo(0.22, -0.01);
  flukes.lineTo(0.24, -0.14);
  flukes.quadraticCurveTo(0.18, -0.29, 0, -0.315);
  flukes.quadraticCurveTo(-0.18, -0.29, -0.24, -0.14);
  flukes.lineTo(-0.22, -0.01);
  flukes.lineTo(-0.39, -0.04);
  flukes.closePath();
  shapes.push(flukes);

  return shapes;
}

function buildEmblemGeometry(iconKey: Connect4IconKey): THREE.ExtrudeGeometry {
  switch (iconKey) {
    case "coffee":
      return extrudeCentered(buildCoffeeShapes(), 0.56);
    case "croissant":
      return extrudeCentered(buildCroissantShapes(), 0.58);
    case "cat":
      return extrudeCentered(buildCatShapes(), 0.55);
    case "fish":
      return extrudeCentered(buildFishShape(), 0.58);
    case "sun":
      return extrudeCentered(buildSunShapes(), 0.58);
    case "moon":
      return extrudeCentered(buildMoonShape(), 0.55);
    case "star":
      return extrudeCentered(buildStarShape(), 0.58);
    case "anchor":
      return extrudeCentered(buildAnchorShapes(), 0.56);
  }
}

function buildConnect4TokenMesh(
  player: Player,
  iconKey: Connect4IconKey,
  wood: THREE.Material,
  recess: THREE.Material,
  felt: THREE.Material,
  emblemMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const isGrooved = player === 2;

  // 1. Primary turned wooden disc body
  const body = new THREE.Mesh(buildTokenBodyGeometry(isGrooved), wood);
  g.add(body);

  // 2. Signature Classic Turned Wood green baize trim ring inlaid in outer bevel groove
  const feltRingGeo = new THREE.TorusGeometry(DISC_RADIUS * 0.992, 0.018, 10, 56);
  const feltRing = new THREE.Mesh(feltRingGeo, felt);
  feltRing.position.z = 0;
  g.add(feltRing);

  // 3. Recessed concentric groove ring accent
  const grooveRingGeo = new THREE.TorusGeometry(DISC_RADIUS * 0.785, 0.014, 10, 56);
  const grooveRing = new THREE.Mesh(grooveRingGeo, recess);
  grooveRing.position.z = DISC_DEPTH * 0.5 - (isGrooved ? 0.025 : 0.019);
  g.add(grooveRing);

  // 4. Secondary zero-colour rim distinction:
  //    - Player 1 (ivory boxwood): smooth continuous inlaid bronze inner bezel ring
  //    - Player 2 (espresso-ebony): 16 tactile carved dashed brass notch ticks
  if (player === 1) {
    const bezelGeo = new THREE.TorusGeometry(DISC_RADIUS * 0.685, 0.011, 10, 56);
    const bezel = new THREE.Mesh(bezelGeo, emblemMat);
    bezel.position.z = DISC_DEPTH * 0.5 - 0.012;
    g.add(bezel);
  } else {
    const tickCount = 16;
    const tickRadius = DISC_RADIUS * 0.715;
    const tickGeo = new THREE.BoxGeometry(0.068, 0.018, 0.02);
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      const tick = new THREE.Mesh(tickGeo, emblemMat);
      tick.position.set(
        Math.cos(a) * tickRadius,
        Math.sin(a) * tickRadius,
        DISC_DEPTH * 0.5 - 0.014
      );
      tick.rotation.z = a + Math.PI / 2;
      g.add(tick);
    }
  }

  // 5. Raised beveled metallic emblem inlaid flush inside the concave centre well
  const emblem = new THREE.Mesh(buildEmblemGeometry(iconKey), emblemMat);
  emblem.position.z = DISC_DEPTH * 0.5 - 0.026;
  g.add(emblem);

  return g;
}

function disposeObject3D(obj: THREE.Object3D) {
  const disposedGeos = new Set<THREE.BufferGeometry>();
  obj.traverse((node) => {
    if (node instanceof THREE.Mesh && !disposedGeos.has(node.geometry)) {
      disposedGeos.add(node.geometry);
      node.geometry.dispose();
    }
  });
}

let cachedSprites: Connect4SpriteMap | null = null;
let pendingBake: Promise<Connect4SpriteMap | null> | null = null;

const BAKE_LIST: Array<{ player: Player; iconKey: Connect4IconKey }> = [
  { player: 1, iconKey: "coffee" },
  { player: 2, iconKey: "croissant" },
  { player: 1, iconKey: "cat" },
  { player: 2, iconKey: "fish" },
  { player: 1, iconKey: "sun" },
  { player: 2, iconKey: "moon" },
  { player: 1, iconKey: "star" },
  { player: 2, iconKey: "anchor" },
];

/**
 * Bakes all 8 Classic Turned Wood 3D Connect 4 tokens (ivory boxwood vs. espresso-ebony,
 * with inlaid bronze/brass beveled emblems and green baize perimeter trim) once per session.
 */
export function getConnect4Sprites(): Promise<Connect4SpriteMap | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (cachedSprites) return Promise.resolve(cachedSprites);
  if (pendingBake) return pendingBake;

  pendingBake = new Promise<Connect4SpriteMap | null>((resolve) => {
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

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmrem.dispose();

      const hemiLight = new THREE.HemisphereLight(0xf4f7ff, 0x4b3824, 1.0);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.35);
      keyLight.position.set(-2.5, 3.4, 4.2);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xdce8ff, 0.95);
      fillLight.position.set(2.9, 1.4, 3.0);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xfff6e8, 2.1);
      rimLight.position.set(1.6, 2.8, -3.4);
      scene.add(rimLight);

      const backRim = new THREE.DirectionalLight(0xfff2dc, 1.35);
      backRim.position.set(-2.2, 2.2, -3.2);
      scene.add(backRim);

      // Gentle upright studio tilt shows beveled thickness, green rim trim, wood grain & sharp emblems
      const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 40);
      camera.position.set(0.18, 0.34, 4.05);
      camera.lookAt(0, 0, 0);

      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const lightMats = createStauntonMaterialSet("light", maxAniso);
      const darkMats = createStauntonMaterialSet("dark", maxAniso);

      // Inlaid emblem accent metals matching Draughts crowned kings
      const darkBronzeMat = new THREE.MeshStandardMaterial({
        color: 0x3a2812,
        roughness: 0.34,
        metalness: 0.42,
      });
      const brushedBrassMat = new THREE.MeshStandardMaterial({
        color: 0xe6c87f,
        roughness: 0.3,
        metalness: 0.48,
      });

      const result: Connect4SpriteMap = {};

      for (const { player, iconKey } of BAKE_LIST) {
        const isLight = player === 1;
        const mats = isLight ? lightMats : darkMats;
        const emblemMat = isLight ? darkBronzeMat : brushedBrassMat;

        rimLight.intensity = isLight ? 1.15 : 2.35;
        backRim.intensity = isLight ? 0.8 : 1.55;
        keyLight.intensity = isLight ? 1.82 : 2.35;
        fillLight.intensity = isLight ? 0.58 : 0.94;

        const token = buildConnect4TokenMesh(
          player,
          iconKey,
          mats.wood,
          mats.recess,
          mats.felt,
          emblemMat
        );
        scene.add(token);

        renderer.render(scene, camera);
        result[`${player}-${iconKey}`] = canvas.toDataURL("image/png");

        scene.remove(token);
        disposeObject3D(token);
      }

      darkBronzeMat.dispose();
      brushedBrassMat.dispose();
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
