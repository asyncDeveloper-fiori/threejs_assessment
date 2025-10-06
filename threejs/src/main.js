import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(8, 8, 8);
camera.lookAt(0, 0, 0);

const canvas = document.querySelector('#draw');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;

const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(1, 1, 1);
scene.add(directionalLight);

const baseGeometry = new THREE.BoxGeometry(5, 0.1, 5);
const baseMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
const baseMesh = new THREE.Mesh(baseGeometry, baseMaterial);
baseMesh.position.y = 0;
scene.add(baseMesh);


const cylinderGeometry = new THREE.CylinderGeometry(0.5, 0.5, 2, 64, 1, true);
const redMaterial = new THREE.MeshStandardMaterial({ color: 0xff0000 , side: THREE.DoubleSide });
const blueMaterial = new THREE.MeshStandardMaterial({ color: 0x0000ff , side: THREE.DoubleSide });

const cylinder1 = new THREE.Mesh(cylinderGeometry, redMaterial);
cylinder1.position.set(-1, 1, 0);
cylinder1.castShadow = true;
cylinder1.receiveShadow = true;
scene.add(cylinder1);

const cylinder2 = new THREE.Mesh(cylinderGeometry, blueMaterial);
cylinder2.position.set(1, 1, 0);
cylinder2.castShadow = true;
cylinder2.receiveShadow = true;
scene.add(cylinder2);

function createBlanket() {

  const geometry = new THREE.PlaneGeometry(4, 4, 64, 64);
  const pos = geometry.attributes.position;

  const cylRadius = 0.5;
  const cylHeight = 2;
  const cyl1Pos = new THREE.Vector2(-1, 0);
  const cyl2Pos = new THREE.Vector2(1, 0);

  const baseHeight = 0.1;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);

    const dist1 = Math.hypot(x - cyl1Pos.x, y - cyl1Pos.y);
    const dist2 = Math.hypot(x - cyl2Pos.x, y - cyl2Pos.y);

    let heightAtVertex = 0;

    if (dist1 < cylRadius * 0.9 || dist2 < cylRadius * 0.9) {
      heightAtVertex = -0.1; 
    } else {
      if (dist1 < cylRadius * 1.8) {
        const normDist = dist1 / (cylRadius * 1.8);
        heightAtVertex = Math.max(heightAtVertex, cylHeight * Math.cos(normDist * Math.PI / 2));
      }

      if (dist2 < cylRadius * 1.8) {
        const normDist = dist2 / (cylRadius * 1.8);
        heightAtVertex = Math.max(heightAtVertex, cylHeight * Math.cos(normDist * Math.PI / 2));
      }
      const centerX = (cyl1Pos.x + cyl2Pos.x) / 2;
      const centerY = (cyl1Pos.y + cyl2Pos.y) / 2;
      const distCenter = Math.hypot(x - centerX, y - centerY);
      const sagAmount = 0.5;
      heightAtVertex -= sagAmount * Math.exp(-distCenter * distCenter * 1.5);

      if (heightAtVertex < 0) heightAtVertex = 0;

      const edgeDist = Math.hypot(x, y);
      if (edgeDist > 1.8) {
        heightAtVertex += 0.15 * Math.sin((edgeDist - 1.8) * 3);
      }
    }

    pos.setZ(i, heightAtVertex);
  }

  geometry.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({
    color: 0x339966,
    side: THREE.DoubleSide,
    roughness: 0.7,
    metalness: 0.0,
  });

  const blanket = new THREE.Mesh(geometry, material);
  blanket.rotation.x = -Math.PI / 2;
  blanket.position.y = baseHeight-0.01; 
  blanket.castShadow = true;
  blanket.receiveShadow = true;

  return blanket;
}



const blanket = createBlanket();
scene.add(blanket);


const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;


function animate() {
  window.requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
