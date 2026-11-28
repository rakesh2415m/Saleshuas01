"use client";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

let modelPromise: Promise<THREE.Object3D> | null = null;

export function loadHausi(): Promise<THREE.Object3D> {
  if (!modelPromise) {
    modelPromise = new Promise((res, rej) => new GLTFLoader().load("/hausi.glb", (g) => res(g.scene), undefined, rej));
  }
  return modelPromise;
}

export function makeRenderer(el: HTMLElement) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 0.85;
  el.appendChild(r.domElement);
  return r;
}

export function makeScene(r: THREE.WebGLRenderer) {
  const sc = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r);
  sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const d = new THREE.DirectionalLight("#ffffff", 1.4);
  d.position.set(2, 4, 3);
  sc.add(d);
  sc.add(new THREE.HemisphereLight("#ffffff", "#7a70f0", 0.5));
  return sc;
}

export { THREE };
