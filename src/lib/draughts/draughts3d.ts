"use client";

import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Player } from "@/lib/draughts/engine";
import {
  createStauntonMaterialSet,
  detectSoftwareGl,
} from "@/lib/chess/staunton3d";

export type DraughtsSpriteKey = `${Player}-${"man" | "king"}`;
export type DraughtsSpriteMap = Record<DraughtsSpriteKey, string>;

const SPRITE_SIZE = 320;
const FELT_HEIGHT = 0.04;

function buildSingleDiscProfile(baseY: number): THREE.LatheGeometry {
  const r = 0.68;
  const h = 0.255;
  const pts: Array<[number, number]> = [
    [0.01, baseY],
    [r * 0.985, baseY],
    [r, baseY + 0.032],
    [r * 1.015, baseY + 0.075],
    [r * 1.015, baseY + h - 0.06],
    [r * 0.99, baseY + h - 0.022],
    // Rounded outer rim lip
    [r * 0.94, baseY + h],
    [r * 0.85, baseY + h],
    // First carved concentric groove
    [r * 0.81, baseY + h - 0.024],
    [r * 0.77, baseY + h - 0.024],
    [r * 0.73, baseY + h - 0.004],
    [r * 0.62, baseY + h - 0.004],
    // Second carved concentric ridge
    [r * 0.58, baseY + h - 0.026],
    [r * 0.54, baseY + h - 0.026],
    [r * 0.5, baseY + h - 0.012],
    // Gentle concave centre well (finger grip dish)
    [r * 0.25, baseY + h - 0.016],
    [0.01, baseY + h - 0.018],
  ];
  const vecs = pts.map(([x, y]) => new THREE.Vector2(Math.max(0.002, x), y));
  const geo = new THREE.LatheGeometry(vecs, 56);
  geo.computeVertexNormals();
  return geo;
}

function buildCrownEmblem(mat: THREE.Material): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(-0.22, -0.14);
  shape.lineTo(-0.25, 0.08);
  shape.lineTo(-0.11, -0.02);
  shape.lineTo(0, 0.16);
  shape.lineTo(0.11, -0.02);
  shape.lineTo(0.25, 0.08);
  shape.lineTo(0.22, -0.14);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.center();
  // Lay crown flat across the top recessed dish facing slightly toward viewer
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  return mesh;
}

function buildDraughtsMesh(
  king: boolean,
  wood: THREE.Material,
  recess: THREE.Material,
  felt: THREE.Material,
  crownMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  // Green baize felt base pad (matching the Classic Staunton Wood chess set)
  const feltGeo = new THREE.CylinderGeometry(0.665, 0.675, FELT_HEIGHT, 48);
  const feltPad = new THREE.Mesh(feltGeo, felt);
  feltPad.position.y = FELT_HEIGHT * 0.5;
  g.add(feltPad);

  // Primary bottom turned wooden disc
  const bottomDisc = new THREE.Mesh(buildSingleDiscProfile(FELT_HEIGHT), wood);
  g.add(bottomDisc);

  // Subtle recessed groove ring accent on bottom disc face
  const ringGeo = new THREE.TorusGeometry(0.535, 0.011, 10, 48);
  ringGeo.rotateX(Math.PI / 2);
  const bottomRing = new THREE.Mesh(ringGeo, recess);
  bottomRing.position.y = FELT_HEIGHT + 0.233;
  g.add(bottomRing);

  if (king) {
    const stackY = FELT_HEIGHT + 0.252;

    // Thin green felt cushion peeking cleanly between the stacked king discs
    const midFeltGeo = new THREE.CylinderGeometry(0.652, 0.66, 0.026, 48);
    const midFelt = new THREE.Mesh(midFeltGeo, felt);
    midFelt.position.y = stackY + 0.013;
    g.add(midFelt);

    // Stacked upper turned wooden disc (unmistakable 3D double-height king)
    const topDisc = new THREE.Mesh(buildSingleDiscProfile(stackY + 0.022), wood);
    g.add(topDisc);

    // Subtle groove accent ring around crown medallion well
    const topRing = new THREE.Mesh(ringGeo.clone(), recess);
    topRing.position.y = stackY + 0.022 + 0.233;
    g.add(topRing);

    // Raised inlaid crown emblem seated flush inside top dish
    const crown = buildCrownEmblem(crownMat);
    crown.position.y = stackY + 0.022 + 0.252;
    g.add(crown);
  }

  return g;
}

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((node) => {
    if (node instanceof THREE.Mesh) {
      node.geometry.dispose();
    }
  });
}

let cachedSprites: DraughtsSpriteMap | null = null;
let pendingBake: Promise<DraughtsSpriteMap | null> | null = null;

/**
 * Bakes all 4 Classic Turned Wood 3D draughts discs (white ivory boxwood & black espresso-ebony,
 * single man & stacked crowned king, each on a green baize felt pad) once per browser session.
 */
export function getDraughtsSprites(): Promise<DraughtsSpriteMap | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (cachedSprites) return Promise.resolve(cachedSprites);
  if (pendingBake) return pendingBake;

  pendingBake = new Promise<DraughtsSpriteMap | null>((resolve) => {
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

      const hemiLight = new THREE.HemisphereLight(0xf3f6ff, 0x4b3824, 1.0);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.5);
      keyLight.position.set(-2.6, 4.6, 3.8);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xdce8ff, 0.9);
      fillLight.position.set(3.2, 2.4, 2.4);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xfff6e8, 2.2);
      rimLight.position.set(1.8, 3.0, -3.8);
      scene.add(rimLight);

      const backRim = new THREE.DirectionalLight(0xfff2dc, 1.4);
      backRim.position.set(-2.2, 2.8, -3.4);
      scene.add(backRim);

      // 42-degree elevated studio angle reveals concentric wood lathe grooves, side height, green felt & crown
      const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 40);
      camera.position.set(0.24, 3.35, 3.65);
      camera.lookAt(0, 0.24, 0);

      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const lightMats = createStauntonMaterialSet("light", maxAniso);
      const darkMats = createStauntonMaterialSet("dark", maxAniso);

      // Inlaid crown accent materials (dark burnished bronze on boxwood; warm brushed brass on ebony)
      const darkCrownMat = new THREE.MeshStandardMaterial({
        color: 0x3b2a14,
        roughness: 0.36,
        metalness: 0.35,
      });
      const goldCrownMat = new THREE.MeshStandardMaterial({
        color: 0xe2c37c,
        roughness: 0.32,
        metalness: 0.45,
      });

      const result = {} as DraughtsSpriteMap;

      for (const player of [1, 2] as const) {
        const isLight = player === 1;
        const mats = isLight ? lightMats : darkMats;
        const crownMat = isLight ? darkCrownMat : goldCrownMat;

        // Calibrated studio lighting matching Staunton chess set: rich ivory grain & crisp satin ebony
        rimLight.intensity = isLight ? 1.15 : 2.35;
        backRim.intensity = isLight ? 0.8 : 1.55;
        keyLight.intensity = isLight ? 1.85 : 2.35;
        fillLight.intensity = isLight ? 0.55 : 0.92;

        for (const isKing of [false, true]) {
          const piece = buildDraughtsMesh(
            isKing,
            mats.wood,
            mats.recess,
            mats.felt,
            crownMat
          );
          scene.add(piece);

          renderer.render(scene, camera);
          result[`${player}-${isKing ? "king" : "man"}`] =
            canvas.toDataURL("image/png");

          scene.remove(piece);
          disposeObject3D(piece);
        }
      }

      darkCrownMat.dispose();
      goldCrownMat.dispose();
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
