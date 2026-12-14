// Gerbang torii 3D di hero. Model CC0 dari 3D Assets, tekstur kayu dari Poly Haven
// (lihat public/assets/credits.txt). Bisa diputar dengan digeser atau tombol panah.
import {
  Box3,
  BoxGeometry,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  Mesh,
  PerspectiveCamera,
  RepeatWrapping,
  Scene,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const COLORS = { vermilion: 0xc4452e, timber: 0x221c2c, stone: 0x40394e };

// Model aslinya warna polos tanpa UV, jadi UV diproyeksikan mengikuti arah serat.
function addGrainUVs(geometry) {
  const positions = geometry.getAttribute('position');
  const normals = geometry.getAttribute('normal');
  const uv = new Float32Array(positions.count * 2);
  for (let i = 0; i < positions.count; i += 1) {
    const side = Math.abs(normals.getX(i)) > Math.abs(normals.getZ(i));
    uv[i * 2] = (side ? positions.getZ(i) : positions.getX(i)) * 2;
    uv[i * 2 + 1] = positions.getY(i) * 1.6;
  }
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
}

export async function mountTorii(stage, { base, reducedMotion }) {
  const canvas = stage.querySelector('canvas');
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return;
  }

  const { scene: model } = await new GLTFLoader().loadAsync(`${base}assets/torii-gate.glb`);
  const wood = [];
  model.traverse((node) => {
    if (!node.isMesh) return;
    const { name } = node.material;
    if (name in COLORS) node.material.color.set(COLORS[name]);
    if (name === 'vermilion') {
      node.material.roughness = 0.82;
      addGrainUVs(node.geometry);
      wood.push(node.material);
    }
  });

  // Model aslinya tanpa palang tengah. Tambahkan nuki dan gakuzuka supaya terbaca sebagai torii.
  // Posisi mengikuti koordinat model: tiang di x ±1.6, balok atas mulai y 2.7.
  if (wood.length) {
    for (const [width, height, depth, y] of [[4.1, 0.2, 0.22, 2.2], [0.24, 0.4, 0.18, 2.5]]) {
      const geometry = new BoxGeometry(width, height, depth);
      addGrainUVs(geometry);
      const beam = new Mesh(geometry, wood[0]);
      beam.position.y = y;
      model.add(beam);
    }
  }

  const box = new Box3().setFromObject(model, true);
  const size = box.getSize(new Vector3());
  model.position.sub(box.getCenter(new Vector3()));
  const gate = new Group();
  gate.add(model);

  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 100);
  const moonLight = new DirectionalLight(0x9db4ff, 1.5);
  moonLight.position.set(5, 3, -4);
  const keyLight = new DirectionalLight(0xffd2a8, 2.3);
  keyLight.position.set(-4, 4, 6);
  scene.add(gate, new HemisphereLight(0xffe3c4, 0x2a3470, 1.5), keyLight, moonLight);

  // Tekstur dan shader disiapkan dulu, supaya frame pertama tidak menahan halaman.
  const texture = await new TextureLoader().loadAsync(`${base}assets/lacquer-roughness.webp`).catch(() => null);
  if (texture) {
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    for (const material of wood) material.roughnessMap = texture;
  }
  // tanpa ekstensi ini compileAsync tidak menghemat apa-apa, hanya memunculkan peringatan
  if (renderer.extensions.has('KHR_parallel_shader_compile')) await renderer.compileAsync(scene, camera);

  const finePointer = matchMedia('(pointer: fine)').matches;
  const minFrame = finePointer ? 0 : 1000 / 31; // di HP cukup 30 fps
  let previous = 0;
  const target = { x: 0, y: 0 };
  let drag = null;
  let dragYaw = 0;
  let keyYaw = 0;
  let yaw = 0;
  let pitch = 0;
  let frame = 0;
  let visible = true;

  function frameGate(aspect) {
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const distance = Math.max((size.y * 1.08) / (2 * half), (size.x * 1.08) / (2 * half * aspect));
    camera.position.set(0, -size.y * 0.1, distance + size.z);
    camera.lookAt(0, 0, 0);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    frameGate(camera.aspect);
    renderer.render(scene, camera);
    // letak kaki tiang (0 = atas, 1 = bawah), dipakai latar untuk menggambar bukit
    camera.updateMatrixWorld();
    const foot = new Vector3(0, -size.y / 2, 0).project(camera);
    stage.dataset.ground = String((1 - foot.y) / 2);
    stage.dispatchEvent(new CustomEvent('ground'));
  }

  function animate(time) {
    frame = requestAnimationFrame(animate);
    if (time - previous < minFrame) return;
    previous = time;
    if (!drag) dragYaw *= 0.985;
    const restingYaw = -0.28 + Math.sin(time * 0.00055) * 0.14;
    yaw += (restingYaw + target.x + dragYaw + keyYaw - yaw) * 0.07;
    pitch += (target.y - pitch) * 0.07;
    gate.rotation.set(pitch, yaw, 0);
    renderer.render(scene, camera);
  }

  // Kanvas jadi slider: tombol panah memutar dan putarannya bertahan, sedangkan seretan kembali sendiri.
  const DEG = 180 / Math.PI;
  canvas.setAttribute('aria-valuemin', String(Math.round(-1.1 * DEG)));
  canvas.setAttribute('aria-valuemax', String(Math.round(1.1 * DEG)));
  function setKeyYaw(value) {
    keyYaw = Math.max(-1.1, Math.min(1.1, value));
    const degrees = Math.round(keyYaw * DEG);
    canvas.setAttribute('aria-valuenow', String(degrees));
    canvas.setAttribute('aria-valuetext', `${degrees}°`);
  }
  setKeyYaw(0);
  canvas.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 0.15, ArrowUp: 0.15, ArrowLeft: -0.15, ArrowDown: -0.15 }[event.key];
    if (event.key === 'Home') setKeyYaw(-1.1);
    else if (event.key === 'End') setKeyYaw(1.1);
    else if (step) setKeyYaw(keyYaw + step);
    else return;
    event.preventDefault();
  });

  // hanya bisa difokus dan diputar selama animasi boleh jalan, sama seperti seretan
  function setInteractive(on) {
    if (on) {
      canvas.tabIndex = 0;
      canvas.setAttribute('role', 'slider');
      canvas.removeAttribute('aria-hidden');
    } else {
      if (document.activeElement === canvas) canvas.blur();
      canvas.removeAttribute('tabindex');
      canvas.removeAttribute('role');
      canvas.setAttribute('aria-hidden', 'true');
    }
  }

  function sync() {
    cancelAnimationFrame(frame);
    setInteractive(!reducedMotion.matches);
    if (reducedMotion.matches) {
      gate.rotation.set(0, -0.28, 0);
      renderer.render(scene, camera);
    } else if (visible && !document.hidden) {
      frame = requestAnimationFrame(animate);
    }
  }

  const hero = stage.closest('.hero');
  if (finePointer) {
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 0.35;
      target.y = ((event.clientY - rect.top) / rect.height - 0.5) * 0.12;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { target.x = target.y = 0; });
  }

  stage.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || reducedMotion.matches) return;
    drag = { id: event.pointerId, x: event.clientX, from: dragYaw };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    dragYaw = Math.max(-1.1, Math.min(1.1, drag.from + (event.clientX - drag.x) / 160));
  });
  stage.addEventListener('lostpointercapture', () => { drag = null; });

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(stage);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    setInteractive(false);
    stage.classList.remove('has-3d');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    stage.classList.add('has-3d');
    resize();
    sync();
  });

  resize();
  sync();
  stage.classList.add('has-3d');
}
