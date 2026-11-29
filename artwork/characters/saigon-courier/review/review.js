import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas = document.querySelector('#viewport');
const status = document.querySelector('#status');
const clipPicker = document.querySelector('#clip');
const playButton = document.querySelector('#play');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a9b8ae');
scene.fog = new THREE.Fog('#a9b8ae', 6, 14);

const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
camera.position.set(2.1, 1.85, 4.25);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

scene.add(new THREE.HemisphereLight('#e5f2ec', '#4b554d', 2.1));
const key = new THREE.DirectionalLight('#fff1d1', 3.2);
key.position.set(-3, 5, 4);
key.castShadow = true;
scene.add(key);

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(4, 64),
  new THREE.MeshStandardMaterial({ color: '#485750', roughness: 0.95 }),
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.025;
floor.receiveShadow = true;
scene.add(floor);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.92, 0);
controls.enableDamping = true;
controls.minDistance = 2;
controls.maxDistance = 7;
controls.maxPolarAngle = Math.PI * 0.48;

const loader = new GLTFLoader();
const clock = new THREE.Clock();
let character = null;
let mixer = null;
let currentAction = null;
let isPlaying = true;

function loadClip(filename) {
  status.textContent = `Loading ${filename.replace('.glb', '')}…`;
  if (character) scene.remove(character);
  if (mixer) mixer.stopAllAction();
  currentAction = null;
  loader.load(`./${filename}`, (gltf) => {
    character = gltf.scene;
    character.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    const bounds = new THREE.Box3().setFromObject(character);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    character.position.set(-center.x, -bounds.min.y, -center.z);
    scene.add(character);
    mixer = new THREE.AnimationMixer(character);
    if (gltf.animations[0]) {
      gltf.animations[0].name = filename.replace('.glb', '');
      currentAction = mixer.clipAction(gltf.animations[0]);
      currentAction.setLoop(THREE.LoopRepeat, Infinity);
      currentAction.clampWhenFinished = true;
      currentAction.play();
      status.textContent = `${gltf.animations[0].name} · ${gltf.animations[0].duration.toFixed(2)} seconds · ${size.y.toFixed(2)} m tall · drag to orbit, scroll to zoom`;
      const focusHeight = size.y * 0.48;
      controls.target.set(0, focusHeight, 0);
      const distance = Math.max(size.x, size.y, size.z) * 2.65;
      camera.position.set(distance * 0.38, focusHeight + size.y * 0.28, distance);
      camera.near = Math.max(0.01, size.y * 0.005);
      camera.far = Math.max(50, size.y * 20);
      camera.updateProjectionMatrix();
      controls.minDistance = size.y * 1.1;
      controls.maxDistance = size.y * 6;
      controls.update();
    } else {
      status.textContent = 'This file has no animation clip.';
    }
  }, undefined, (error) => {
    console.error(error);
    status.textContent = `Could not load ${filename}. Open this review page through the project dev server.`;
  });
}

clipPicker.addEventListener('change', () => loadClip(clipPicker.value));
playButton.addEventListener('click', () => {
  isPlaying = !isPlaying;
  playButton.textContent = isPlaying ? 'Pause' : 'Play';
});
document.querySelector('#restart').addEventListener('click', () => {
  if (!currentAction) return;
  currentAction.reset().play();
  isPlaying = true;
  playButton.textContent = 'Pause';
});

function resize() {
  const rect = canvas.getBoundingClientRect();
  renderer.setSize(rect.width, rect.height, false);
  camera.aspect = rect.width / Math.max(1, rect.height);
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(canvas);
resize();

function frame() {
  requestAnimationFrame(frame);
  const delta = Math.min(clock.getDelta(), 0.05);
  if (isPlaying && mixer) mixer.update(delta);
  controls.update();
  renderer.render(scene, camera);
}
loadClip(clipPicker.value);
frame();
