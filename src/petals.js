// Gunung berlapis, bukit tempat torii berdiri, dan kelopak sakura di belakang hero.
// Noise angin dan parallax-nya dari eksperimen "Aero Wind" dan "Sunset Dunes" di front-end-lab.
const COLORS = ['#ec9eb3', '#f8c5ca', '#d87599', '#ffe4d6'];
const RIDGES = [
  { base: 0.9, amplitude: 0.042, phase: 1.36, depth: 0.45, color: '#202d5c' },
  { base: 0.945, amplitude: 0.032, phase: 3.4, depth: 0.73, color: '#18224a' },
  // lapisan terdepan sewarna latar halaman supaya sambungannya halus
  { base: 0.975, amplitude: 0.02, phase: 0.8, depth: 1, color: '#0e1430' },
];
const FLAT_GROUND = 0.89; // letak kaki torii versi SVG di dalam kotaknya

const random = (low, high) => low + Math.random() * (high - low);

function hash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function noise(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const top = hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u;
  const bottom = hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u;
  return top * (1 - v) + bottom * v;
}

export function mountPetals(canvas, { paused = false } = {}) {
  const context = canvas?.getContext('2d');
  if (!context || typeof Path2D === 'undefined') return null;

  const petal = new Path2D('M0-1C.87-.4.81.35 0 1C-.78.45-.81-.29 0-1Z');
  const host = canvas.parentElement;
  const stage = host.querySelector('.hero-stage');
  const coarse = matchMedia('(pointer: coarse)').matches;
  const minFrame = coarse ? 1000 / 31 : 0; // di HP cukup 30 fps
  const pointer = { x: 0, y: 0 };
  const camera = { x: 0, y: 0 };
  let petals = [];
  let hill = null;
  let width = 0;
  let height = 0;
  let density = 1;
  let elapsed = 0;
  let previous = 0;
  let frame = 0;
  let visible = true;
  let stopped = paused;

  const spawn = (initial) => ({
    x: random(-45, width),
    y: initial ? random(0, height) : random(-150, -8),
    vx: random(-6, 12),
    vy: random(22, 56),
    size: random(2.6, 7),
    angle: random(0, Math.PI * 2),
    spin: random(-1.1, 1),
    flutter: random(0, Math.PI * 2),
    flutterSpeed: random(1.3, 2.8),
    opacity: random(0.3, 0.8),
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  });

  // Bukit mengikuti posisi torii. torii.js mengirim letak kaki tiangnya lewat data-ground.
  function placeHill() {
    if (!stage) return;
    const hostBox = host.getBoundingClientRect();
    const box = stage.getBoundingClientRect();
    hill = {
      x: box.left - hostBox.left + box.width / 2,
      y: box.top - hostBox.top + box.height * Number(stage.dataset.ground || FLAT_GROUND),
      half: box.width * 0.4,
    };
  }

  function drawHill() {
    if (!hill) return;
    const { x, y, half } = hill;
    const rise = height - y;
    context.beginPath();
    context.moveTo(x - half * 2.5, height);
    context.bezierCurveTo(x - half * 1.7, height - rise * 0.2, x - half * 1.4, y + 14, x - half * 0.86, y + 3);
    context.quadraticCurveTo(x, y - 9, x + half * 0.86, y + 3);
    context.bezierCurveTo(x + half * 1.4, y + 14, x + half * 1.7, height - rise * 0.2, x + half * 2.5, height);
    context.closePath();
    context.fillStyle = '#161e47';
    context.fill();

    // cahaya bulan tipis di punggung bukit
    context.beginPath();
    context.moveTo(x - half * 0.86, y + 3);
    context.quadraticCurveTo(x, y - 9, x + half * 0.86, y + 3);
    const glow = context.createLinearGradient(x - half, 0, x + half, 0);
    glow.addColorStop(0, 'rgba(239, 211, 159, 0)');
    glow.addColorStop(0.5, 'rgba(239, 211, 159, 0.34)');
    glow.addColorStop(1, 'rgba(239, 211, 159, 0)');
    context.strokeStyle = glow;
    context.lineWidth = 1.5;
    context.stroke();
  }

  function drawRidge(ridge) {
    context.beginPath();
    context.moveTo(-16, height);
    for (let x = -16; x <= width + 16; x += 16) {
      const position = (x + camera.x * ridge.depth * 40) / width;
      const slope = Math.sin(position * 6.4 + ridge.phase + elapsed * 0.05);
      const detail = Math.sin(position * 13.5 - ridge.phase * 0.7) * 0.25;
      context.lineTo(x, height * (ridge.base + (slope + detail) * ridge.amplitude) + camera.y * ridge.depth * 9);
    }
    context.lineTo(width + 16, height);
    context.closePath();
    context.fillStyle = ridge.color;
    context.fill();
  }

  function draw() {
    if (!width || !height) return;
    context.setTransform(density, 0, 0, density, 0, 0);
    context.clearRect(0, 0, width, height);
    const [far, ...near] = RIDGES;
    drawRidge(far);
    drawHill();
    near.forEach(drawRidge);
    for (const item of petals) {
      const flutter = Math.abs(Math.sin(item.flutter));
      context.save();
      context.translate(item.x, item.y);
      context.rotate(item.angle);
      context.scale(item.size, item.size * (0.2 + flutter * 0.7));
      context.fillStyle = item.color;
      context.globalAlpha = item.opacity * (0.5 + flutter * 0.5);
      context.fill(petal);
      context.restore();
    }
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (previous && now - previous < minFrame) return;
    const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
    previous = now;
    elapsed += dt;
    const ease = 1 - Math.exp(-4 * dt);
    camera.x += (pointer.x - camera.x) * ease;
    camera.y += (pointer.y - camera.y) * ease;

    petals.forEach((item, index) => {
      const wind = noise(item.x * 0.0021, item.y * 0.0021 + elapsed * 0.13);
      item.vx += (8 + (wind - 0.5) * 80 + camera.x * 20 - item.vx) * ease;
      item.flutter += item.flutterSpeed * dt;
      item.angle += item.spin * dt;
      item.x += (item.vx + Math.sin(item.flutter) * 9) * dt;
      item.y += (item.vy + Math.cos(item.flutter) * 5) * dt;
      if (item.y > height + 16 || item.x < -85 || item.x > width + 42) petals[index] = spawn(false);
    });
    draw();
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (!stopped && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function refresh() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    if (clientWidth !== width || clientHeight !== height) {
      width = clientWidth;
      height = clientHeight;
      density = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      const count = Math.max(14, Math.min(52, Math.round(width / 30)));
      petals = Array.from({ length: count }, () => spawn(true));
    }
    placeHill();
    draw();
  }

  if (!coarse) {
    host.addEventListener('pointermove', (event) => {
      const box = host.getBoundingClientRect();
      pointer.x = ((event.clientX - box.left) / box.width - 0.5) * 2;
      pointer.y = ((event.clientY - box.top) / box.height - 0.5) * 2;
    }, { passive: true });
    host.addEventListener('pointerleave', () => { pointer.x = pointer.y = 0; });
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  const observer = new ResizeObserver(refresh);
  observer.observe(canvas);
  if (stage) {
    observer.observe(stage);
    stage.addEventListener('ground', refresh);
  }
  document.fonts?.addEventListener('loadingdone', refresh); // font bisa menggeser posisi torii
  document.addEventListener('visibilitychange', sync);
  // gambar pertama datang dari ResizeObserver, yang berjalan sesudah browser menghitung layout

  return {
    setPaused(value) {
      stopped = value;
      sync();
    },
  };
}
