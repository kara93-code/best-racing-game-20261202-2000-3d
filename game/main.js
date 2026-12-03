// Kara - Velocity Neon Night (rebuild R3 + upgrade visual R4, ditulis di sesi build ini)
// Balapan 3D malam hari: 3 seri kejuaraan x 3 lap, 6 mobil, 5 rival AI.
// Kendali: WASD/panah, SHIFT nitro, R seri berikutnya.
// Staging foto: ?shot=start|corner|overtake|boost
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

// ---------- konfigurasi permainan ----------
const HALF_W = 7;            // setengah lebar lintasan
const NCARS = 6;
const LAPS = 3;
const SERIES = 3;
const PTS = [25, 18, 15, 12, 10, 8];
const SCALE = 1.7;           // skala model Kenney (~1,35 panjang -> ~2,3)
const shot = new URLSearchParams(location.search).get('shot') || null;

// ---------- renderer, scene, kamera ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.getElementById('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070f);
scene.fog = new THREE.Fog(0x070b18, 220, 640);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 1200);
camera.position.set(0, 40, 90);

// ---------- cahaya malam ----------
const moon = new THREE.DirectionalLight(0x9db8ff, 0.7);
moon.position.set(140, 190, 70);
moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048);
moon.shadow.camera.left = -190;
moon.shadow.camera.right = 190;
moon.shadow.camera.top = 190;
moon.shadow.camera.bottom = -190;
moon.shadow.camera.far = 520;
moon.shadow.bias = -0.0004;
scene.add(moon);
scene.add(new THREE.HemisphereLight(0x24365e, 0x0a0c12, 0.55));

// ---------- kurva lintasan ----------
const ctrlPts = [
  [0, -78], [58, -72], [98, -40], [92, 8], [56, 26], [62, 68],
  [12, 86], [-48, 70], [-74, 28], [-100, -6], [-72, -48], [-36, -66],
].map(([x, z]) => new THREE.Vector3(x, 0, z));
const curve = new THREE.CatmullRomCurve3(ctrlPts, true, 'centripetal');
const N = 800;                       // jumlah sampel sepanjang trek
const pts = curve.getSpacedPoints(N);
const trackLen = curve.getLength();
const cum = [0];
for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));

// Frame lokal di sampel i: titik, tangen, normal.
function frameAt(i) {
  const a = pts[((i % N) + N) % N];
  const b = pts[(((i + 1) % N) + N) % N];
  const c = pts[(((i - 1) % N) + N) % N];
  const tan = new THREE.Vector3().subVectors(b, c).setY(0).normalize();
  return { a, tan, nrm: new THREE.Vector3(-tan.z, 0, tan.x) };
}
// Sampel terdekat dari posisi p (pencarian brute force, cukup cepat).
function nearestSample(p) {
  let best = 0, bd = Infinity;
  for (let i = 0; i < N; i++) {
    const dx = pts[i].x - p.x, dz = pts[i].z - p.z, d = dx * dx + dz * dz;
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}
// Cari tikungan paling tajam (untuk staging foto corner) dan lurusan
// paling lurus (untuk staging foto overtake/boost).
let cornerIdx = 0, maxTurn = 0, straightIdx = 0, minTurn = Infinity;
for (let i = 0; i < N; i += 4) {
  const t0 = frameAt(i).tan, t1 = frameAt(i + 12).tan;
  const ang = Math.acos(THREE.MathUtils.clamp(t0.dot(t1), -1, 1));
  if (ang > maxTurn) { maxTurn = ang; cornerIdx = i; }
  if (ang < minTurn) { minTurn = ang; straightIdx = i; }
}

// ---------- tanah kota (gelap) ----------
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(360, 48),
  new THREE.MeshStandardMaterial({ color: 0x0b1020, roughness: 1 }),
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.08;
ground.receiveShadow = true;
scene.add(ground);

// ---------- pita aspal ----------
function ribbonGeo(width, y, colorFn = null) {
  const pos = [], col = [], idx = [], uv = [];
  const hw = width / 2;
  for (let i = 0; i <= N; i++) {
    const { a, nrm } = frameAt(i);
    pos.push(a.x - nrm.x * hw, y, a.z - nrm.z * hw, a.x + nrm.x * hw, y, a.z + nrm.z * hw);
    uv.push(0, cum[i] / 8, 1, cum[i] / 8);
    const c = colorFn ? colorFn(i) : [1, 1, 1];
    col.push(c[0], c[1], c[2], c[0], c[1], c[2]);
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const asphaltMat = new THREE.MeshStandardMaterial({
  color: 0x4a5168, roughness: 0.45, metalness: 0.35, envMapIntensity: 0.9,
});
const asphalt = new THREE.Mesh(ribbonGeo(HALF_W * 2, 0.0), asphaltMat);
asphalt.receiveShadow = true;
scene.add(asphalt);

// ---------- kerb merah-putih ----------
const RED = [0.85, 0.18, 0.14], WHITE = [0.96, 0.94, 0.88];
function kerbColor(i) { return (Math.floor(i / 6) % 2 === 0) ? RED : WHITE; }
function kerbStrip(side, y) {
  const pos = [], col = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const { a, nrm } = frameAt(i);
    const o0 = side * HALF_W, o1 = side * (HALF_W + 1.5);
    pos.push(a.x + nrm.x * o0, y, a.z + nrm.z * o0, a.x + nrm.x * o1, y, a.z + nrm.z * o1);
    const c = kerbColor(i);
    col.push(c[0], c[1], c[2], c[0], c[1], c[2]);
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
  m.receiveShadow = true;
  return m;
}
scene.add(kerbStrip(-1, 0.04));
scene.add(kerbStrip(1, 0.04));

// ---------- strip neon tepi trek (identitas neon, terbaca di malam hari) ----------
function neonStrip(side, y, hex) {
  const pos = [], idx = [];
  const off = side * (HALF_W - 0.35);
  for (let i = 0; i <= N; i++) {
    const { a, nrm } = frameAt(i);
    pos.push(a.x + nrm.x * (off - 0.18), y, a.z + nrm.z * (off - 0.18),
      a.x + nrm.x * (off + 0.18), y, a.z + nrm.z * (off + 0.18));
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({
    color: 0x000000, emissive: hex, emissiveIntensity: 2.4, roughness: 0.4,
  }));
}
scene.add(neonStrip(-1, 0.05, 0x00d5ff));
scene.add(neonStrip(1, 0.05, 0xff2ea6));

// ---------- garis tengah putus-putus ----------
{
  const pos = [], idx = [];
  for (let i = 0; i < N; i += 12) {
    const { a, nrm } = frameAt(i);
    const f = frameAt(i + 5);
    const w = 0.22;
    const base = pos.length / 3;
    pos.push(
      a.x - nrm.x * w, 0.03, a.z - nrm.z * w,
      a.x + nrm.x * w, 0.03, a.z + nrm.z * w,
      f.a.x - nrm.x * w, 0.03, f.a.z - nrm.z * w,
      f.a.x + nrm.x * w, 0.03, f.a.z + nrm.z * w);
    idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xd8d4c2, roughness: 0.8, emissive: 0x555544, emissiveIntensity: 0.4 }));
  m.receiveShadow = true;
  scene.add(m);
}

// ---------- garis start (kotak-kotak) ----------
{
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 16;
  const cx = cv.getContext('2d');
  for (let x = 0; x < 8; x++) for (let y = 0; y < 2; y++) {
    cx.fillStyle = (x + y) % 2 ? '#111111' : '#f5f2ea';
    cx.fillRect(x * 16, y * 8, 16, 8);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const f0 = frameAt(0), fB = frameAt(-3), fF = frameAt(3);
  const b = new THREE.Vector3().lerpVectors(fB.a, f0.a, 0.5);
  const f = new THREE.Vector3().lerpVectors(f0.a, fF.a, 0.5);
  const g2 = new THREE.BufferGeometry();
  g2.setAttribute('position', new THREE.Float32BufferAttribute([
    b.x - f0.nrm.x * HALF_W, 0.06, b.z - f0.nrm.z * HALF_W,
    b.x + f0.nrm.x * HALF_W, 0.06, b.z + f0.nrm.z * HALF_W,
    f.x - f0.nrm.x * HALF_W, 0.06, f.z - f0.nrm.z * HALF_W,
    f.x + f0.nrm.x * HALF_W, 0.06, f.z + f0.nrm.z * HALF_W,
  ], 3));
  g2.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2));
  g2.setIndex([0, 1, 2, 1, 3, 2]);
  g2.computeVertexNormals();
  const m = new THREE.Mesh(g2, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
  m.receiveShadow = true;
  scene.add(m);
}

// ---------- bintang ----------
{
  const n = 500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * 0.45;
    const r = 700;
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = 60 + r * Math.cos(ph) * 0.5;
    pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xbfd4ff, size: 1.6, sizeAttenuation: false, fog: false })));
}

// ---------- helper tekstur canvas ----------
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------- bulan (tambahan mas 22:52 WIB) ----------
// Bulan stylized: cakram pucat bercahaya lembut + halo radial.
// Bulan mengikuti kamera (skybox): tiap frame diposisikan di depan arah
// pandang kamera, elevasi ~8°, supaya selalu mengisi langit di shot
// env/corner/boost/closeup tanpa menutupi mobil/HUD atau lintasan.
let moonMesh, moonGlow;
{
  const discTex = canvasTex(256, 256, (cx, w, h) => {
    cx.fillStyle = '#fffbe8'; cx.beginPath(); cx.arc(128, 128, 126, 0, Math.PI * 2); cx.fill();
    cx.fillStyle = 'rgba(210, 205, 180, 0.55)';
    [[90, 90, 22], [160, 140, 16], [110, 170, 12]].forEach(([x, y, r]) => {
      cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.fill();
    });
  });
  moonMesh = new THREE.Mesh(
    new THREE.CircleGeometry(18, 32),
    new THREE.MeshBasicMaterial({ map: discTex, transparent: true, fog: false }),
  );
  scene.add(moonMesh);
  // Halo lembut: sprite radial gradient, additive
  const glowTex = canvasTex(256, 256, (cx, w, h) => {
    const g = cx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255, 251, 232, 0.55)');
    g.addColorStop(0.4, 'rgba(255, 251, 232, 0.18)');
    g.addColorStop(1, 'rgba(255, 251, 232, 0)');
    cx.fillStyle = g; cx.fillRect(0, 0, w, h);
  });
  moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  moonGlow.scale.set(90, 90, 1);
  scene.add(moonGlow);
}
function updateMoon() {
  // Arah pandang kamera (proyeksi horizontal) — bulan di depan kamera,
  // setinggi kamera (elevasi ~0°) supaya masuk frame env (frame atas ~+1°)
  // maupun corner (frame atas ~+18°), digeser ke kiri supaya tidak menutupi
  // panel TIME di tengah atas; mengisi langit tanpa menutupi HUD/mobil.
  const fwd = new THREE.Vector3();
  camera.getWorldDirection(fwd);
  fwd.y = 0; fwd.normalize();
  const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
  const pos = new THREE.Vector3().copy(camera.position)
    .addScaledVector(fwd, 300).addScaledVector(right, -110).add(new THREE.Vector3(0, 2, 0));
  moonMesh.position.copy(pos);
  moonMesh.lookAt(camera.position);
  moonGlow.position.copy(pos);
}

// Tekstur jendela gedung (emissive): fasad gelap, jendela acak menyala.
function windowsTexture(base, litRatio) {
  return canvasTex(128, 256, (cx, w, h) => {
    cx.fillStyle = base; cx.fillRect(0, 0, w, h);
    const cols = 6, rows = 14;
    for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) {
      if (Math.random() > litRatio) continue;
      const warm = Math.random() < 0.6;
      cx.fillStyle = warm ? '#ffd27a' : '#7fe7ff';
      cx.globalAlpha = 0.55 + Math.random() * 0.45;
      cx.fillRect(8 + x * 19, 10 + y * 17, 12, 10);
    }
    cx.globalAlpha = 1;
  });
}
const windowTexes = [
  windowsTexture('#0d1526', 0.45),
  windowsTexture('#101a2e', 0.35),
  windowsTexture('#0a1220', 0.55),
];

// ---------- gedung kota (tidak ada kuadran kosong) ----------
{
  const winMats = windowTexes.map((t) => new THREE.MeshStandardMaterial({
    color: 0x11182a, roughness: 0.9, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.9,
  }));
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x0a0f1e, roughness: 0.9 });
  const neonCols = [0x00d5ff, 0xff2ea6, 0xffd94a, 0x7dffce];
  let placed = 0, guard = 0;
  while (placed < 48 && guard++ < 900) { // R4: kota lebih padat (30 -> 48 gedung)
    const x = (Math.random() - 0.5) * 520, z = (Math.random() - 0.5) * 420;
    const p = new THREE.Vector3(x, 0, z);
    const near = pts[nearestSample(p)];
    if (Math.hypot(p.x - near.x, p.z - near.z) < HALF_W + 16) continue;
    const w = 7 + Math.random() * 8, d = 7 + Math.random() * 8, h = 7 + Math.random() * 22;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), winMats[placed % winMats.length]);
    b.position.set(x, h / 2 - 0.05, z);
    b.castShadow = false; b.receiveShadow = true;
    scene.add(b);
    // strip neon di tepi atap
    if (Math.random() < 0.6) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.28, d + 0.2),
        new THREE.MeshStandardMaterial({ color: 0x000000, emissive: neonCols[placed % neonCols.length], emissiveIntensity: 2.2 }));
      strip.position.set(x, h + 0.1, z);
      scene.add(strip);
    }
    placed++;
  }
}

// ---------- pohon, ban, pagar (nuansa malam) ----------
function makeTree(scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22 * scale, 0.3 * scale, 1.1 * scale, 6),
    new THREE.MeshStandardMaterial({ color: 0x2c1f14, roughness: 1 }));
  trunk.position.y = 0.55 * scale; trunk.castShadow = true; g.add(trunk);
  const greens = [0x143d1e, 0x1a5224, 0x205e2c];
  [[1.5, 1.9, 1.6], [1.15, 1.6, 2.9], [0.75, 1.35, 4.0]].forEach(([r, h, y], i) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r * scale, h * scale, 8),
      new THREE.MeshStandardMaterial({ color: greens[i], roughness: 1 }));
    c.position.y = y * scale; c.castShadow = true; g.add(c);
  });
  return g;
}
// ---------- lampu neon di pohon (tambahan mas 22:48 WIB) ----------
// Kumpulkan posisi lampu saat pohon ditebar, lalu satu InstancedMesh
// (1 draw call untuk semua lampu) — bola kecil emissive warna-warni.
const treeLightSpots = [];
const TREE_LIGHT_COLORS = [0x00e5ff, 0xff2ea6, 0xffd94a, 0x7dffce];
function scatterTrees(n, minDist, sMin, sMax, cluster = null) {
  let placed = 0, guard = 0;
  while (placed < n && guard++ < 800) {
    let x, z;
    if (cluster) {
      x = cluster[0] + (Math.random() - 0.5) * cluster[2];
      z = cluster[1] + (Math.random() - 0.5) * cluster[2];
    } else {
      x = (Math.random() - 0.5) * 560; z = (Math.random() - 0.5) * 440;
    }
    const p = new THREE.Vector3(x, 0, z);
    const near = pts[nearestSample(p)];
    if (Math.hypot(p.x - near.x, p.z - near.z) < HALF_W + minDist) continue;
    const sc = sMin + Math.random() * (sMax - sMin);
    const t = makeTree(sc);
    t.position.set(x, 0, z); t.rotation.y = Math.random() * Math.PI * 2;
    scene.add(t); placed++;
    // 3 lampu neon per pohon, di permukaan kerucut (sudut acak)
    [[1.0, 1.8], [0.8, 3.0], [0.5, 4.1]].forEach(([r, y], li) => {
      const ang = Math.random() * Math.PI * 2;
      treeLightSpots.push({
        x: x + Math.cos(ang) * r * sc, y: y * sc, z: z + Math.sin(ang) * r * sc,
        color: TREE_LIGHT_COLORS[(placed + li) % TREE_LIGHT_COLORS.length],
      });
    });
  }
}
scatterTrees(50, 5, 1.0, 1.9); // R4: lebih banyak pohon (36 -> 50)
{
  const { a } = frameAt(cornerIdx + 26);
  scatterTrees(5, 2, 1.6, 2.2, [a.x, a.z, 26]);
}
// Satu InstancedMesh untuk semua lampu pohon (1 draw call)
{
  const lightGeo = new THREE.SphereGeometry(0.2, 8, 6);
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lightMesh = new THREE.InstancedMesh(lightGeo, lightMat, treeLightSpots.length);
  const m4 = new THREE.Matrix4();
  const col = new THREE.Color();
  treeLightSpots.forEach((s, i) => {
    m4.makeTranslation(s.x, s.y, s.z);
    lightMesh.setMatrixAt(i, m4);
    lightMesh.setColorAt(i, col.setHex(s.color));
  });
  lightMesh.instanceMatrix.needsUpdate = true;
  if (lightMesh.instanceColor) lightMesh.instanceColor.needsUpdate = true;
  scene.add(lightMesh);
}
function tireStack(x, z, h = 3) {
  const g = new THREE.Group();
  const cols = [0x8a1f16, 0xb8b4a8, 0x9a5a16];
  for (let i = 0; i < h; i++) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.42, 14),
      new THREE.MeshStandardMaterial({ color: cols[i % 3], roughness: 0.9 }));
    t.position.y = 0.21 + i * 0.42; t.castShadow = true; g.add(t);
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.44, 10),
      new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 1 }));
    hole.position.y = t.position.y; g.add(hole);
  }
  g.position.set(x, 0, z); scene.add(g);
}
for (let k = 0; k < 12; k++) {
  const i = Math.floor((k / 12) * N + Math.random() * 20);
  const { a, nrm } = frameAt(i);
  const side = Math.random() > 0.5 ? 1 : -1;
  tireStack(a.x + nrm.x * side * (HALF_W + 3.4), a.z + nrm.z * side * (HALF_W + 3.4), 2 + Math.floor(Math.random() * 2));
}
function fenceArc(i0, i1, side) {
  const postGeo = new THREE.BoxGeometry(0.12, 1.15, 0.12);
  const postMat = new THREE.MeshStandardMaterial({ color: 0x9aa2b5, roughness: 0.8 });
  const posts = [];
  for (let i = i0; i <= i1; i += 3) {
    const { a, nrm } = frameAt(i);
    posts.push([a.x + nrm.x * side * (HALF_W + 2.2), a.z + nrm.z * side * (HALF_W + 2.2)]);
  }
  const inst = new THREE.InstancedMesh(postGeo, postMat, posts.length);
  const m4 = new THREE.Matrix4();
  posts.forEach(([x, z], j) => { m4.makeTranslation(x, 0.57, z); inst.setMatrixAt(j, m4); });
  inst.castShadow = true; scene.add(inst);
  for (const h of [0.55, 1.05]) {
    const pos = [], idx = [];
    for (let i = i0; i <= i1; i++) {
      const { a, nrm } = frameAt(i);
      const x = a.x + nrm.x * side * (HALF_W + 2.2), z = a.z + nrm.z * side * (HALF_W + 2.2);
      pos.push(x, h - 0.04, z, x, h + 0.04, z);
      if (i < i1) { const k = (i - i0) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    const rail = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x9aa2b5, roughness: 0.8, side: THREE.DoubleSide }));
    scene.add(rail);
  }
}
fenceArc(60, 210, 1);
fenceArc(430, 560, -1);

// ---------- billboard prosedural (Kara - Velocity Neon Night) ----------
function billboardTexture(main, sub, accent) {
  return canvasTex(512, 192, (cx, w, h) => {
    const grd = cx.createLinearGradient(0, 0, w, 0);
    grd.addColorStop(0, '#0a1030'); grd.addColorStop(0.5, '#141b4a'); grd.addColorStop(1, '#0a1030');
    cx.fillStyle = grd; cx.fillRect(0, 0, w, h);
    cx.strokeStyle = accent; cx.lineWidth = 6; cx.strokeRect(4, 4, w - 8, h - 8);
    cx.fillStyle = '#ffffff'; cx.textAlign = 'center';
    // auto-fit: kecilkan font sampai muat (nama sirkuit baru lebih panjang)
    let fs = 64;
    cx.font = `900 ${fs}px Arial`;
    while (cx.measureText(main).width > w - 24 && fs > 28) { fs -= 4; cx.font = `900 ${fs}px Arial`; }
    cx.fillText(main, w / 2, 92);
    cx.fillStyle = accent;
    let fs2 = 44;
    cx.font = `900 ${fs2}px Arial`;
    while (cx.measureText(sub).width > w - 24 && fs2 > 20) { fs2 -= 4; cx.font = `900 ${fs2}px Arial`; }
    cx.fillText(sub, w / 2, 152);
  });
}
function makeBillboard(x, z, rotY, w = 16, h = 6, main = 'Kara - Velocity', sub = 'Neon Night', accent = '#00d5ff', baseY = 2.4) {
  const g = new THREE.Group();
  const tex = billboardTexture(main, sub, accent);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.1, roughness: 0.5 }));
  panel.position.y = h / 2 + baseY; g.add(panel);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, h + 0.6, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x11131a, roughness: 0.7 }));
  frame.position.set(0, h / 2 + baseY, -0.2); g.add(frame);
  for (const sx of [-w / 2 + 1, w / 2 - 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, baseY + 0.2, 0.5),
      new THREE.MeshStandardMaterial({ color: 0x2a2f3a, roughness: 0.8 }));
    post.position.set(sx, (baseY + 0.2) / 2, 0); g.add(post);
  }
  g.position.set(x, 0, z); g.rotation.y = rotY;
  scene.add(g);
  return g;
}
{
  // billboard besar di lurusan utama (menghadap trek)
  const { a, tan, nrm } = frameAt(120);
  const bx = a.x + nrm.x * (HALF_W + 16), bz = a.z + nrm.z * (HALF_W + 16);
  makeBillboard(bx, bz, Math.atan2(tan.x, tan.z) + Math.PI, 20, 7.5, 'Kara - Velocity', 'Neon Night', '#00d5ff');
  // billboard kedua dekat hairpin (magenta)
  const c = frameAt(cornerIdx + 60);
  makeBillboard(c.a.x + c.nrm.x * (HALF_W + 15), c.a.z + c.nrm.z * (HALF_W + 15),
    Math.atan2(c.tan.x, c.tan.z) + Math.PI, 14, 5.5, 'NITRO', 'BOOST ZONE', '#ff2ea6');
  // R4: billboard + papan petunjuk tambahan
  const d = frameAt(500);
  makeBillboard(d.a.x + d.nrm.x * (HALF_W + 15), d.a.z + d.nrm.z * (HALF_W + 15),
    Math.atan2(d.tan.x, d.tan.z) + Math.PI, 12, 4.5, 'CHAMPIONSHIP', 'SEASON 2026', '#7dffce', 3.5);
  const e = frameAt(40);
  makeBillboard(e.a.x + e.nrm.x * (HALF_W + 13), e.a.z + e.nrm.z * (HALF_W + 13),
    Math.atan2(e.tan.x, e.tan.z) + Math.PI, 10, 4, 'TURN 1', 'BRAKE >>>', '#ffd94a');
  const f = frameAt(900);
  makeBillboard(f.a.x + f.nrm.x * (HALF_W + 13), f.a.z + f.nrm.z * (HALF_W + 13),
    Math.atan2(f.tan.x, f.tan.z) + Math.PI, 10, 4, 'PIT LANE', '<<< SLOW', '#00e5ff');
}

// ---------- pemuatan GLB (Kenney) — dipanggil di init() ----------
const gltfLoader = new GLTFLoader();
function loadGLB(url) {
  return new Promise((resolve, reject) => {
    gltfLoader.load(url, (g) => resolve(g.scene), undefined, (e) => reject(e));
  });
}
function placeProp(obj, sIdx, lat, scale, rotY = null) {
  const { a, tan, nrm } = frameAt(sIdx);
  obj.position.set(a.x + nrm.x * lat, 0, a.z + nrm.z * lat);
  obj.rotation.y = rotY === null ? Math.atan2(tan.x, tan.z) + Math.PI : rotY;
  obj.scale.setScalar(scale);
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(obj);
  return obj;
}

// ---------- asap drift (sprite) ----------
const smokeTex = (() => {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
  const cx = cv.getContext('2d');
  const grd = cx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grd.addColorStop(0, 'rgba(200,210,235,0.85)'); grd.addColorStop(1, 'rgba(200,210,235,0)');
  cx.fillStyle = grd; cx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
})();
const puffs = [];
for (let i = 0; i < 64; i++) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0, depthWrite: false }));
  s.scale.set(1, 1, 1); scene.add(s);
  puffs.push({ s, life: 0 });
}
let puffIdx = 0;
function spawnPuff(x, z, big = false) {
  const p = puffs[puffIdx++ % puffs.length];
  p.s.position.set(x + (Math.random() - 0.5), 0.35, z + (Math.random() - 0.5));
  p.s.scale.set(big ? 1.4 : 0.7, big ? 1.4 : 0.7, 1);
  p.s.material.opacity = 0.4; p.life = 1;
}
function updatePuffs(dt) {
  for (const p of puffs) {
    if (p.life <= 0) continue;
    p.life -= dt * 1.4;
    p.s.material.opacity = Math.max(0, p.life * 0.55);
    const sc = p.s.scale.x + dt * 2.2; p.s.scale.set(sc, sc, 1);
    p.s.position.y += dt * 0.6;
  }
}

// ---------- percikan tabrakan (titik oranye) ----------
const SPARK_N = 90;
const sparkGeo = new THREE.BufferGeometry();
const sparkPos = new Float32Array(SPARK_N * 3);
const sparkVel = new Float32Array(SPARK_N * 3);
const sparkLife = new Float32Array(SPARK_N);
sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
const sparkPoints = new THREE.Points(sparkGeo, new THREE.PointsMaterial({
  map: smokeTex, color: 0xffb020, size: 0.55, transparent: true, opacity: 0.9, depthWrite: false,
}));
sparkPoints.frustumCulled = false;
scene.add(sparkPoints);
let sparkIdx = 0;
function spawnSparks(x, y, z, n = 12) {
  for (let k = 0; k < n; k++) {
    const i = sparkIdx++ % SPARK_N;
    sparkPos[i * 3] = x; sparkPos[i * 3 + 1] = y; sparkPos[i * 3 + 2] = z;
    sparkVel[i * 3] = (Math.random() - 0.5) * 9;
    sparkVel[i * 3 + 1] = Math.random() * 5 + 1;
    sparkVel[i * 3 + 2] = (Math.random() - 0.5) * 9;
    sparkLife[i] = 0.45;
  }
}
function updateSparks(dt) {
  let any = false;
  for (let i = 0; i < SPARK_N; i++) {
    if (sparkLife[i] <= 0) continue;
    any = true;
    sparkLife[i] -= dt;
    sparkPos[i * 3] += sparkVel[i * 3] * dt;
    sparkPos[i * 3 + 1] += sparkVel[i * 3 + 1] * dt;
    sparkPos[i * 3 + 2] += sparkVel[i * 3 + 2] * dt;
    sparkVel[i * 3 + 1] -= 14 * dt;
    if (sparkPos[i * 3 + 1] < 0.05) { sparkPos[i * 3 + 1] = 0.05; sparkVel[i * 3 + 1] *= -0.4; }
  }
  sparkPoints.visible = any;
  sparkGeo.attributes.position.needsUpdate = true;
}

// ---------- kembang api (tambahan mas 23:00 WIB) ----------
// Ledakan partikel warna-warni di langit saat panel final/kejuaraan muncul.
// Sistem Points dengan warna per-partikel (vertexColors), 1 draw call.
// Dipicu di showChampionship() + berulang tiap ~0,9 dtk selama phase
// 'championshipDone', di langit tinggi (y 40–60) di sekitar trek —
// tidak menutupi panel hasil (panel DOM di tengah, kembang api di langit).
const FW_N = 480;
const FW_BURST = 60;
const FW_COLORS = [0x00e5ff, 0xff2d95, 0xffd94a, 0x39ff88, 0xff7a18, 0xb46bff];
const fwGeo = new THREE.BufferGeometry();
const fwPos = new Float32Array(FW_N * 3);
const fwCol = new Float32Array(FW_N * 3);
const fwVel = new Float32Array(FW_N * 3);
const fwLife = new Float32Array(FW_N);
fwGeo.setAttribute('position', new THREE.BufferAttribute(fwPos, 3));
fwGeo.setAttribute('color', new THREE.BufferAttribute(fwCol, 3));
const fwPoints = new THREE.Points(fwGeo, new THREE.PointsMaterial({
  map: smokeTex, vertexColors: true, size: 2.2, transparent: true, opacity: 0.95, depthWrite: false,
}));
fwPoints.frustumCulled = false;
scene.add(fwPoints);
let fwIdx = 0;
function spawnFirework(x, y, z) {
  const c = new THREE.Color(FW_COLORS[(Math.random() * FW_COLORS.length) | 0]);
  for (let k = 0; k < FW_BURST; k++) {
    const i = fwIdx++ % FW_N;
    fwPos[i * 3] = x; fwPos[i * 3 + 1] = y; fwPos[i * 3 + 2] = z;
    // arah acak di bola (ledakan), kecepatan 10–20
    const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    const sp = 10 + Math.random() * 10;
    fwVel[i * 3] = sp * Math.sin(ph) * Math.cos(th);
    fwVel[i * 3 + 1] = sp * Math.cos(ph);
    fwVel[i * 3 + 2] = sp * Math.sin(ph) * Math.sin(th);
    fwCol[i * 3] = c.r; fwCol[i * 3 + 1] = c.g; fwCol[i * 3 + 2] = c.b;
    fwLife[i] = 1.2 + Math.random() * 0.6;
  }
  fwGeo.attributes.color.needsUpdate = true;
}
function updateFireworks(dt) {
  let any = false;
  for (let i = 0; i < FW_N; i++) {
    if (fwLife[i] <= 0) continue;
    any = true;
    fwLife[i] -= dt;
    fwPos[i * 3] += fwVel[i * 3] * dt;
    fwPos[i * 3 + 1] += fwVel[i * 3 + 1] * dt;
    fwPos[i * 3 + 2] += fwVel[i * 3 + 2] * dt;
    fwVel[i * 3 + 1] -= 6 * dt; // gravitasi ringan (kembang api melayang lalu jatuh)
    if (fwLife[i] <= 0) fwPos[i * 3 + 1] = -100; // sembunyikan saat mati
  }
  fwPoints.visible = any;
  fwGeo.attributes.position.needsUpdate = true;
}
let fwTimer = 0;
function fireworkPos() {
  // Posisi ledakan: di DEPAN arah pandang pemain (masuk frame), jarak 35–50,
  // tinggi 14–22 (tengah-atas frame, tidak terpotong tepi atas), geser lateral
  // ±20 supaya tidak menutupi panel hasil di tengah layar.
  const p = karts[0];
  const fx = Math.sin(p.heading), fz = Math.cos(p.heading);
  const d = 35 + Math.random() * 15;
  const lat = (Math.random() - 0.5) * 40;
  return {
    x: p.pos.x + fx * d - fz * lat,
    y: 14 + Math.random() * 8,
    z: p.pos.z + fz * d + fx * lat,
  };
}
function fireworksTick(dt) {
  // Selama panel kejuaraan tampil, ledakan baru tiap ~0,9 dtk di langit
  if (phase !== 'championshipDone') return;
  fwTimer -= dt;
  if (fwTimer <= 0) {
    fwTimer = 0.9;
    const q = fireworkPos();
    spawnFirework(q.x, q.y, q.z);
  }
}

// ---------- speed trails (garis gerak saat nitro) ----------
const streaks = [];
for (let i = 0; i < 16; i++) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.07, 1.4),
    new THREE.MeshBasicMaterial({ color: 0x7fe7ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  scene.add(m);
  streaks.push({ m, life: 0 });
}
let streakIdx = 0;
function spawnStreak(x, z, heading) {
  const s = streaks[streakIdx++ % streaks.length];
  s.m.position.set(x, 0.5 + Math.random() * 0.6, z);
  s.m.rotation.y = heading;
  s.m.material.opacity = 0.55;
  s.life = 1;
}
function updateStreaks(dt) {
  for (const s of streaks) {
    if (s.life <= 0) continue;
    s.life -= dt * 3.2;
    s.m.material.opacity = Math.max(0, s.life * 0.55);
  }
}

// ---------- mobil balap (GLB Kenney, warna per pembalap) ----------
const ROSTER = [
  { color: 0xe63329, num: 7, name: 'YOU', player: true },
  { color: 0x2f7fe0, num: 11, name: 'AZU' },
  { color: 0xf2b705, num: 23, name: 'KIP' },
  { color: 0x22b573, num: 33, name: 'MIO' },
  { color: 0xb04fe0, num: 77, name: 'VEX' },
  { color: 0xff6fa5, num: 5, name: 'LULU' },
];
let karts = [];
function tagTexture(text, bgCss) {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96;
  const cx = cv.getContext('2d');
  cx.fillStyle = bgCss; cx.beginPath(); cx.roundRect(6, 6, 116, 62, 12); cx.fill();
  cx.strokeStyle = '#ffffff'; cx.lineWidth = 4; cx.stroke();
  cx.fillStyle = '#ffffff'; cx.font = '900 44px Arial'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.fillText(text, 64, 40);
  cx.fillStyle = '#ffffff';
  cx.beginPath(); cx.moveTo(54, 68); cx.lineTo(74, 68); cx.lineTo(64, 90); cx.closePath(); cx.fill();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  return { tex, cv };
}
function makeFlame() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: 0x2fa8ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xfff2c0, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  for (const sx of [-0.32, 0.32]) {
    const cone = new THREE.ConeGeometry(0.13, 1.0, 8);
    cone.rotateX(-Math.PI / 2); // ujung mengarah -Z (ke belakang)
    const m = new THREE.Mesh(cone, mat);
    m.position.set(sx, 0.32, -1.25);
    g.add(m);
    const core = new THREE.ConeGeometry(0.07, 0.6, 8);
    core.rotateX(-Math.PI / 2);
    const cm = new THREE.Mesh(core, coreMat);
    cm.position.set(sx, 0.32, -1.2);
    g.add(cm);
  }
  g.visible = false;
  return g;
}
// ---------- mobil prosedural detail (R4 — ganti GLB Kenney) ----------
// Bodi aerodinamis dari profil samping (extrude), kap/bumper, kaca depan,
// lampu depan/belakang, velg+ban terpisah (roda BERPUTAR), spoiler,
// cat reflektif clearcoat. Mobil menghadap +Z, panjang sumbu Z.
const WHEEL_R = 0.32;
function makeWheel() {
  const g = new THREE.Group();
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.92 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd8d8d8, metalness: 0.9, roughness: 0.25 });
  const tireGeo = new THREE.CylinderGeometry(WHEEL_R, WHEEL_R, 0.22, 20);
  tireGeo.rotateZ(Math.PI / 2); // sumbu ban jadi X (as roda)
  const tire = new THREE.Mesh(tireGeo, tireMat);
  tire.castShadow = true;
  g.add(tire);
  const rimGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.24, 12);
  rimGeo.rotateZ(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.castShadow = true;
  g.add(rim);
  // 5 jeruji (bikin putaran roda kelihatan) + tapak ban (torus di sekeliling ban)
  const spokeGeo = new THREE.BoxGeometry(0.26, 0.36, 0.05);
  const spokeMat = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.85, roughness: 0.3 });
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(spokeGeo, spokeMat);
    s.rotation.x = (i * Math.PI) / 5;
    g.add(s);
  }
  const treadGeo = new THREE.TorusGeometry(WHEEL_R, 0.025, 6, 24);
  treadGeo.rotateY(Math.PI / 2); // sumbu torus jadi X (sejajar as roda)
  const tread = new THREE.Mesh(treadGeo, tireMat);
  g.add(tread);
  return g;
}
function buildProceduralCar(colorHex, isPlayer) {
  const car = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({
    color: colorHex, metalness: 0.55, roughness: 0.28,
    clearcoat: 1.0, clearcoatRoughness: 0.12, envMapIntensity: 1.2,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x14161c, roughness: 0.7, metalness: 0.3 });
  // Bodi: profil samping aerodinamis (X=panjang, Y=tinggi) di-extrude selebar mobil.
  const prof = new THREE.Shape();
  prof.moveTo(-1.15, 0.18);
  prof.lineTo(-1.15, 0.55);
  prof.lineTo(-0.55, 0.58);
  prof.lineTo(-0.42, 0.88);
  prof.lineTo(0.18, 0.88);
  prof.lineTo(0.58, 0.58);
  prof.lineTo(1.05, 0.48);
  prof.lineTo(1.20, 0.30);
  prof.lineTo(1.18, 0.16);
  prof.lineTo(-1.15, 0.18);
  const bodyGeo = new THREE.ExtrudeGeometry(prof, { depth: 1.05, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
  bodyGeo.rotateY(-Math.PI / 2); // panjang jadi sumbu Z (depan +Z), lebar jadi X
  bodyGeo.center();
  const body = new THREE.Mesh(bodyGeo, paint);
  body.position.y = 0.54; // bawah bodi ~0,18 di atas tanah
  body.castShadow = true;
  car.add(body);
  // Kap mesin (scoop kecil di atas kap)
  const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.5), paint);
  scoop.position.set(0, 0.56, 0.78);
  scoop.castShadow = true;
  car.add(scoop);
  // Garis kap (2 garis panel tipis di kap, sejajar sumbu mobil)
  for (const x of [-0.18, 0.18]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.55), darkMat);
    hl.position.set(x, 0.60, 0.72);
    car.add(hl);
  }
  // Bumper depan + belakang
  for (const z of [1.18, -1.18]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 0.12), darkMat);
    b.position.set(0, 0.28, z);
    b.castShadow = true;
    car.add(b);
  }
  // Kaca depan (transparan, miring mengikuti kabin)
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.5),
    new THREE.MeshPhysicalMaterial({ color: 0x0a1420, metalness: 0.9, roughness: 0.06, transparent: true, opacity: 0.78, envMapIntensity: 1.4 }),
  );
  glass.position.set(0, 0.74, 0.40);
  glass.rotation.x = -0.93; // miring ke belakang mengikuti slope kabin
  car.add(glass);
  // Lampu depan (emissive) + housing gelap di sekelilingnya + sorot untuk pemain
  const headMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xfff2c0, emissiveIntensity: 2.6 });
  for (const x of [-0.32, 0.32]) {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.06), darkMat);
    housing.position.set(x, 0.52, 1.20);
    car.add(housing);
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.05), headMat);
    h.position.set(x, 0.52, 1.23);
    car.add(h);
  }
  if (isPlayer) {
    const beam = new THREE.SpotLight(0xfff2c0, 60, 42, 0.5, 0.5, 1.2);
    beam.position.set(0, 0.6, 1.2);
    const tgt = new THREE.Object3D();
    tgt.position.set(0, 0, 14);
    car.add(tgt);
    beam.target = tgt;
    car.add(beam);
  }
  // Lampu belakang (strip merah emissive)
  const tail = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.07, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff2222, emissiveIntensity: 2.2 }),
  );
  tail.position.set(0, 0.62, -1.17);
  car.add(tail);
  // Spoiler: sayap belakang + 2 penyangga
  const wing = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.04, 0.28), paint);
  wing.position.set(0, 0.98, -1.08);
  wing.castShadow = true;
  car.add(wing);
  for (const x of [-0.35, 0.35]) {
    const sup = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.06), darkMat);
    sup.position.set(x, 0.86, -1.08);
    car.add(sup);
  }
  // DETAIL-UP (revisi R4, Spesialis: prosedural in-code) — 8 detail baru:
  // Grille depan (di antara lampu)
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.04), darkMat);
  grille.position.set(0, 0.42, 1.22);
  car.add(grille);
  // Splitter depan (sayap bawah depan)
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.04, 0.25), darkMat);
  splitter.position.set(0, 0.16, 1.15);
  splitter.castShadow = true;
  car.add(splitter);
  // Side skirt (kedua sisi bawah)
  for (const x of [-0.55, 0.55]) {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 1.5), darkMat);
    skirt.position.set(x, 0.2, 0);
    car.add(skirt);
  }
  // Spion samping (kedua sisi, dekat kaca depan)
  for (const x of [-0.58, 0.58]) {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.12), darkMat);
    mirror.position.set(x, 0.78, 0.35);
    car.add(mirror);
  }
  // Kaca samping (transparan, kedua sisi kabin)
  const sideGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x0a1420, metalness: 0.9, roughness: 0.06, transparent: true, opacity: 0.78, envMapIntensity: 1.4 });
  for (const x of [-0.56, 0.56]) {
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.35), sideGlassMat);
    sg.position.set(x, 0.78, -0.05);
    sg.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2;
    car.add(sg);
  }
  // Diffuser belakang (bawah)
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.15), darkMat);
  diffuser.position.set(0, 0.18, -1.15);
  car.add(diffuser);
  // Knalpot ganda (belakang)
  for (const x of [-0.25, 0.25]) {
    const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 10), darkMat);
    ex.rotation.x = Math.PI / 2;
    ex.position.set(x, 0.25, -1.22);
    car.add(ex);
  }
  // Antena atap
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.25, 6), darkMat);
  antenna.position.set(0, 1.05, -0.3);
  car.add(antenna);
  // 4 roda (simpan referensi untuk animasi putar)
  const wheels = [];
  for (const [x, z] of [[-0.52, 0.78], [0.52, 0.78], [-0.52, -0.78], [0.52, -0.78]]) {
    const w = makeWheel();
    w.position.set(x, WHEEL_R, z);
    car.add(w);
    wheels.push(w);
  }
  return { group: car, wheels };
}
function buildProceduralCars() {
  karts = ROSTER.map((r) => {
    const { group, wheels } = buildProceduralCar(r.color, !!r.player);
    scene.add(group);
    // api nitro
    const flame = makeFlame();
    group.add(flame);
    // tag posisi melayang
    const { tex, cv } = tagTexture('P6', '#22242c');
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    tag.scale.set(1.2, 0.9, 1);
    tag.position.set(0, 2.2, 0);
    group.add(tag);
    return {
      ...r, mesh: group, flame, tag, tagCv: cv, tagTex: tex, tagText: '', wheels,
      pos: new THREE.Vector3(), heading: 0, speed: 0,
      sIdx: 0, lap: 0, progress: 0, offTrack: false,
      aiSpeed: 27 + Math.random() * 5, lat: (Math.random() - 0.5) * 5,
      finished: false, finishTime: 0, nitro: 100, boosting: false, points: 0,
    };
  });
}
function updateTag(k) {
  const p = rankOf(k);
  const text = `P${p}`;
  if (k.tagText === text) return;
  k.tagText = text;
  const cx = k.tagCv.getContext('2d');
  cx.clearRect(0, 0, 128, 96);
  cx.fillStyle = p === 1 ? '#b8860b' : (k.player ? '#c22' : '#22242c');
  cx.beginPath(); cx.roundRect(6, 6, 116, 62, 12); cx.fill();
  cx.strokeStyle = '#ffffff'; cx.lineWidth = 4; cx.stroke();
  cx.fillStyle = '#ffffff'; cx.font = '900 44px Arial'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.fillText(text, 64, 40);
  cx.beginPath(); cx.moveTo(54, 68); cx.lineTo(74, 68); cx.lineTo(64, 90); cx.closePath(); cx.fill();
  k.tagTex.needsUpdate = true;
}
function placeOnTrack(k, sIdx, lat) {
  const { a, tan, nrm } = frameAt(sIdx);
  k.pos.set(a.x + nrm.x * lat, 0, a.z + nrm.z * lat);
  k.heading = Math.atan2(tan.x, tan.z);
  k.sIdx = sIdx;
}
function resetGrid() {
  karts.forEach((k, i) => {
    const slot = NCARS - 1 - i;
    const row = Math.floor(slot / 2), col = slot % 2;
    placeOnTrack(k, N - 8 - row * 5, col === 0 ? -2.4 : 2.4);
    k.speed = 0; k.lap = -1; k.finished = false; k.finishTime = 0; k.nitro = 100; k.boosting = false;
    k.slot = slot;
    k.progress = cum[k.sIdx] - trackLen - slot * 0.5;
  });
}

// ---------- input + state balapan ----------
const keys = {};
addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'KeyR') nextSeriesOrRestart();
});
addEventListener('keyup', (e) => { keys[e.code] = false; });
let phase = 'countdown'; // countdown | racing | seriesDone | championshipDone
let seriesIdx = 0;
let countT = 0;
let raceTime = 0;
const clock = new THREE.Clock();

function nextSeriesOrRestart() {
  if (phase === 'seriesDone') {
    if (seriesIdx < SERIES - 1) {
      seriesIdx++;
      startSeries();
    } else {
      phase = 'championshipDone';
      showChampionship();
    }
  } else if (phase === 'championshipDone') {
    seriesIdx = 0;
    karts.forEach((k) => { k.points = 0; });
    startSeries();
  } else {
    startSeries();
  }
}
function startSeries() {
  resetGrid();
  phase = 'countdown'; countT = 0; raceTime = 0;
  document.getElementById('finish').style.display = 'none';
  document.getElementById('title').style.display = 'block';
  updateHUD();
}
function fmtTime(t) {
  const m = Math.floor(t / 60), s = t - m * 60;
  return `${String(m).padStart(2, '0')}:${s.toFixed(3).padStart(6, '0')}`;
}
function rankOf(k) {
  const order = [...karts].sort((a, b) => b.progress - a.progress);
  return order.indexOf(k) + 1;
}
function rank() { return rankOf(karts[0]); }

// ---------- fisika pemain (arcade) + nitro ----------
function stepPlayer(k, dt) {
  const fwd = (keys['ArrowUp'] || keys['KeyW']) ? 1 : 0;
  const back = (keys['ArrowDown'] || keys['KeyS']) ? 1 : 0;
  const left = (keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0;
  const right = (keys['ArrowRight'] || keys['KeyD']) ? 1 : 0;
  const steer = (left ? 1 : 0) - (right ? 1 : 0);
  const wantNitro = (keys['ShiftLeft'] || keys['ShiftRight']) && k.nitro > 1 && fwd;
  k.boosting = !!wantNitro;
  if (wantNitro) k.nitro = Math.max(0, k.nitro - 30 * dt);
  else k.nitro = Math.min(100, k.nitro + 7 * dt);
  const idx = nearestSample(k.pos);
  const near = pts[idx];
  const off = Math.hypot(k.pos.x - near.x, k.pos.z - near.z) > HALF_W + 0.6;
  k.offTrack = off;
  const maxSpd = off ? 13 : (wantNitro ? 56 : 38);
  if (fwd) k.speed += (wantNitro ? 26 : 15) * dt;
  else if (back) k.speed -= k.speed > 0.5 ? 24 * dt : 8 * dt;
  else k.speed -= Math.sign(k.speed) * Math.min(Math.abs(k.speed), 9 * dt);
  if (off) k.speed -= Math.sign(k.speed) * Math.min(Math.abs(k.speed), 12 * dt);
  k.speed = THREE.MathUtils.clamp(k.speed, -9, maxSpd);
  const spdF = THREE.MathUtils.clamp(Math.abs(k.speed) / 20, 0, 1);
  const drifting = Math.abs(steer) > 0 && spdF > 0.55;
  k.heading += steer * 1.85 * spdF * dt * (k.speed < 0 ? -1 : 1) * (drifting ? 1.25 : 1);
  const fx = Math.sin(k.heading), fz = Math.cos(k.heading);
  k.pos.x += fx * k.speed * dt;
  k.pos.z += fz * k.speed * dt;
  if (drifting && Math.random() < 0.6) spawnPuff(k.pos.x - fx * 1.1, k.pos.z - fz * 1.1, wantNitro);
  if (drifting && Math.random() < 0.25) spawnSparks(k.pos.x - fx * 1.4, 0.25, k.pos.z - fz * 1.4, 6);
  return idx;
}

// ---------- mengemudi otomatis (AI + autodrive) ----------
function stepAuto(k, dt, targetSpeed) {
  const { a, tan, nrm } = frameAt(k.sIdx);
  const stepLen = targetSpeed * dt;
  const ds = Math.round((stepLen / trackLen) * N);
  const next = (k.sIdx + Math.max(1, ds)) % N;
  const f2 = frameAt(next);
  const desired = new THREE.Vector3(
    f2.a.x + f2.nrm.x * k.lat, 0, f2.a.z + f2.nrm.z * k.lat);
  const wantHeading = Math.atan2(f2.tan.x, f2.tan.z);
  let dh = wantHeading - k.heading;
  while (dh > Math.PI) dh -= Math.PI * 2;
  while (dh < -Math.PI) dh += Math.PI * 2;
  k.heading += THREE.MathUtils.clamp(dh, -2.4 * dt, 2.4 * dt);
  k.pos.lerp(desired, Math.min(1, 6 * dt));
  k.pos.y = 0;
  k.speed = targetSpeed;
  return next;
}

// ---------- progres, lap, finis ----------
function updateProgress(k, idx) {
  if (k.finished) return;
  const prev = k.sIdx;
  const d = (idx - prev + N) % N;
  if (d > 60 && d < N - 10) return;
  if (prev > N * 0.85 && idx < N * 0.15) k.lap++;
  if (prev < N * 0.15 && idx > N * 0.85) k.lap--;
  k.sIdx = idx;
  k.progress = Math.max(k.progress,
    k.lap * trackLen + cum[idx] - (k.slot || 0) * 0.5);
  if (k.lap >= LAPS && !k.finished) {
    k.finished = true; k.finishTime = raceTime;
    if (k.player) endSeries();
  }
}
function endSeries() {
  phase = 'seriesDone';
  const order = [...karts].sort((a, b) => b.progress - a.progress);
  order.forEach((k, i) => { k.points += PTS[i]; });
  const pos = rank();
  const el = document.getElementById('finish');
  const lines = order.map((k, i) =>
    `${i + 1}. ${k.player ? 'YOU' : k.name}  —  ${k.points} pts${k.finished ? `  (${k.finishTime.toFixed(1)}s)` : ''}`);
  el.textContent =
    `SERIES ${seriesIdx + 1} DONE — YOU P${pos}\n${lines.join('\n')}\n` +
    (seriesIdx < SERIES - 1 ? 'Press R for Series ' + (seriesIdx + 2) : 'Press R for championship result');
  el.style.display = 'block';
  // Sembunyikan judul HUD supaya tidak menutupi panel hasil
  document.getElementById('title').style.display = 'none';
}
function showChampionship() {
  const order = [...karts].sort((a, b) => b.points - a.points);
  const el = document.getElementById('finish');
  const lines = order.map((k, i) => `${i + 1}. ${k.player ? 'YOU' : k.name}  —  ${k.points} pts`);
  const champ = order[0].player ? 'YOU ARE THE CHAMPION!' : `${order[0].name} wins the championship`;
  el.textContent = `${champ}\n${lines.join('\n')}\nPress R to restart the championship`;
  el.style.display = 'block';
  // Sembunyikan judul HUD supaya tidak menutupi panel hasil
  document.getElementById('title').style.display = 'none';
  // Kembang api: 3 ledakan awal di langit saat panel final muncul
  // (di depan arah pandang — masuk frame atas, di langit di atas gedung,
  // tidak menutupi panel hasil di tengah layar)
  fwTimer = 0.9;
  for (let b = 0; b < 3; b++) {
    const q = fireworkPos();
    spawnFirework(q.x, q.y, q.z);
  }
}

// ---------- tabrakan antar mobil ----------
function collide() {
  for (let i = 0; i < karts.length; i++) for (let j = i + 1; j < karts.length; j++) {
    const a = karts[i], b = karts[j];
    const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z;
    const d = Math.hypot(dx, dz);
    if (d > 0.01 && d < 2.6) {
      const push = (2.6 - d) / 2, nx = dx / d, nz = dz / d;
      a.pos.x -= nx * push; a.pos.z -= nz * push;
      b.pos.x += nx * push; b.pos.z += nz * push;
      a.speed *= 0.92; b.speed *= 0.92;
      if (Math.random() < 0.5 && !shot) spawnSparks((a.pos.x + b.pos.x) / 2, 0.4, (a.pos.z + b.pos.z) / 2, 10);
    }
  }
}

// ---------- HUD ----------
const elLap = document.getElementById('lap');
const elPos = document.getElementById('pos');
const elSeries = document.getElementById('series');
const elTime = document.querySelector('#time .val');
const elSpd = document.getElementById('spd');
const elNitro = document.getElementById('nitroFill');
const elCount = document.getElementById('count');
const elBoard = document.getElementById('board');
const elScore = document.getElementById('score');
const mm = document.getElementById('minimap');
const mmCtx = mm.getContext('2d');
const MM_BOUNDS = { x0: -115, x1: 115, z0: -100, z1: 100 };
function updateHUD() {
  const p = karts[0];
  elLap.textContent = `LAP ${Math.max(1, Math.min(p.lap + 1, LAPS))}/${LAPS}`;
  elPos.textContent = `P${rank()}/${NCARS}`;
  elPos.style.color = rank() === 1 ? '#ffd94a' : '#ffffff';
  elSeries.textContent = `SERIES ${seriesIdx + 1}/${SERIES}`;
  elTime.textContent = fmtTime(raceTime);
  elSpd.innerHTML = `${Math.round(Math.abs(p.speed) * 5.2)} <small>KM/H</small>`;
  elNitro.style.width = `${p.nitro.toFixed(0)}%`;
  elNitro.style.background = p.boosting ? 'linear-gradient(90deg,#ff7a18,#ffd94a)' : 'linear-gradient(90deg, #00c8ff, #7fe7ff)';
  const order = [...karts].sort((a, b) => b.progress - a.progress);
  elBoard.innerHTML = order.map((k, i) =>
    `<div class="row${k.player ? ' me' : ''}"><span>${i + 1}. ${k.player ? 'YOU' : k.name}</span><span>${k.points} pts</span></div>`).join('');
  elScore.textContent = `CHAMPIONSHIP PTS — YOU ${p.points}  ·  LAP ${Math.max(1, Math.min(p.lap + 1, LAPS))}/${LAPS}  ·  ${fmtTime(raceTime)}`;
  karts.forEach(updateTag);
}
function drawMinimap() {
  const W = mm.width, H = mm.height, pad = 12;
  const sx = (W - pad * 2) / (MM_BOUNDS.x1 - MM_BOUNDS.x0);
  const sz = (H - pad * 2) / (MM_BOUNDS.z1 - MM_BOUNDS.z0);
  const s = Math.min(sx, sz);
  const ox = pad + ((W - pad * 2) - (MM_BOUNDS.x1 - MM_BOUNDS.x0) * s) / 2;
  const oy = pad + ((H - pad * 2) - (MM_BOUNDS.z1 - MM_BOUNDS.z0) * s) / 2;
  const X = (x) => ox + (x - MM_BOUNDS.x0) * s;
  const Z = (z) => oy + (z - MM_BOUNDS.z0) * s;
  mmCtx.clearRect(0, 0, W, H);
  mmCtx.beginPath();
  for (let i = 0; i <= N; i += 4) {
    const p = pts[i % N];
    if (i === 0) mmCtx.moveTo(X(p.x), Z(p.z)); else mmCtx.lineTo(X(p.x), Z(p.z));
  }
  mmCtx.closePath();
  mmCtx.strokeStyle = 'rgba(255,255,255,.75)'; mmCtx.lineWidth = 3; mmCtx.stroke();
  for (const k of karts) {
    mmCtx.beginPath();
    mmCtx.arc(X(k.pos.x), Z(k.pos.z), k.player ? 5 : 3.5, 0, Math.PI * 2);
    mmCtx.fillStyle = '#' + k.color.toString(16).padStart(6, '0');
    mmCtx.fill();
    if (k.player) { mmCtx.strokeStyle = '#ffd94a'; mmCtx.lineWidth = 2; mmCtx.stroke(); }
  }
}

// ---------- kamera kejar ----------
const camTarget = new THREE.Vector3(0, 8, 40);
const camLook = new THREE.Vector3();
function updateCamera(dt) {
  const p = karts[0];
  const fx = Math.sin(p.heading), fz = Math.cos(p.heading);
  // R4: kamera khusus shot — closeup (mobil dekat) + env (lingkungan lebar).
  // Harus di sini (tiap frame), karena updateCamera menimpa posisi kamera.
  if (shot === 'closeup') {
    // R4 revisi: kamera 3/4 DEPAN — kap, kaca depan, lampu depan terlihat
    // (upgrade mobil penuh; closeup belakang tidak menunjukkan detail depan).
    // Jarak 5,0/2,5/2,0 supaya SELURUH mobil masuk frame (3,6 terlalu dekat).
    camTarget.set(p.pos.x + fx * 5.0 + fz * 2.5, 2.0, p.pos.z + fz * 5.0 - fx * 2.5);
    camera.position.lerp(camTarget, 1 - Math.exp(-6 * dt));
    camLook.set(p.pos.x, 0.8, p.pos.z);
    camera.lookAt(camLook);
    camera.fov = 50; camera.updateProjectionMatrix();
    return;
  }
  if (shot === 'env' || shot === 'champion') {
    // champion: sudut lebar seperti env (trek + kota + langit) untuk shot final
    camTarget.set(p.pos.x - fx * 26, 24, p.pos.z - fz * 26);
    camera.position.lerp(camTarget, 1 - Math.exp(-6 * dt));
    camLook.set(p.pos.x + fx * 18, 2, p.pos.z + fz * 18);
    camera.lookAt(camLook);
    camera.fov = 55; camera.updateProjectionMatrix();
    return;
  }
  const spdF = THREE.MathUtils.clamp(Math.abs(p.speed) / 38, 0, 1);
  // R4: kamera lebih dekat + rendah — mobil pemain besar dan jelas (kelemahan R3).
  const dist = 6.8 + spdF * 1.5 + (p.boosting ? 1.2 : 0), height = 3.9 + spdF * 0.8;
  camTarget.set(p.pos.x - fx * dist, height, p.pos.z - fz * dist);
  const k = 1 - Math.exp(-4.5 * dt);
  camera.position.lerp(camTarget, k);
  camLook.set(p.pos.x + fx * 9, 1.2, p.pos.z + fz * 9);
  camera.lookAt(camLook);
  camera.fov = 55 + spdF * 7 + (p.boosting ? 5 : 0);
  camera.updateProjectionMatrix();
}

// ---------- loop utama ----------
let frames = 0;
let fpsEMA = 0;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05) * (window.__timescale || 1);
  if (dt > 0) fpsEMA = fpsEMA === 0 ? 1 / dt : fpsEMA * 0.95 + (1 / dt) * 0.05;
  if (phase === 'countdown') {
    countT += dt;
    const n = 3 - Math.floor(countT / 0.8);
    elCount.textContent = countT < 2.4 ? String(Math.max(1, n)) : 'GO!';
    elCount.style.display = 'block';
    if (countT >= 2.9) { phase = 'racing'; elCount.style.display = 'none'; }
  } else if (phase === 'racing') {
    raceTime += dt;
    let idx;
    if (window.__autodrive) {
      const p = karts[0];
      const boost = (keys['ShiftLeft'] || keys['ShiftRight']) && p.nitro > 1;
      p.boosting = !!boost;
      if (boost) p.nitro = Math.max(0, p.nitro - 30 * dt);
      else p.nitro = Math.min(100, p.nitro + 7 * dt);
      idx = stepAuto(p, dt, boost ? 52 : 32);
    } else {
      idx = stepPlayer(karts[0], dt);
    }
    if (shot === 'boost') { karts[0].boosting = true; karts[0].nitro = 100; }
    updateProgress(karts[0], idx);
    for (let i = 1; i < karts.length; i++) {
      const ai = karts[i];
      const gap = karts[0].progress - ai.progress;
      const spd = ai.aiSpeed + THREE.MathUtils.clamp(gap * 0.02, -2.5, 2.5);
      // AI nge-boost di lurusan saat tertinggal (api kelihatan)
      ai.boosting = gap > 30 && Math.random() < 0.3;
      const ni = stepAuto(ai, dt, ai.boosting ? spd * 1.35 : spd);
      updateProgress(ai, ni);
    }
    collide();
    updateHUD();
  }
  for (const k of karts) {
    k.mesh.position.copy(k.pos);
    k.mesh.rotation.y = k.heading;
    // R4: roda berputar sesuai kecepatan (animasi roda)
    const spin = (k.speed * dt) / WHEEL_R;
    for (const w of k.wheels) w.rotation.x += spin;
    // R4: speed trails di belakang mobil pemain saat nitro
    if (k.player && k.boosting && phase === 'racing' && Math.random() < 0.7) {
      const bx = k.pos.x - Math.sin(k.heading) * 1.6 + (Math.random() - 0.5) * 1.2;
      const bz = k.pos.z - Math.cos(k.heading) * 1.6 + (Math.random() - 0.5) * 1.2;
      spawnStreak(bx, bz, k.heading);
    }
    k.tag.visible = (rankOf(k) <= 3 || k.player === true) && k.pos.distanceTo(karts[0].pos) < 34;
    k.flame.visible = k.boosting && phase === 'racing';
    if (k.flame.visible) {
      const f = 0.85 + Math.random() * 0.4;
      k.flame.scale.set(f, f, 0.8 + Math.random() * 0.5);
    }
  }
  drawMinimap();
  updatePuffs(dt);
  updateSparks(dt);
  updateFireworks(dt);
  fireworksTick(dt);
  updateStreaks(dt);
  updateCamera(dt);
  updateMoon();
  renderer.render(scene, camera);
  frames++;
  if (frames === 60) {
    window.__fps = Math.round(fpsEMA * 10) / 10;
    window.__renderInfo = { triangles: renderer.info.render.triangles, calls: renderer.info.render.calls };
  }
  if (shot && frames === 2) window.__shotReady = true;
}

// ---------- staging foto ----------
function stageShot() {
  phase = 'racing';
  elCount.style.display = 'none';
  document.getElementById('hint').style.display = 'none';
  const P = karts[0];
  if (shot === 'champion') {
    // Mode uji kembang api: panel final + ledakan di langit (bukan shot submit)
    placeOnTrack(P, straightIdx, 0);
    placeOnTrack(karts[1], straightIdx + 16, 2.0);
    placeOnTrack(karts[2], straightIdx + 30, -1.6);
    placeOnTrack(karts[3], straightIdx - 18, 1.8);
    placeOnTrack(karts[4], straightIdx + 48, 0.5);
    placeOnTrack(karts[5], straightIdx - 36, -2.0);
    karts[0].points = 75; karts[1].points = 55; karts[2].points = 43;
    karts[3].points = 36; karts[4].points = 30; karts[5].points = 24;
    for (const k of karts) { k.mesh.position.copy(k.pos); k.mesh.rotation.y = k.heading; }
    phase = 'championshipDone';
    showChampionship();
    // Kembangkan burst awal 0,6 dtk supaya di screenshot sudah mekar lebar
    // (bukan titik kecil di tepi atas) — terlihat jelas sebagai kembang api
    updateFireworks(0.6);
    updateHUD();
    updateCamera(1);
    updateCamera(1);
    return;
  }
  if (shot === 'start') {
    resetGrid();
  } else if (shot === 'corner') {
    placeOnTrack(P, cornerIdx, -2.5);
    placeOnTrack(karts[1], cornerIdx - 14, 2.0);
    placeOnTrack(karts[2], cornerIdx + 10, 1.0);
    placeOnTrack(karts[3], cornerIdx + 26, -2.0);
    placeOnTrack(karts[4], cornerIdx - 30, -1.0);
    placeOnTrack(karts[5], cornerIdx + 44, 2.4);
  } else if (shot === 'overtake') {
    placeOnTrack(P, straightIdx, -2.2);
    placeOnTrack(karts[1], straightIdx + 10, 1.6);
    placeOnTrack(karts[2], straightIdx + 24, -1.4);
    placeOnTrack(karts[3], straightIdx - 22, 2.2);
    placeOnTrack(karts[4], straightIdx + 42, 0.5);
    placeOnTrack(karts[5], straightIdx - 45, -2.6);
  } else if (shot === 'boost') {
    // R4 revisi (a): pemain di DEPAN (P1) — sudah menyalip, nitro aktif.
    // (Pre-sim saja tidak mengubah peringkat karena semua mobil ikut maju.)
    placeOnTrack(P, straightIdx + 120, 0);
    P.nitro = 100; P.boosting = true;
    placeOnTrack(karts[1], straightIdx + 22, 2.0);
    placeOnTrack(karts[2], straightIdx + 38, -1.8);
    placeOnTrack(karts[3], straightIdx + 56, 1.2);
    placeOnTrack(karts[4], straightIdx + 74, -0.6);
    placeOnTrack(karts[5], straightIdx + 92, 2.4);
  } else if (shot === 'closeup') {
    // R4: mobil dari dekat — pemain di lurusan, kamera dekat (diatur di bawah)
    placeOnTrack(P, straightIdx, 0);
    placeOnTrack(karts[1], straightIdx + 18, 2.2);
    placeOnTrack(karts[2], straightIdx + 34, -1.8);
    placeOnTrack(karts[3], straightIdx - 20, 1.5);
    placeOnTrack(karts[4], straightIdx + 52, 0.5);
    placeOnTrack(karts[5], straightIdx - 38, -2.2);
  } else if (shot === 'env') {
    // R4: pemandangan lingkungan sirkuit — kamera tinggi/lebar (diatur di bawah)
    placeOnTrack(P, straightIdx, 0);
    placeOnTrack(karts[1], straightIdx + 16, 2.0);
    placeOnTrack(karts[2], straightIdx + 30, -1.6);
    placeOnTrack(karts[3], straightIdx - 18, 1.8);
    placeOnTrack(karts[4], straightIdx + 48, 0.5);
    placeOnTrack(karts[5], straightIdx - 36, -2.0);
  }
  // R4 revisi (a): staging bervariasi antar shot — jangan semua di ~1,7 dtk P6/6.
  // closeup 60 frame (~1,2 dtk, baru start), corner 180 (~3,2 dtk, di tikungan),
  // env 90 (~1,7 dtk), boost 300 (~5,2 dtk, pemain sudah maju, posisi berubah).
  const preFrames = shot === 'closeup' ? 60 : shot === 'corner' ? 180 : shot === 'boost' ? 300 : 90;
  for (let s = 0; s < preFrames; s++) {
    const dt = 1 / 60;
    raceTime += dt;
    for (let i = 0; i < karts.length; i++) {
      const k = karts[i];
      const spd = i === 0 ? (shot === 'boost' ? 52 : 32) : k.aiSpeed;
      if (i === 0 && shot === 'boost') k.boosting = true;
      const ni = stepAuto(k, dt, spd);
      updateProgress(k, ni);
    }
    collide();
  }
  // bersihkan percikan/asap dari pra-simulasi grid
  for (let i = 0; i < SPARK_N; i++) sparkLife[i] = 0;
  for (const p of puffs) p.life = 0;
  if (shot === 'corner') {
    // asap drift + percikan di hairpin
    for (let i = 0; i < 6; i++) spawnPuff(P.pos.x - Math.sin(P.heading) * 1.5, P.pos.z - Math.cos(P.heading) * 1.5, true);
    spawnSparks(P.pos.x, 0.3, P.pos.z, 14);
  }
  updateHUD();
  for (const k of karts) { k.mesh.position.copy(k.pos); k.mesh.rotation.y = k.heading; }
  updateCamera(1);
  updateCamera(1);
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// ---------- init (muat aset async) ----------
async function init() {
  const loader = new RGBELoader();
  try {
    const tex = await loader.loadAsync('./assets/clarens_night_01_1k.hdr');
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(tex).texture;
    scene.environmentIntensity = 0.55;
    tex.dispose(); pmrem.dispose();
  } catch (e) { console.warn('HDRI failed, continuing without env map', e); }
  try {
    const tex = await new THREE.TextureLoader().loadAsync('./assets/aerial_asphalt_01_diff_1k.jpg');
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    asphaltMat.map = tex;
    asphaltMat.color.setHex(0x8f96ad);
    asphaltMat.needsUpdate = true;
  } catch (e) { console.warn('asphalt texture failed', e); }

  // Mobil R4: prosedural detail (in-code) — ganti GLB Kenney untuk mobil.
  // GLB Kenney tetap dipakai untuk lingkungan (tribun, lampu, pits).
  buildProceduralCars();

  // Properti Kenney
  try {
    const stand = await loadGLB('./assets/grandStand.glb');
    placeProp(stand, 120, HALF_W + 13, 8);
    const stand2 = stand.clone();
    placeProp(stand2, cornerIdx + 40, -(HALF_W + 14), 7);
    const covered = await loadGLB('./assets/grandStandCovered.glb');
    placeProp(covered, 480, HALF_W + 14, 8);
  } catch (e) { console.warn('grandstand failed', e); }
  try {
    const post = await loadGLB('./assets/lightPostModern.glb');
    for (let i = 0; i < N; i += 45) {
      const side = (i / 45) % 2 === 0 ? 1 : -1;
      const p = post.clone();
      placeProp(p, i, side * (HALF_W + 3.4), 5);
    }
  } catch (e) { console.warn('light posts failed', e); }
  try {
    const pits = await loadGLB('./assets/pitsGarage.glb');
    placeProp(pits, 30, -(HALF_W + 12), 4);
  } catch (e) { console.warn('pits garage failed', e); }

  resetGrid();
  updateHUD();
  if (shot) stageShot();
  animate();
}
init();

// hook debug (hanya untuk probe)
window.__dbg = () => ({ phase, series: seriesIdx + 1, raceTime: +raceTime.toFixed(1),
  fps: window.__fps || null, render: window.__renderInfo || null,
  karts: karts.map((k) => ({ name: k.name, rank: rankOf(k), lap: k.lap, speed: +k.speed.toFixed(1),
    nitro: +k.nitro.toFixed(0), finished: k.finished, points: k.points, progress: Math.round(k.progress) })) });
