// VELOCITY 3D — NEON CIRCUIT, R3 parallel attempt (Three.js, Kenney models)
// Night neon city circuit. 3 series x 3 laps, 6 race cars, 5 AI rivals.
// Controls: WASD/arrows drive, SHIFT nitro, R restart series.
// Shot staging: ?shot=start|corner|overtake|boost
// PREVIEW ONLY — not a contest entry. No bundle, no submit, no git push.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

// ---------------------------------------------------------------- config
const TRACK_HALF_W = 7;
const KART_COUNT = 6;
const TOTAL_LAPS = 3;
const TOTAL_SERIES = 3;
const POINTS = [25, 18, 15, 12, 10, 8];
const CAR_SCALE = 1.7;      // Kenney race car is 1.35 long -> ~2.3 at this scale
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot') || null;

// ---------------------------------------------------------------- renderer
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

// ---------------------------------------------------------------- lights (night)
const moon = new THREE.DirectionalLight(0x9db8ff, 0.7);
moon.position.set(140, 190, 70);
moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048);
moon.shadow.camera.left = -190; moon.shadow.camera.right = 190;
moon.shadow.camera.top = 190; moon.shadow.camera.bottom = -190;
moon.shadow.camera.far = 520;
moon.shadow.bias = -0.0004;
scene.add(moon);
scene.add(new THREE.HemisphereLight(0x24365e, 0x0a0c12, 0.55));

// ---------------------------------------------------------------- track curve
const ctrl = [
  [0, -78], [58, -72], [98, -40], [92, 8], [56, 26], [62, 68],
  [12, 86], [-48, 70], [-74, 28], [-100, -6], [-72, -48], [-36, -66],
].map(([x, z]) => new THREE.Vector3(x, 0, z));
const curve = new THREE.CatmullRomCurve3(ctrl, true, 'centripetal');
const SAMPLES = 800;
const pts = curve.getSpacedPoints(SAMPLES);
const trackLen = curve.getLength();
const cum = [0];
for (let i = 1; i <= SAMPLES; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));

function frameAt(i) {
  const a = pts[((i % SAMPLES) + SAMPLES) % SAMPLES];
  const b = pts[(((i + 1) % SAMPLES) + SAMPLES) % SAMPLES];
  const c = pts[(((i - 1) % SAMPLES) + SAMPLES) % SAMPLES];
  const tan = new THREE.Vector3().subVectors(b, c).setY(0).normalize();
  const nrm = new THREE.Vector3(-tan.z, 0, tan.x);
  return { a, tan, nrm };
}
function nearestSample(p) {
  let best = 0, bd = Infinity;
  for (let i = 0; i < SAMPLES; i++) {
    const dx = pts[i].x - p.x, dz = pts[i].z - p.z, d = dx * dx + dz * dz;
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}
let cornerIdx = 0, maxTurn = 0;
for (let i = 0; i < SAMPLES; i += 4) {
  const t0 = frameAt(i).tan, t1 = frameAt(i + 12).tan;
  const ang = Math.acos(THREE.MathUtils.clamp(t0.dot(t1), -1, 1));
  if (ang > maxTurn) { maxTurn = ang; cornerIdx = i; }
}
let straightIdx = 0, minTurn = Infinity;
for (let i = 0; i < SAMPLES; i += 4) {
  const t0 = frameAt(i).tan, t1 = frameAt(i + 12).tan;
  const ang = Math.acos(THREE.MathUtils.clamp(t0.dot(t1), -1, 1));
  if (ang < minTurn) { minTurn = ang; straightIdx = i; }
}

// ---------------------------------------------------------------- ground (dark city ground)
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(360, 48),
  new THREE.MeshStandardMaterial({ color: 0x0b1020, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.08; ground.receiveShadow = true;
scene.add(ground);

// ---------------------------------------------------------------- asphalt ribbon
function ribbonGeo(width, y, vertexColors = null) {
  const pos = [], col = [], idx = [], uv = [];
  const hw = width / 2;
  for (let i = 0; i <= SAMPLES; i++) {
    const { a, nrm } = frameAt(i);
    pos.push(a.x - nrm.x * hw, y, a.z - nrm.z * hw, a.x + nrm.x * hw, y, a.z + nrm.z * hw);
    uv.push(0, cum[i] / 8, 1, cum[i] / 8);
    const c = vertexColors ? vertexColors(i) : [1, 1, 1];
    col.push(c[0], c[1], c[2], c[0], c[1], c[2]);
    if (i < SAMPLES) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const asphaltMat = new THREE.MeshStandardMaterial({
  color: 0x4a5168, roughness: 0.45, metalness: 0.35, envMapIntensity: 0.9,
});
const asphaltMesh = new THREE.Mesh(ribbonGeo(TRACK_HALF_W * 2, 0.0), asphaltMat);
asphaltMesh.receiveShadow = true;
scene.add(asphaltMesh);
// red-white kerbs
const RED = [0.85, 0.18, 0.14], WHITE = [0.96, 0.94, 0.88];
function kerbColor(i) { return (Math.floor(i / 6) % 2 === 0) ? RED : WHITE; }
function kerbStrip(side, y) {
  const pos = [], col = [], idx = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const { a, nrm } = frameAt(i);
    const o0 = side * TRACK_HALF_W, o1 = side * (TRACK_HALF_W + 1.5);
    pos.push(a.x + nrm.x * o0, y, a.z + nrm.z * o0, a.x + nrm.x * o1, y, a.z + nrm.z * o1);
    const c = kerbColor(i);
    col.push(c[0], c[1], c[2], c[0], c[1], c[2]);
    if (i < SAMPLES) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
  m.receiveShadow = true; return m;
}
scene.add(kerbStrip(-1, 0.04));
scene.add(kerbStrip(1, 0.04));
// neon edge strips (cyan / magenta) — the neon identity, readable at night
function neonStrip(side, y, colorHex) {
  const pos = [], idx = [];
  const off = side * (TRACK_HALF_W - 0.35);
  for (let i = 0; i <= SAMPLES; i++) {
    const { a, nrm } = frameAt(i);
    pos.push(a.x + nrm.x * (off - 0.18), y, a.z + nrm.z * (off - 0.18),
             a.x + nrm.x * (off + 0.18), y, a.z + nrm.z * (off + 0.18));
    if (i < SAMPLES) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({
    color: 0x000000, emissive: colorHex, emissiveIntensity: 2.4, roughness: 0.4,
  }));
}
scene.add(neonStrip(-1, 0.05, 0x00d5ff));
scene.add(neonStrip(1, 0.05, 0xff2ea6));
// dashed centre line
{
  const pos = [], idx = [];
  for (let i = 0; i < SAMPLES; i += 12) {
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
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xd8d4c2, roughness: 0.8, emissive: 0x555544, emissiveIntensity: 0.4 }));
  m.receiveShadow = true; scene.add(m);
}
// start line (checkered)
{
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 16;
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
  const hw = TRACK_HALF_W;
  const g2 = new THREE.BufferGeometry();
  g2.setAttribute('position', new THREE.Float32BufferAttribute([
    b.x - f0.nrm.x * hw, 0.06, b.z - f0.nrm.z * hw,
    b.x + f0.nrm.x * hw, 0.06, b.z + f0.nrm.z * hw,
    f.x - f0.nrm.x * hw, 0.06, f.z - f0.nrm.z * hw,
    f.x + f0.nrm.x * hw, 0.06, f.z + f0.nrm.z * hw,
  ], 3));
  g2.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2));
  g2.setIndex([0, 1, 2, 1, 3, 2]);
  g2.computeVertexNormals();
  const m = new THREE.Mesh(g2, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
  m.receiveShadow = true; scene.add(m);
}

// ---------------------------------------------------------------- stars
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

// ---------------------------------------------------------------- canvas texture helpers
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
// building windows texture (emissive): dark facade, random lit windows
function windowsTexture(baseColor, litRatio) {
  return canvasTex(128, 256, (cx, w, h) => {
    cx.fillStyle = baseColor; cx.fillRect(0, 0, w, h);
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

// ---------------------------------------------------------------- props: city buildings (no empty quadrants)
{
  const winMats = windowTexes.map((t) => new THREE.MeshStandardMaterial({
    color: 0x11182a, roughness: 0.9, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.9,
  }));
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x0a0f1e, roughness: 0.9 });
  const neonCols = [0x00d5ff, 0xff2ea6, 0xffd94a, 0x7dffce];
  let placed = 0, guard = 0;
  while (placed < 30 && guard++ < 600) {
    const x = (Math.random() - 0.5) * 520, z = (Math.random() - 0.5) * 420;
    const p = new THREE.Vector3(x, 0, z);
    const near = pts[nearestSample(p)];
    if (Math.hypot(p.x - near.x, p.z - near.z) < TRACK_HALF_W + 16) continue;
    const w = 7 + Math.random() * 8, d = 7 + Math.random() * 8, h = 7 + Math.random() * 22;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), winMats[placed % winMats.length]);
    b.position.set(x, h / 2 - 0.05, z);
    b.castShadow = false; b.receiveShadow = true;
    scene.add(b);
    // neon roof edge
    if (Math.random() < 0.6) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.28, d + 0.2),
        new THREE.MeshStandardMaterial({ color: 0x000000, emissive: neonCols[placed % neonCols.length], emissiveIntensity: 2.2 }));
      strip.position.set(x, h + 0.1, z);
      scene.add(strip);
    }
    placed++;
  }
}

// ---------------------------------------------------------------- props: trees, tires, fences (from preview, night-tinted)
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
function scatterTrees(n, minDist, scaleMin, scaleMax, cluster = null) {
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
    if (Math.hypot(p.x - near.x, p.z - near.z) < TRACK_HALF_W + minDist) continue;
    const t = makeTree(scaleMin + Math.random() * (scaleMax - scaleMin));
    t.position.set(x, 0, z); t.rotation.y = Math.random() * Math.PI * 2;
    scene.add(t); placed++;
  }
}
scatterTrees(36, 5, 1.0, 1.9);
{
  const { a } = frameAt(cornerIdx + 26);
  scatterTrees(5, 2, 1.6, 2.2, [a.x, a.z, 26]);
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
  const i = Math.floor((k / 12) * SAMPLES + Math.random() * 20);
  const { a, nrm } = frameAt(i);
  const side = Math.random() > 0.5 ? 1 : -1;
  tireStack(a.x + nrm.x * side * (TRACK_HALF_W + 3.4), a.z + nrm.z * side * (TRACK_HALF_W + 3.4), 2 + Math.floor(Math.random() * 2));
}
function fenceArc(i0, i1, side) {
  const postGeo = new THREE.BoxGeometry(0.12, 1.15, 0.12);
  const postMat = new THREE.MeshStandardMaterial({ color: 0x9aa2b5, roughness: 0.8 });
  const posts = [];
  for (let i = i0; i <= i1; i += 3) {
    const { a, nrm } = frameAt(i);
    posts.push([a.x + nrm.x * side * (TRACK_HALF_W + 2.2), a.z + nrm.z * side * (TRACK_HALF_W + 2.2)]);
  }
  const inst = new THREE.InstancedMesh(postGeo, postMat, posts.length);
  const m4 = new THREE.Matrix4();
  posts.forEach(([x, z], j) => { m4.makeTranslation(x, 0.57, z); inst.setMatrixAt(j, m4); });
  inst.castShadow = true; scene.add(inst);
  for (const h of [0.55, 1.05]) {
    const pos = [], idx = [];
    for (let i = i0; i <= i1; i++) {
      const { a, nrm } = frameAt(i);
      const x = a.x + nrm.x * side * (TRACK_HALF_W + 2.2), z = a.z + nrm.z * side * (TRACK_HALF_W + 2.2);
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

// ---------------------------------------------------------------- billboards (procedural, VELOCITY NEON CIRCUIT)
function billboardTexture(main, sub, accent) {
  return canvasTex(512, 192, (cx, w, h) => {
    const grd = cx.createLinearGradient(0, 0, w, 0);
    grd.addColorStop(0, '#0a1030'); grd.addColorStop(0.5, '#141b4a'); grd.addColorStop(1, '#0a1030');
    cx.fillStyle = grd; cx.fillRect(0, 0, w, h);
    cx.strokeStyle = accent; cx.lineWidth = 6; cx.strokeRect(4, 4, w - 8, h - 8);
    cx.fillStyle = '#ffffff'; cx.font = '900 64px Arial'; cx.textAlign = 'center';
    cx.fillText(main, w / 2, 92);
    cx.fillStyle = accent; cx.font = '900 44px Arial';
    cx.fillText(sub, w / 2, 152);
  });
}
function makeBillboard(x, z, rotY, w = 16, h = 6, main = 'VELOCITY', sub = 'NEON CIRCUIT', accent = '#00d5ff') {
  const g = new THREE.Group();
  const tex = billboardTexture(main, sub, accent);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.1, roughness: 0.5 }));
  panel.position.y = h / 2 + 2.4; g.add(panel);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, h + 0.6, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x11131a, roughness: 0.7 }));
  frame.position.set(0, h / 2 + 2.4, -0.2); g.add(frame);
  for (const sx of [-w / 2 + 1, w / 2 - 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.6, 0.5),
      new THREE.MeshStandardMaterial({ color: 0x2a2f3a, roughness: 0.8 }));
    post.position.set(sx, 1.3, 0); g.add(post);
  }
  g.position.set(x, 0, z); g.rotation.y = rotY;
  scene.add(g);
  return g;
}
{
  // big billboard on the main straight (faces the track)
  const { a, tan, nrm } = frameAt(120);
  const bx = a.x + nrm.x * (TRACK_HALF_W + 16), bz = a.z + nrm.z * (TRACK_HALF_W + 16);
  makeBillboard(bx, bz, Math.atan2(tan.x, tan.z) + Math.PI, 20, 7.5, 'VELOCITY', 'NEON CIRCUIT', '#00d5ff');
  // second billboard near the hairpin (magenta)
  const c = frameAt(cornerIdx + 60);
  makeBillboard(c.a.x + c.nrm.x * (TRACK_HALF_W + 15), c.a.z + c.nrm.z * (TRACK_HALF_W + 15),
    Math.atan2(c.tan.x, c.tan.z) + Math.PI, 14, 5.5, 'NITRO', 'BOOST ZONE', '#ff2ea6');
}

// ---------------------------------------------------------------- GLB props (Kenney) — loaded in init()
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

// ---------------------------------------------------------------- smoke puffs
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
// sparks (small orange points burst)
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

// ---------------------------------------------------------------- race cars (Kenney GLB, tinted per kart)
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
    cone.rotateX(-Math.PI / 2); // apex points -Z (backward)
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
function buildCars(carScene) {
  // Kenney model: forward = +Z, origin at a corner; recenter to its bbox center.
  const box = new THREE.Box3().setFromObject(carScene);
  const c = new THREE.Vector3(); box.getCenter(c);
  karts = ROSTER.map((r) => {
    const inner = carScene.clone();
    // tint the body material (named 'red' in raceCarRed.glb)
    inner.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const replaced = mats.map((m) => {
        if (m && m.name === 'red') {
          const nm = m.clone();
          nm.color.setHex(r.color);
          nm.metalness = 0.45; nm.roughness = 0.3; nm.envMapIntensity = 1.1;
          return nm;
        }
        return m;
      });
      o.material = Array.isArray(o.material) ? replaced : replaced[0];
    });
    const wrap = new THREE.Group();
    inner.position.set(-c.x, -box.min.y + 0.02, -c.z);
    wrap.add(inner);
    wrap.scale.setScalar(CAR_SCALE);
    scene.add(wrap);
    // nitro flames
    const flame = makeFlame();
    wrap.add(flame);
    // floating position tag
    const { tex, cv } = tagTexture('P6', '#22242c');
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    tag.scale.set(1.2, 0.9, 1);
    tag.position.set(0, 2.2, 0);
    wrap.add(tag);
    return {
      ...r, mesh: wrap, flame, tag, tagCv: cv, tagTex: tex, tagText: '',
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
    const slot = KART_COUNT - 1 - i;
    const row = Math.floor(slot / 2), col = slot % 2;
    placeOnTrack(k, SAMPLES - 8 - row * 5, col === 0 ? -2.4 : 2.4);
    k.speed = 0; k.lap = -1; k.finished = false; k.finishTime = 0; k.nitro = 100; k.boosting = false;
    k.slot = slot;
    k.progress = cum[k.sIdx] - trackLen - slot * 0.5;
  });
}

// ---------------------------------------------------------------- input + state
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
    if (seriesIdx < TOTAL_SERIES - 1) {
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

// player physics (arcade) + nitro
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
  const off = Math.hypot(k.pos.x - near.x, k.pos.z - near.z) > TRACK_HALF_W + 0.6;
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
function stepAuto(k, dt, targetSpeed) {
  const { a, tan, nrm } = frameAt(k.sIdx);
  const stepLen = targetSpeed * dt;
  const ds = Math.round((stepLen / trackLen) * SAMPLES);
  const next = (k.sIdx + Math.max(1, ds)) % SAMPLES;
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
function updateProgress(k, idx) {
  if (k.finished) return;
  const prev = k.sIdx;
  const d = (idx - prev + SAMPLES) % SAMPLES;
  if (d > 60 && d < SAMPLES - 10) return;
  if (prev > SAMPLES * 0.85 && idx < SAMPLES * 0.15) k.lap++;
  if (prev < SAMPLES * 0.15 && idx > SAMPLES * 0.85) k.lap--;
  k.sIdx = idx;
  k.progress = Math.max(k.progress,
    k.lap * trackLen + cum[idx] - (k.slot || 0) * 0.5);
  if (k.lap >= TOTAL_LAPS && !k.finished) {
    k.finished = true; k.finishTime = raceTime;
    if (k.player) endSeries();
  }
}
function endSeries() {
  phase = 'seriesDone';
  const order = [...karts].sort((a, b) => b.progress - a.progress);
  order.forEach((k, i) => { k.points += POINTS[i]; });
  const pos = rank();
  const el = document.getElementById('finish');
  const lines = order.map((k, i) =>
    `${i + 1}. ${k.player ? 'YOU' : k.name}  —  ${k.points} pts${k.finished ? `  (${k.finishTime.toFixed(1)}s)` : ''}`);
  el.textContent =
    `SERIES ${seriesIdx + 1} DONE — YOU P${pos}\n${lines.join('\n')}\n` +
    (seriesIdx < TOTAL_SERIES - 1 ? 'Press R for Series ' + (seriesIdx + 2) : 'Press R for championship result');
  el.style.display = 'block';
}
function showChampionship() {
  const order = [...karts].sort((a, b) => b.points - a.points);
  const el = document.getElementById('finish');
  const lines = order.map((k, i) => `${i + 1}. ${k.player ? 'YOU' : k.name}  —  ${k.points} pts`);
  const champ = order[0].player ? 'YOU ARE THE CHAMPION!' : `${order[0].name} wins the championship`;
  el.textContent = `${champ}\n${lines.join('\n')}\nPress R to restart the championship`;
  el.style.display = 'block';
}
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
      if (Math.random() < 0.5 && !SHOT) spawnSparks((a.pos.x + b.pos.x) / 2, 0.4, (a.pos.z + b.pos.z) / 2, 10);
    }
  }
}

// ---------------------------------------------------------------- HUD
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
  elLap.textContent = `LAP ${Math.max(1, Math.min(p.lap + 1, TOTAL_LAPS))}/${TOTAL_LAPS}`;
  elPos.textContent = `P${rank()}/${KART_COUNT}`;
  elPos.style.color = rank() === 1 ? '#ffd94a' : '#ffffff';
  elSeries.textContent = `SERIES ${seriesIdx + 1}/${TOTAL_SERIES}`;
  elTime.textContent = fmtTime(raceTime);
  elSpd.innerHTML = `${Math.round(Math.abs(p.speed) * 5.2)} <small>KM/H</small>`;
  elNitro.style.width = `${p.nitro.toFixed(0)}%`;
  elNitro.style.background = p.boosting ? 'linear-gradient(90deg,#ff7a18,#ffd94a)' : 'linear-gradient(90deg, #00c8ff, #7fe7ff)';
  const order = [...karts].sort((a, b) => b.progress - a.progress);
  elBoard.innerHTML = order.map((k, i) =>
    `<div class="row${k.player ? ' me' : ''}"><span>${i + 1}. ${k.player ? 'YOU' : k.name}</span><span>${k.points} pts</span></div>`).join('');
  elScore.textContent = `CHAMPIONSHIP PTS — YOU ${p.points}  ·  LAP ${Math.max(1, Math.min(p.lap + 1, TOTAL_LAPS))}/${TOTAL_LAPS}  ·  ${fmtTime(raceTime)}`;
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
  for (let i = 0; i <= SAMPLES; i += 4) {
    const p = pts[i % SAMPLES];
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

// ---------------------------------------------------------------- camera
const camTarget = new THREE.Vector3(0, 8, 40);
const camLook = new THREE.Vector3();
function updateCamera(dt) {
  const p = karts[0];
  const fx = Math.sin(p.heading), fz = Math.cos(p.heading);
  const spdF = THREE.MathUtils.clamp(Math.abs(p.speed) / 38, 0, 1);
  const dist = 8.5 + spdF * 1.8 + (p.boosting ? 1.5 : 0), height = 4.8 + spdF * 0.9;
  camTarget.set(p.pos.x - fx * dist, height, p.pos.z - fz * dist);
  const k = 1 - Math.exp(-4.5 * dt);
  camera.position.lerp(camTarget, k);
  camLook.set(p.pos.x + fx * 9, 1.2, p.pos.z + fz * 9);
  camera.lookAt(camLook);
  camera.fov = 55 + spdF * 7 + (p.boosting ? 5 : 0);
  camera.updateProjectionMatrix();
}

// ---------------------------------------------------------------- main loop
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
    if (SHOT === 'boost') { karts[0].boosting = true; karts[0].nitro = 100; }
    updateProgress(karts[0], idx);
    for (let i = 1; i < karts.length; i++) {
      const ai = karts[i];
      const gap = karts[0].progress - ai.progress;
      const spd = ai.aiSpeed + THREE.MathUtils.clamp(gap * 0.02, -2.5, 2.5);
      // AI boosts on straights when behind (flames show)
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
  updateCamera(dt);
  renderer.render(scene, camera);
  frames++;
  if (frames === 60) {
    window.__fps = Math.round(fpsEMA * 10) / 10;
    window.__renderInfo = { triangles: renderer.info.render.triangles, calls: renderer.info.render.calls };
  }
  if (SHOT && frames === 2) window.__shotReady = true;
}

// ---------------------------------------------------------------- shot staging
function stageShot() {
  phase = 'racing';
  elCount.style.display = 'none';
  document.getElementById('hint').style.display = 'none';
  const P = karts[0];
  if (SHOT === 'start') {
    resetGrid();
  } else if (SHOT === 'corner') {
    placeOnTrack(P, cornerIdx, -2.5);
    placeOnTrack(karts[1], cornerIdx - 14, 2.0);
    placeOnTrack(karts[2], cornerIdx + 10, 1.0);
    placeOnTrack(karts[3], cornerIdx + 26, -2.0);
    placeOnTrack(karts[4], cornerIdx - 30, -1.0);
    placeOnTrack(karts[5], cornerIdx + 44, 2.4);
  } else if (SHOT === 'overtake') {
    placeOnTrack(P, straightIdx, -2.2);
    placeOnTrack(karts[1], straightIdx + 10, 1.6);
    placeOnTrack(karts[2], straightIdx + 24, -1.4);
    placeOnTrack(karts[3], straightIdx - 22, 2.2);
    placeOnTrack(karts[4], straightIdx + 42, 0.5);
    placeOnTrack(karts[5], straightIdx - 45, -2.6);
  } else if (SHOT === 'boost') {
    placeOnTrack(P, straightIdx, 0);
    P.nitro = 100; P.boosting = true;
    placeOnTrack(karts[1], straightIdx + 22, 2.0);
    placeOnTrack(karts[2], straightIdx + 38, -1.8);
    placeOnTrack(karts[3], straightIdx + 56, 1.2);
    placeOnTrack(karts[4], straightIdx + 74, -0.6);
    placeOnTrack(karts[5], straightIdx + 92, 2.4);
  }
  for (let s = 0; s < 90; s++) {
    const dt = 1 / 60;
    raceTime += dt;
    for (let i = 0; i < karts.length; i++) {
      const k = karts[i];
      const spd = i === 0 ? (SHOT === 'boost' ? 52 : 32) : k.aiSpeed;
      if (i === 0 && SHOT === 'boost') k.boosting = true;
      const ni = stepAuto(k, dt, spd);
      updateProgress(k, ni);
    }
    collide();
  }
  // clear any collision sparks/smoke from the grid pre-sim
  for (let i = 0; i < SPARK_N; i++) sparkLife[i] = 0;
  for (const p of puffs) p.life = 0;
  if (SHOT === 'corner') {
    // drift smoke + sparks at the hairpin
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

// ---------------------------------------------------------------- init (async asset loading)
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

  let carScene = null;
  try {
    carScene = await loadGLB('./assets/raceCarRed.glb');
  } catch (e) { console.error('race car GLB failed', e); }
  if (carScene) buildCars(carScene);
  else {
    // minimal fallback: box cars (keeps the game playable if GLB fails)
    karts = ROSTER.map((r) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 2.4),
        new THREE.MeshStandardMaterial({ color: r.color, roughness: 0.35, metalness: 0.4 }));
      body.position.y = 0.4; body.castShadow = true; g.add(body);
      scene.add(g);
      const { tex, cv } = tagTexture('P6', '#22242c');
      const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
      tag.scale.set(2.6, 1.95, 1); tag.position.set(0, 2.4, 0); g.add(tag);
      return {
        ...r, mesh: g, flame: makeFlame(), tag, tagCv: cv, tagTex: tex, tagText: '',
        pos: new THREE.Vector3(), heading: 0, speed: 0, sIdx: 0, lap: 0, progress: 0,
        offTrack: false, aiSpeed: 27 + Math.random() * 5, lat: (Math.random() - 0.5) * 5,
        finished: false, finishTime: 0, nitro: 100, boosting: false, points: 0,
      };
    });
    karts.forEach((k) => { k.mesh.add(k.flame); });
  }

  // Kenney props
  try {
    const stand = await loadGLB('./assets/grandStand.glb');
    placeProp(stand, 120, TRACK_HALF_W + 13, 8);
    const stand2 = stand.clone();
    placeProp(stand2, cornerIdx + 40, -(TRACK_HALF_W + 14), 7);
    const covered = await loadGLB('./assets/grandStandCovered.glb');
    placeProp(covered, 480, TRACK_HALF_W + 14, 8);
  } catch (e) { console.warn('grandstand failed', e); }
  try {
    const post = await loadGLB('./assets/lightPostModern.glb');
    for (let i = 0; i < SAMPLES; i += 45) {
      const side = (i / 45) % 2 === 0 ? 1 : -1;
      const p = post.clone();
      placeProp(p, i, side * (TRACK_HALF_W + 3.4), 5);
    }
  } catch (e) { console.warn('light posts failed', e); }
  try {
    const pits = await loadGLB('./assets/pitsGarage.glb');
    placeProp(pits, 30, -(TRACK_HALF_W + 12), 4);
  } catch (e) { console.warn('pits garage failed', e); }

  resetGrid();
  updateHUD();
  if (SHOT) stageShot();
  animate();
}
init();

// debug hook (probe only)
window.__dbg = () => ({ phase, series: seriesIdx + 1, raceTime: +raceTime.toFixed(1),
  fps: window.__fps || null, render: window.__renderInfo || null,
  karts: karts.map((k) => ({ name: k.name, rank: rankOf(k), lap: k.lap, speed: +k.speed.toFixed(1),
    nitro: +k.nitro.toFixed(0), finished: k.finished, points: k.points, progress: Math.round(k.progress) })) });
