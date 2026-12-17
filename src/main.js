import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ───────────────────────── Données ─────────────────────────
// Les 41 problèmes du fichier « problème V1 », avec leur type et leur source.
const THEMES = {
  gouvernance: { nom: 'Gouvernance', c: '#ff6b5e' },
  management: { nom: 'Management', c: '#ff9f43' },
  coordination: { nom: 'Coordination', c: '#ffd166' },
  communication: { nom: 'Communication', c: '#7bdff2' },
  finance: { nom: 'Finance', c: '#b388ff' },
  flux: { nom: 'Flux', c: '#5ee6a8' },
  sav: { nom: 'SAV', c: '#f78fb3' },
  stock: { nom: 'Stock', c: '#b8e04a' },
  appro: { nom: 'Approvisionnement', c: '#74b9ff' },
};
const P = (theme, type, src, a, t) => ({ theme, type, src, a, t });
const PROBLEMS = [
  P('gouvernance', 'Avéré', 'R01', 'pontUkDe', 'Aucune intégration après les rachats : chaque société a gardé son organisation, son organigramme et son ERP'),
  P('gouvernance', 'Avéré', 'R02', 'drone', 'Une seule fonction est mutualisée : la finance'),
  P('gouvernance', 'Avéré', 'R03', 'mairieUk', 'Les décisions importantes (investissements, stocks, achats) reviennent au DG de chaque entité'),
  P('gouvernance', 'Potentiel', 'R07', 'mairieDe', 'Des décisions communes difficiles à obtenir : il faudra dépasser « ego et territoire »'),
  P('management', 'Avéré', 'R04', 'mairieFr', 'Objectifs de CA et de rentabilité fixés entité par entité, aucun objectif opérationnel commun'),
  P('management', 'Avéré', 'R05', 'mairieUk', 'Hiérarchies différentes, héritées de chaque rachat'),
  P('management', 'Potentiel', 'R07', 'mairieDe', 'Les DG défendront leur position face aux consultants'),
  P('coordination', 'Avéré', 'R06', 'mairieFr', 'Décisions majoritairement prises pays par pays'),
  P('coordination', 'Avéré', 'R08', 'ferry', 'Les échanges entre sociétés sœurs passent par des bons de commande, comme avec un fournisseur extérieur'),
  P('coordination', 'Avéré', 'R09', 'bouee', 'Un produit échangé a un code différent dans chaque société'),
  P('coordination', 'Avéré', 'R10', 'pontUkFr', 'Presque aucun échange de personnel, sauf la finance et, rarement, le SAV respiratoire'),
  P('coordination', 'Avéré', 'R11', 'liverpool', 'Deux usines de fauteuils (Liverpool ≈ 6 000 unités/an, Metz ≈ 3 000 unités/an) issues de deux sociétés indépendantes'),
  P('coordination', 'Potentiel', 'R11', 'metz', 'Ces deux productions pourraient être rapprochées, mais les produits diffèrent'),
  P('communication', 'Avéré', 'Cas', 'usa', 'Quatre ERP différents'),
  P('communication', 'Avéré', 'R12', 'bouee', 'Références différentes pour un même produit, avec des « loupés »'),
  P('communication', 'Avéré', 'R13', 'metzStock', 'Rupture dans un pays alors que le produit est en stock dans un autre : on rachète en Asie et on attend 3 à 5 mois'),
  P('communication', 'Avéré', 'R14', 'antennes', 'L’approvisionnement communique le mieux, mais « pas parfait »'),
  P('communication', 'Avéré', 'R15', 'pontDeFr', 'Commercial et SAV travaillent chacun pour leur pays, avec la barrière de la langue'),
  P('communication', 'Potentiel', 'R15', 'pontDeFr', 'Les équipes pourraient ne pas voir l’intérêt d’échanger : « pas de besoin ressenti »'),
  P('finance', 'Avéré', 'R04, annexe 3', 'jauge', 'L’actionnaire attend au moins 10 % de croissance et de rentabilité ; l’EBITDA est de 4,5 %'),
  P('finance', 'Avéré', 'R17', 'tempete', 'Coûts externes instables : prix des conteneurs, guerre au Moyen-Orient, carburant'),
  P('finance', 'Potentiel', 'R17', 'tempete', 'Si les coûts de transport montent, ils ne peuvent pas être répercutés sur des prix plafonnés'),
  P('finance', 'Avéré', 'R17', 'marche', 'Prix de vente plafonnés par le remboursement de la sécurité sociale'),
  P('finance', 'Non retenu', 'R16, R18', 'usa', 'Les devises : la DAF demande de ne pas s’y attarder, des couvertures de change existent'),
  P('flux', 'Avéré', 'R19', 'francfort', 'Francfort est surtout un siège, des bureaux et du SAV, avec très peu de logistique : un site hérité'),
  P('flux', 'Potentiel', 'R20', 'hambourg', 'Les implantations ne suivent pas forcément les flux : raisonner « page blanche »'),
  P('sav', 'Avéré', 'R21', 'leedsSav', 'Délais de SAV différents selon les accords de chaque pays ; marge de manœuvre inconnue'),
  P('sav', 'Potentiel', 'R21', 'metzSav', 'Un regroupement du SAV dépend du délai promis : un délai court impose la proximité'),
  P('stock', 'Avéré', 'R22', 'newport', 'Deux entrepôts au Royaume-Uni pour des raisons historiques'),
  P('stock', 'Avéré', 'R23', 'leeds', 'Surfaces non choisies : bâtiments repris tels quels'),
  P('stock', 'Avéré', 'R24', 'sheffield', 'Taux d’occupation non suivi : « c’est variable »'),
  P('stock', 'Avéré', 'R25, R26', 'maastricht', 'Respiratoire stocké à deux endroits : Maastricht et Sheffield'),
  P('stock', 'Potentiel', 'R24, cas', 'reservoir', 'Les surstocks peuvent bloquer de l’argent alors que le groupe a des contraintes de trésorerie'),
  P('stock', 'Avéré', 'R23', 'bucarest', 'Bucarest : 10 000 m², surdimensionné'),
  P('stock', 'Avéré', 'R24', 'hambourg', 'Surstocks ou ruptures, à cause du délai Asie et de l’absence d’engagement client'),
  P('stock', 'Avéré', 'R13, R17', 'routeAsie', 'Délai Asie de 3 à 5 mois entre commande et réception'),
  P('appro', 'Avéré', 'R27', 'asie', 'Environ 100 fournisseurs'),
  P('appro', 'Avéré', 'R28', 'quaiAsie', 'Chaque entité passe plutôt ses propres commandes en Asie'),
  P('appro', 'Potentiel', 'R28', 'quaiAsie', 'Des commandes séparées ne permettent pas de regrouper les volumes'),
  P('appro', 'Potentiel', 'R29', 'asie', 'Dépendance si les fauteuils roulants sont concentrés sur 1 ou 2 fournisseurs référencés'),
  P('appro', 'Avéré', 'R29', 'douane', 'Changer de fournisseur est difficile : règlement MDR, marquage CE, cahiers des charges, remboursement'),
];
const ANCHORS = {
  pontUkDe: [-1, -16], pontUkFr: [-20, 5.5], pontDeFr: [7, 4], drone: [-4, -2], mairieUk: [-26, -14], mairieDe: [21, -15], mairieFr: [-9, 21],
  ferry: [-33, 5], bouee: [-30, 9], liverpool: [-38, -7], metz: [-17, 28], usa: [-63, 5], metzStock: [-3, 28], antennes: [0, -8],
  jauge: [1, 3], tempete: [58, -6], marche: [2, 17], francfort: [13, -24], hambourg: [30, -23], leedsSav: [-33, -19], metzSav: [-17, 17],
  newport: [-15, -9], leeds: [-38, -22], sheffield: [-24, -4.5], maastricht: [19, 10], reservoir: [-58, 10], bucarest: [52, 2],
  routeAsie: [38, 41], asie: [64, 31], quaiAsie: [55, 24], douane: [53, 33],
};
let _s = 20261218; const rnd = () => { _s = _s + 0x6D2B79F5 | 0; let t = Math.imul(_s ^ _s >>> 15, 1 | _s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ERP = { uk: 0xff8a3d, de: 0x9b7bff, fr: 0x35d49a };

// ───────────────────────── Scène ─────────────────────────
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.5;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x3a2f66, 0.0034);
const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 900);
camera.position.set(-30, 210, 260);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI * 0.46; controls.minDistance = 18; controls.maxDistance = 300;
controls.target.set(0, 0, 2); controls.autoRotate = false; controls.autoRotateSpeed = 0.35;

// Ciel en dégradé
const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color(0x0b1030) }, mid: { value: new THREE.Color(0x4b2a6b) }, bot: { value: new THREE.Color(0xff8a5c) } },
  vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bot; varying vec3 p; void main(){ float h = clamp(p.y*1.6+0.08,0.0,1.0); vec3 c = mix(bot, mid, smoothstep(0.0,0.35,h)); c = mix(c, top, smoothstep(0.3,1.0,h)); gl_FragColor = vec4(c,1.0); }',
}));
scene.add(sky);
// Étoiles
{
  const g = new THREE.BufferGeometry(), n = 500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, e = 0.25 + rnd() * 1.2, r = 560; pos[i * 3] = Math.cos(a) * Math.cos(e) * r; pos[i * 3 + 1] = Math.sin(e) * r; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.7, fog: false })));
}
scene.add(new THREE.HemisphereLight(0xa9b8ff, 0x5a3a5c, 1.7));
const sun = new THREE.DirectionalLight(0xffc08c, 3.4);
sun.position.set(-90, 70, 60); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -110, right: 110, top: 90, bottom: -90, near: 10, far: 320 }); sun.shadow.bias = -0.0006;
scene.add(sun);

// ───────────────────────── Outils ─────────────────────────
const M = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.82, metalness: 0.05, flatShading: true }, o));
const glow = (color, k = 2.2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });
const shadow = (m, cast = true, rec = true) => { m.castShadow = cast; m.receiveShadow = rec; return m; };
function box(w, h, d, mat, x = 0, y = 0, z = 0) { const m = shadow(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)); m.position.set(x, y + h / 2, z); return m; }
function label(text, { size = 46, color = '#ffffff', scale = 1, bold = true, bg = null } = {}) {
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  ctx.font = `${bold ? 700 : 500} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  const w = Math.ceil(ctx.measureText(text).width) + 36; cv.width = w; cv.height = size + 30;
  ctx.font = `${bold ? 700 : 500} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  if (bg) { ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(0, 0, w, cv.height, 18); ctx.fill(); }
  ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 8; ctx.fillText(text, w / 2, cv.height / 2 + 2);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, fog: false, color: 0xd9d9d9 }));
  s.scale.set(w / cv.height * 2.2 * scale, 2.2 * scale, 1); s.renderOrder = 10; return s;
}
const pickables = [], siteLabels = [], countryLabels = [], tickers = [];
const site = (obj, nom, info) => { if (!nom) return obj; obj.traverse(o => { if (o.isMesh) { o.userData.site = { nom, info }; pickables.push(o); } }); return obj; };

// ───────────────────────── Mer ─────────────────────────
const seaGeo = new THREE.PlaneGeometry(380, 380, 96, 96); seaGeo.rotateX(-Math.PI / 2);
const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: 0x26439a, roughness: 0.42, metalness: 0.25, flatShading: true }));
sea.position.y = -1.2; sea.receiveShadow = true; scene.add(sea);
{ const far = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshStandardMaterial({ color: 0x26439a, roughness: 0.42, metalness: 0.25 })); far.rotation.x = -Math.PI / 2; far.position.y = -1.55; scene.add(far); }
const seaBase = seaGeo.attributes.position.array.slice();
tickers.push(t => { const p = seaGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = seaBase[i * 3], z = seaBase[i * 3 + 2]; p.setY(i, (Math.sin(x * 0.21 + t * 0.9) * 0.3 + Math.cos(z * 0.17 + t * 0.7) * 0.26) * Math.max(0, 1 - Math.max(Math.abs(x), Math.abs(z)) / 190)); } p.needsUpdate = true; });

// ───────────────────────── Îles ─────────────────────────
function roundedRect(w, d, r) { const s = new THREE.Shape(), x = -w / 2, y = -d / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function island(cx, cz, w, d, { ground = 0x55678f, accent = 0xffffff, nom = null, roads = true, lz = null, ly = 15, ls = 1.5 } = {}) {
  const g = new THREE.Group(); g.position.set(cx, 0, cz);
  const base = shadow(new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRect(w, d, 3), { depth: 3.2, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 2 }), M(ground)), false, true);
  base.rotation.x = -Math.PI / 2; base.position.y = -3.7; g.add(base);
  const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRect(w + 1.4, d + 1.4, 3.4), { depth: 0.5, bevelEnabled: false }), M(0xcdb38a)); rim.rotation.x = -Math.PI / 2; rim.position.y = -2.2; g.add(rim);
  if (roads) {
    const rm = M(0x232a3f, { roughness: 1 });
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(w - 5, 0.06, 1.3), rm), r2 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, d - 5), rm);
    r1.position.y = r2.position.y = 0.04; r1.receiveShadow = r2.receiveShadow = true; g.add(r1, r2);
    const lm = glow(accent, 2.6);
    for (let x = -w / 2 + 4; x <= w / 2 - 4; x += 4) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), lm); l.position.set(x, 1.5, 1.1); g.add(l); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5), M(0x151a2c)); p.position.set(x, 0.75, 1.1); g.add(p); }
    for (let z = -d / 2 + 4; z <= d / 2 - 4; z += 4) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), lm); l.position.set(1.1, 1.5, z); g.add(l); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5), M(0x151a2c)); p.position.set(1.1, 0.75, z); g.add(p); }
  }
  // Liseré lumineux à la couleur de l'ERP
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ExtrudeGeometry(roundedRect(w + 0.2, d + 0.2, 3), { depth: 0.02, bevelEnabled: false })), new THREE.LineBasicMaterial({ color: new THREE.Color(accent).multiplyScalar(1.8) }));
  edge.rotation.x = -Math.PI / 2; edge.position.y = 0.05; g.add(edge);
  if (nom) { const l = label(nom, { size: 54, scale: ls, color: '#ffffff' }); l.position.set(0, ly, lz === null ? -d / 2 + 2 : lz); g.add(l); countryLabels.push(l); }
  scene.add(g); return g;
}
island(-26, -14, 34, 28, { accent: ERP.uk, nom: 'ROYAUME-UNI' });
island(22, -16, 30, 26, { accent: ERP.de, nom: 'ALLEMAGNE' });
island(-8, 22, 30, 22, { accent: ERP.fr, nom: 'FRANCE', lz: 12.5, ly: 5 });
island(49, -1, 18, 15, { accent: ERP.de, nom: 'ROUMANIE', roads: false, ground: 0x46506a });
island(19, 10, 8, 7, { accent: 0x9fb3c8, nom: 'PAYS-BAS', roads: false, ground: 0x4a5670, lz: 5.4, ly: 1.4, ls: 0.85 });
island(-62, 6, 13, 13, { accent: ERP.fr, nom: 'ÉTATS-UNIS', roads: false, ground: 0x4a5a80, lz: 8.5, ly: 3 });
island(62, 30, 20, 16, { accent: 0xffc27a, nom: 'ASIE', roads: false, ground: 0x4d4a5e });
island(1, 3, 6, 6, { accent: 0xb388ff, roads: false, ground: 0x3a3558 });

// ───────────────────────── Bâtiments ─────────────────────────
const smokes = [];
function smokeAt(x, y, z) { for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.45, 7, 5), new THREE.MeshStandardMaterial({ color: 0xd9d4e8, transparent: true, opacity: 0.5, roughness: 1, flatShading: true })); m.userData = { x, y, z, o: i / 6 }; scene.add(m); smokes.push(m); } }
tickers.push(t => smokes.forEach(m => { const k = (t * 0.16 + m.userData.o) % 1; m.position.set(m.userData.x + Math.sin(k * 6 + m.userData.o * 9) * 0.5 + k * 1.6, m.userData.y + k * 5.5, m.userData.z); m.scale.setScalar(0.5 + k * 1.6); m.material.opacity = 0.5 * (1 - k); }));
function factory(x, z, nom, info, { s = 1, rot = 0 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; g.scale.setScalar(s);
  g.add(box(6.4, 2.6, 4.2, M(0xe9d8c4)));
  for (let i = 0; i < 3; i++) { const r = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0, 1.5, 1.1, 4, 1), M(0xc65d4b))); r.scale.set(0.75, 1, 1.42); r.rotation.y = Math.PI / 4; r.position.set(-2.1 + i * 2.1, 3.15, 0); g.add(r); }
  const ch = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 5.2, 8), M(0x8c5a52))); ch.position.set(2.4, 2.6, -1.2); g.add(ch);
  const win = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.5, 0.05), glow(0xffd58a, 1.9)); win.position.set(0, 1.5, 2.13); g.add(win);
  scene.add(g); const w = new THREE.Vector3(2.4 * s, 5.4 * s, -1.2 * s).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot); smokeAt(x + w.x, w.y, z + w.z);
  siteName(nom, x, 7.5 * s + 1, z); return site(g, nom, info);
}
function warehouse(x, z, w, d, nom, info, crates = 6, alert = false) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(box(w, 2.2, d, M(0xf0c24b)));
  const roof = shadow(new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, w, 12, 1, false, 0, Math.PI), M(0xd9a52e))); roof.rotation.z = Math.PI / 2; roof.rotation.y = 0; roof.scale.set(0.34, 1, 1); roof.position.y = 2.2; g.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, 0.05), M(0x3b3f52)); door.position.set(0, 0.75, d / 2 + 0.03); g.add(door);
  const cm = [M(0xe8843c), M(0x4fa3d1), M(0xd95d5d), M(0x7bc47f)];
  for (let i = 0; i < crates; i++) { const c = box(0.9, 0.9, 0.9, cm[i % 4], -w / 2 + 0.8 + (i % 5) * 1.05, Math.floor(i / 5) * 0.92, d / 2 + 1.4 + (Math.floor(i / 15) * 1.05)); g.add(c); }
  if (alert) { const ring = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.08, d + 0.5), glow(0xff4a3d, 2.4)); ring.position.y = 0.06; g.add(ring); tickers.push(t => { ring.visible = Math.sin(t * 5) > -0.2; }); }
  scene.add(g); siteName(nom, x, 5.6, z); return site(g, nom, info);
}
function windowTex(cols, rows) { const cv = document.createElement('canvas'); cv.width = cols * 8; cv.height = rows * 8; const c = cv.getContext('2d'); c.fillStyle = '#0c1020'; c.fillRect(0, 0, cv.width, cv.height); for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { if (rnd() < 0.62) { c.fillStyle = rnd() < 0.8 ? '#ffd9a0' : '#bfe3ff'; c.fillRect(x * 8 + 2, y * 8 + 2, 4, 5); } } const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; }
function tower(x, z, h, nom, info, w = 3) {
  const g = new THREE.Group(); g.position.set(x, 0, z); const tex = windowTex(6, Math.round(h * 1.6));
  g.add(shadow(new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshStandardMaterial({ color: 0x9fd0f5, roughness: 0.4, metalness: 0.3, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.5 })))).position.y = h / 2;
  g.add(box(w + 0.5, 0.3, w + 0.5, M(0x5d6c8c), 0, h, 0)); const an = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2), M(0xcfd8ea)); an.position.y = h + 1.4; g.add(an);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.16), glow(0xff5a4a, 3)); tip.position.y = h + 2.5; g.add(tip); tickers.push(t => { tip.visible = Math.sin(t * 3 + x) > 0; });
  scene.add(g); if (nom) siteName(nom, x, h + 4, z); return nom ? site(g, nom, info) : g;
}
function sav(x, z, nom, info) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(box(2.6, 1.7, 2.6, M(0xf6f4ef))); g.add(box(3, 0.25, 3, M(0xd95d73), 0, 1.7, 0));
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.12, 20), M(0xffffff, { flatShading: false })); dial.rotation.x = Math.PI / 2; dial.position.set(0, 3, 0); g.add(dial);
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.05), M(0x1c2233)); hand.geometry.translate(0, 0.28, 0); hand.position.set(0, 3, 0.09); g.add(hand); tickers.push(t => { hand.rotation.z = -t * 1.6; });
  const q = label('?', { size: 70, color: '#ffd166', scale: 1.1 }); q.position.set(0, 4.6, 0); g.add(q); tickers.push(t => { q.position.y = 4.6 + Math.sin(t * 2 + x) * 0.2; });
  scene.add(g); return site(g, nom, info);
}
function townhall(x, z, accent, nom) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(box(4.6, 2.4, 3.4, M(0xf3ece0))); g.add(box(5.2, 0.35, 4, M(0xd8cdbb), 0, 2.4, 0));
  const roof = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0, 2.9, 1.5, 4), M(0x8794b8))); roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 1, 0.9); roof.position.y = 3.5; g.add(roof);
  for (let i = -1; i <= 1; i++) { const c = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.2, 8), M(0xffffff))); c.position.set(i * 1.5, 1.1, 1.9); g.add(c); }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.4), M(0xdfe6f5)); pole.position.set(0, 6.9, 0); g.add(pole);
  const fg = new THREE.PlaneGeometry(2.4, 1.3, 10, 4), fb = fg.attributes.position.array.slice();
  const flag = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ color: new THREE.Color(accent).multiplyScalar(1.7), side: THREE.DoubleSide })); flag.position.set(1.22, 8.8, 0); g.add(flag);
  tickers.push(t => { const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const fx = fb[i * 3]; p.setZ(i, Math.sin(fx * 2.4 - t * 4 + x) * 0.16 * (fx + 1.2)); } p.needsUpdate = true; });
  // Le directeur général, seul sur son balcon
  const dg = new THREE.Group(); dg.add(shadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.5, 4, 8), M(0xd8433b)))); const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), M(0xf5c518)); head.position.y = 0.62; dg.add(head); dg.position.set(1.6, 3.05, 1.5); g.add(dg);
  scene.add(g); return site(g, nom, 'Hôtel de ville : les décisions importantes reviennent au DG de l’entité');
}
function siteName(nom, x, y, z) { if (!nom) return; const l = label(nom, { size: 34, scale: 0.62, bg: 'rgba(12,16,38,.62)', bold: false }); l.position.set(x, y, z); scene.add(l); siteLabels.push(l); }
// Petites maisons et arbres pour faire une ville
const houseMats = [M(0xe8dcc8), M(0xd9c9b0), M(0xcfd8e6), M(0xe6cfc4)], roofMats = [M(0xb5564a), M(0x6f7fa8), M(0x8a6f5a)];
function filler(cx, cz, w, d, keep, n) {
  let tries = 0, placed = 0;
  while (placed < n && tries++ < 600) {
    const x = cx + (rnd() - 0.5) * (w - 6), z = cz + (rnd() - 0.5) * (d - 6);
    if (keep.some(k => Math.abs(x - k[0]) < k[2] && Math.abs(z - k[1]) < k[2])) continue;
    if (Math.abs(x - cx) < 1.8 || Math.abs(z - cz) < 1.8) continue;
    keep.push([x, z, 1.75]);
    if (rnd() < 0.3) { const tr = new THREE.Group(); tr.add(box(0.22, 0.7, 0.22, M(0x6b4a3a))); const cr = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.7, 6), M(0x3f8f6a))); cr.position.y = 1.5; tr.add(cr); tr.position.set(x, 0, z); scene.add(tr); }
    else { const h = 1 + rnd() * 1.6, ww = 1.3 + rnd() * 0.7; const b = box(ww, h, ww, houseMats[placed % 4], x, 0, z); scene.add(b); const r = shadow(new THREE.Mesh(new THREE.ConeGeometry(ww * 0.82, 0.8, 4), roofMats[placed % 3])); r.rotation.y = Math.PI / 4; r.position.set(x, h + 0.4, z); scene.add(r); if (rnd() < 0.5) { const wl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.04), glow(0xffd58a, 1.8)); wl.position.set(x, h * 0.55, z + ww / 2 + 0.03); scene.add(wl); } }
    placed++;
  }
}

// Royaume-Uni
const keepUk = [[-38, -22, 5.5], [-32, -24, 3], [-33, -19, 3], [-39, -15.5, 4], [-18, -24, 5], [-38, -7, 5], [-15, -9, 5.5], [-24, -4.5, 5], [-26, -14, 4.5]];
factory(-38, -22, 'Leeds', 'Usine de lits médicalisés et SAV · 145 salariés · 7 000 m²');
tower(-32, -24.5, 9, null, null, 2.6);
sav(-33, -19, 'SAV de Leeds', 'Délais de réparation fixés par les accords du pays');
warehouse(-39.5, -15.5, 5, 3.4, null, null, 9);
factory(-18, -24, 'Cardiff', 'Usine de petit matériel de soin · 82 salariés · 4 000 m²', { s: 0.9 });
factory(-38, -7, 'Liverpool', 'Usine de fauteuils personnalisés · 70 salariés · ≈ 6 000 unités par an', { s: 0.85, rot: Math.PI / 2 });
warehouse(-15, -9, 7, 4.4, 'Newport', 'Entrepôt de produits motorisés · 36 salariés · 8 900 m²', 10);
warehouse(-24, -4.5, 5.6, 3.6, 'Sheffield', 'Entrepôt respiratoire, fauteuils, déambulateurs · 22 salariés · 6 900 m²', 7);
townhall(-26, -14, ERP.uk, 'VivaCare UK');
tower(-21, -19, 7, null, null, 2.2); tower(-30, -9, 6, null, null, 2); keepUk.push([-21, -19, 2.8], [-30, -9, 2.8]);
filler(-26, -14, 34, 28, keepUk, 44);
// Allemagne
const keepDe = [[30, -8, 5], [13, -24, 4], [17, -21, 3], [30, -23, 5.5], [21, -15, 4.5]];
factory(30, -8, 'Munich', 'Assemblage de produits pour le bain · 71 salariés · 2 600 m²', { s: 0.8 });
tower(13, -24, 11, 'Francfort', 'Ancien siège de Respiratonic : bureaux et SAV, très peu de logistique · 31 salariés');
sav(17.5, -21, 'SAV de Francfort', 'SAV du respiratoire');
warehouse(30, -23, 7.2, 4.4, 'Hambourg', 'Entrepôt · 21 salariés · 9 000 m²', 22);
townhall(21, -15, ERP.de, 'VivaCare Germany');
tower(14, -11, 8, null, null, 2.2); tower(32, -13.5, 6, null, null, 2); keepDe.push([14, -11, 2.8], [32, -13.5, 2.8]);
filler(22, -16, 30, 26, keepDe, 38);
// France
const keepFr = [[-17, 28, 5.5], [-3, 28, 5.5], [-17, 17, 3.2], [-9, 21, 4.5], [2, 17, 4]];
factory(-17, 28, 'Metz', 'Usine de lève-patients et de fauteuils roulants · 86 salariés · ≈ 3 000 fauteuils par an');
warehouse(-3, 28, 6.6, 4.2, 'Entrepôt de Metz', 'Entrepôt : production et produits de négoce · 7 000 m²', 1, true);
sav(-17, 17, 'SAV de Metz', 'Délais de réparation fixés par les accords du pays');
townhall(-9, 21, ERP.fr, 'VivaCare France');
// Le marché, sous un plafond de verre : les prix sont plafonnés
{
  const g = new THREE.Group(); g.position.set(2, 0, 17);
  for (let i = 0; i < 4; i++) { const st = box(1.3, 0.9, 1, M(0xf6f4ef), (i % 2) * 2 - 1, 0, Math.floor(i / 2) * 2 - 1); g.add(st); const aw = box(1.5, 0.12, 1.2, M([0xd95d73, 0x4fa3d1, 0xf0c24b, 0x7bc47f][i]), (i % 2) * 2 - 1, 1.1, Math.floor(i / 2) * 2 - 1); g.add(aw); }
  const lid = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.1, 5.2), new THREE.MeshStandardMaterial({ color: 0xb388ff, transparent: true, opacity: 0.35, emissive: 0xb388ff, emissiveIntensity: 0.9 })); lid.position.y = 2.7; g.add(lid);
  tickers.push(t => { lid.position.y = 2.7 + Math.sin(t * 1.3) * 0.12; });
  scene.add(g); site(g, 'Marché', 'Les prix de vente sont plafonnés par le remboursement'); siteName('Prix plafonnés', 2, 4.6, 17);
}
tower(-4, 15, 6, null, null, 2.2); tower(-13, 13.5, 5, null, null, 2); keepFr.push([-4, 15, 2.8], [-13, 13.5, 2.8]);
filler(-8, 22, 30, 22, keepFr, 30);
// Roumanie : une petite usine sur un terrain immense
factory(52, 2, 'Bucarest', 'Usine d’élévateurs de bain · 22 salariés · 10 000 m², surdimensionné', { s: 0.6 });
{ const lot = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 11.5), new THREE.MeshStandardMaterial({ color: 0x59647f, roughness: 1 })); lot.rotation.x = -Math.PI / 2; lot.position.set(49, 0.03, -1); lot.receiveShadow = true; scene.add(lot);
  const lm = new THREE.LineBasicMaterial({ color: 0xaab6d6, transparent: true, opacity: 0.5 }); const pts = []; for (let i = 0; i <= 7; i++) { pts.push(new THREE.Vector3(42 + i * 2, 0.06, -6.6), new THREE.Vector3(42 + i * 2, 0.06, 4.6)); } for (let j = 0; j <= 4; j++) { pts.push(new THREE.Vector3(42, 0.06, -6.6 + j * 2.8), new THREE.Vector3(56, 0.06, -6.6 + j * 2.8)); } scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), lm)); }
// Maastricht : entrepôt externalisé (annexe 2), en pointillé car tenu par un prestataire, avec le stock respiratoire visible
{ const g = new THREE.Group(); g.position.set(19, 0, 10); const geo = new THREE.BoxGeometry(4.8, 2.6, 3.6);
  g.add(box(5.4, 0.14, 4.2, M(0x6c7694), 0, 0, 0));
  [[-1.3, 0.14, -0.6], [0, 0.14, -0.6], [1.3, 0.14, -0.6], [-0.65, 0.14, 0.6], [0.65, 0.14, 0.6], [-0.65, 1.04, -0.6], [0.65, 1.04, -0.6]].forEach(([x, y, z]) => g.add(box(0.9, 0.9, 0.9, M(0x9fe1cb), x, y, z)));
  const body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xf0c24b, transparent: true, opacity: 0.3, depthWrite: false, roughness: 0.6 })); body.position.y = 1.44; g.add(body);
  const wire = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineDashedMaterial({ color: new THREE.Color(0xf5cd47).multiplyScalar(2.2), dashSize: 0.35, gapSize: 0.22 })); wire.computeLineDistances(); wire.position.y = 1.44; g.add(wire);
  scene.add(g); site(g, 'Maastricht', 'Entrepôt externalisé pour les produits respiratoires · aucun salarié du groupe'); siteName('Maastricht · externalisé', 19, 5.2, 10); }
// États-Unis : la maison mère et son réservoir de trésorerie
tower(-63, 5, 20, 'VivaCare USA', 'Maison mère : fabrique les produits respiratoires pour tout le groupe', 4.2);
{ const g = new THREE.Group(); g.position.set(-58, 0, 10);
  for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.4), M(0x8794b8)); l.position.set(a, 1.7, b); g.add(l); }
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 3.2, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })); tank.position.y = 5; g.add(tank);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.55, 20), glow(0x4fc3ff, 1.6)); water.position.y = 3.7; g.add(water); tickers.push(t => { water.scale.y = 1 + Math.sin(t * 1.5) * 0.25; });
  g.add(box(3.4, 0.2, 3.4, M(0x8794b8), 0, 3.3, 0)); scene.add(g); site(g, 'Trésorerie du groupe', 'Le groupe a des contraintes de trésorerie'); siteName('Trésorerie', -58, 8.4, 10); }
// Asie : cent petits fournisseurs, des grues, une douane
{ const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 0.7, 0.62), new THREE.MeshStandardMaterial({ roughness: 0.8, flatShading: true }), 100); const dm = new THREE.Object3D(), col = new THREE.Color();
  for (let i = 0; i < 100; i++) { dm.position.set(58.6 + (i % 10) * 1.12, 0.35 + (i % 3) * 0.08, 27.4 + Math.floor(i / 10) * 0.98); dm.updateMatrix(); inst.setMatrixAt(i, dm.matrix); inst.setColorAt(i, col.setHSL(0.07 + (i % 7) * 0.012, 0.55, 0.52 + (i % 5) * 0.045)); }
  inst.castShadow = true; inst.userData.site = { nom: 'Fournisseurs en Asie', info: 'Environ 100 fournisseurs : chaque cube en est un' }; pickables.push(inst); scene.add(inst); siteName('≈ 100 fournisseurs', 64, 4.2, 32);
  for (const cx of [54.5, 57.5]) { const cr = new THREE.Group(); cr.position.set(cx, 0, 23.6); cr.add(box(0.35, 5.4, 0.35, M(0xe8843c))); const arm = box(4.6, 0.3, 0.3, M(0xe8843c), 1.2, 5.2, 0); cr.add(arm); const hook = box(0.5, 0.5, 0.5, M(0x4fa3d1), 3, 3.4, 0); hook.castShadow = false; cr.add(hook); tickers.push(t => { hook.position.y = 3.2 + Math.sin(t * 1.2 + cx) * 1.2; }); scene.add(cr); }
  // La douane réglementaire : MDR et marquage CE
  const gate = new THREE.Group(); gate.position.set(53, 0, 33); gate.add(box(0.3, 2.4, 0.3, M(0xf6f4ef), 0, 0, -1.6)); gate.add(box(0.3, 2.4, 0.3, M(0xf6f4ef), 0, 0, 1.6)); const bar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 3.3), glow(0xff5a4a, 2.2)); bar.position.y = 1.5; gate.add(bar); const pl = label('MDR · CE', { size: 40, scale: 0.7, bg: 'rgba(12,16,38,.7)' }); pl.position.y = 3.6; gate.add(pl); scene.add(gate); site(gate, 'Barrière réglementaire', 'MDR, marquage CE, cahiers des charges : changer de fournisseur est difficile'); }
// La jauge de rentabilité, au centre
{ const g = new THREE.Group(); g.position.set(1, 0, 3);
  const frame = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 10, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xcfd8ff, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })); frame.position.y = 5; g.add(frame);
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 4.5, 24), glow(0xff8a3d, 1.9)); fill.position.y = 2.25; g.add(fill);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.07, 8, 40), glow(0x5ee6a8, 2.6)); ring.rotation.x = Math.PI / 2; ring.position.y = 10; g.add(ring); tickers.push(t => { ring.scale.setScalar(1 + Math.sin(t * 2.4) * 0.06); });
  const a = label('10 % attendus', { size: 36, scale: 0.72, color: '#5ee6a8' }); a.position.set(0, 11.3, 0); g.add(a); const b = label('4,5 %', { size: 44, scale: 0.9, color: '#ffb27a' }); b.position.set(3.2, 4.5, 0); g.add(b);
  scene.add(g); site(g, 'Rentabilité', 'EBITDA de 4,5 %, pour 10 % attendus par l’actionnaire'); }

// ───────────────────────── Ponts levés : les entités ne se parlent pas ─────────────────────────
function bridge(a, b, raised = true) {
  const A = new THREE.Vector3(a[0], 0.25, a[1]), B = new THREE.Vector3(b[0], 0.25, b[1]), len = A.distanceTo(B), ang = Math.atan2(B.z - A.z, B.x - A.x);
  for (const [p, sgn] of [[A, 1], [B, -1]]) {
    const piv = new THREE.Group(); piv.position.copy(p); piv.rotation.y = -ang + (sgn < 0 ? Math.PI : 0);
    const deck = shadow(new THREE.Mesh(new THREE.BoxGeometry(len / 2 - 0.15, 0.22, 1.7), M(0x707b9c))); deck.geometry.translate(len / 4, 0, 0); const arm = new THREE.Group(); arm.add(deck);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.17), glow(0xff4a3d, 3)); lamp.position.set(len / 2 - 0.4, 0.4, 0); arm.add(lamp);
    piv.add(arm); scene.add(piv);
    if (raised) tickers.push(t => { arm.rotation.z = 0.95 + Math.sin(t * 0.8 + a[0]) * 0.06; lamp.visible = Math.sin(t * 6) > 0; }); else lamp.visible = false;
  }
}
bridge([-9, -16], [7, -16]); bridge([-20, 0], [-20, 11]); bridge([10, -3], [4, 11]); bridge([37, -6], [40, -4], false);

// ───────────────────────── Flux : navires, ferries, camion, drone ─────────────────────────
const curve = pts => new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[2] ?? -0.75, p[1])), false, 'catmullrom', 0.5);
function routeLine(c, color = 0xffffff, op = 0.28) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(120).map(p => p.clone().setY(-0.55))), new THREE.LineDashedMaterial({ color, transparent: true, opacity: op, dashSize: 1.1, gapSize: 0.9 })); l.computeLineDistances(); scene.add(l); return l; }
function ship(c, { color = 0xe8eefc, cargo = [0xe8843c, 0x4fa3d1, 0xd95d5d], speed = 0.02, off = 0, s = 1, sablier = false, nom, info, swap = null }) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const hull = shadow(new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 1.5), M(color))); hull.position.y = 0.45; g.add(hull);
  const bow = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.4, 4), M(color))); bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.position.set(2.75, 0.45, 0); bow.scale.set(1, 1, 0.62); g.add(bow);
  g.add(box(0.9, 1, 1.1, M(0xf6f4ef), -1.5, 0.9, 0));
  const boxes = cargo.map((cc, i) => { const b = box(0.85, 0.7, 1.1, M(cc), -0.35 + i * 0.95, 0.9, 0); g.add(b); return b; });
  if (sablier) { const cl = new THREE.Group(); const d = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.07, 6, 24), glow(0xffd166, 2.4)); cl.add(d); const h = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.62, 0.07), glow(0xffd166, 2.4)); h.geometry.translate(0, 0.28, 0); cl.add(h); cl.position.y = 3.3; g.add(cl); tickers.push(t => { h.rotation.z = -t * 0.9; cl.quaternion.copy(camera.quaternion).premultiply(g.quaternion.clone().invert()); }); const m = label('3 à 5 mois', { size: 34, scale: 0.6, color: '#ffd166' }); m.position.y = 4.8; g.add(m); }
  g.traverse(o => { o.castShadow = false; }); scene.add(g); if (nom) site(g, nom, info);
  tickers.push(t => { const k = (t * speed + off) % 1, p = c.getPointAt(k), q = c.getPointAt(Math.min(k + 0.01, 1)); g.position.copy(p); g.position.y = -0.85 + Math.sin(t * 1.7 + off * 20) * 0.13; g.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x); g.rotation.z = Math.sin(t * 1.3 + off * 9) * 0.04; const f = Math.min(1, k * 14, (1 - k) * 14); g.scale.setScalar(s * Math.max(0.001, f)); if (swap) boxes.forEach(b => b.material.color.setHex(k > 0.5 ? swap[1] : swap[0])); });
  return g;
}
// Registre des flux : F1 à F11 du document de spécification
const CATS = {
  mad: { nom: 'Matériel MAD', c: 0x5aa2ff, txt: 'produits de maintien à domicile' },
  resp: { nom: 'Matériel respiratoire', c: 0x35d49a, txt: 'produits respiratoires' },
  fin: { nom: 'Financier', c: 0xffd166, txt: 'achats et chiffre d’affaires' },
  info: { nom: 'Information', c: 0xb388ff, txt: 'entre services approvisionnement' },
  pers: { nom: 'Personnes', c: 0xf78fb3, txt: 'échanges de personnel' },
};
const C_MIXTE = 0xe8ecff;
const FLOWS = [];
function flow(id, nom, de, vers, quoi, src, cats, c = CATS[cats[0]].c) { const f = { id, nom, de, vers, quoi, src, c, cats, lines: [], movers: [], curves: [], pulses: [] }; FLOWS.push(f); return f; }
function inFlow(f, c, line, mover) {
  f.curves.push(c);
  if (line) { line.userData.op = line.material.opacity; line.material.color.set(f.c); f.lines.push(line); }
  if (mover) { mover.traverse(o => { o.userData.flow = f.id; }); f.movers.push(mover); }
  const tube = new THREE.Mesh(new THREE.TubeGeometry(c, 80, 0.14, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(f.c).multiplyScalar(0.5), fog: false })); tube.position.y = 0.3; tube.visible = false; scene.add(tube); f.pulses.push(tube);
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), glow(f.c, 1.1)); p.visible = false; scene.add(p); f.pulses.push(p); tickers.push(t => { if (!p.visible) return; p.position.copy(c.getPointAt((t * 0.16 + i / 4) % 1)); p.position.y += 0.3; }); }
}
function arc(a, b, h) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = A.clone().lerp(B, 0.5); m.y = h; return new THREE.QuadraticBezierCurve3(A, m, B); }
function arcLine(c, color, op) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(50)), new THREE.LineDashedMaterial({ color, transparent: true, opacity: op, dashSize: 0.7, gapSize: 0.6 })); l.computeLineDistances(); scene.add(l); return l; }
function parcel(c, color, speed, off, coin = false) { const g = new THREE.Group(), m = new THREE.Mesh(coin ? new THREE.CylinderGeometry(0.5, 0.5, 0.14, 16).rotateX(Math.PI / 2) : new THREE.BoxGeometry(0.55, 0.55, 0.55), glow(color, 1.7)); g.add(m); scene.add(g); tickers.push(t => { m.position.copy(c.getPointAt((t * speed + off) % 1)); m.rotation.y = t * (coin ? 3.5 : 2); }); return g; }
const C_MAD = CATS.mad.c, C_RESP = CATS.resp.c, C_FIN = CATS.fin.c, C_INFO = CATS.info.c, C_PERS = CATS.pers.c;
const rFr = curve([[52, 32], [36, 42], [14, 40], [3, 35.5]]), rDe = curve([[58, 21], [64, -14], [52, -34], [36, -31.5]]), rUk = curve([[66, 21], [72, -24], [40, -42], [0, -40], [-11, -30.5]]);
const asie = (id, pays, r, o) => { const f = flow(id, 'Asie → ' + pays, 'Asie', pays, 'Produits de négoce, commandés par l’entité', 'Cas, R13, R28', ['mad']); inFlow(f, r, routeLine(r, C_MAD, 0.4), ship(r, Object.assign({ sablier: true, info: 'Chaque entité commande séparément en Asie' }, o))); };
asie('F1', 'Royaume-Uni', rUk, { speed: 0.013, off: 0.75, nom: 'Commande de VivaCare UK' });
asie('F2', 'Allemagne', rDe, { speed: 0.016, off: 0.45, nom: 'Commande de VivaCare Germany' });
asie('F3', 'France', rFr, { speed: 0.018, off: 0.1, nom: 'Commande de VivaCare France' });
const rUs = curve([[-56, 12], [-46, 38], [-10, 45], [20, 43], [28, 22], [23.6, 12]]);
inFlow(flow('F4', 'États-Unis → Maastricht', 'États-Unis', 'Maastricht', 'Produits respiratoires', 'R25', ['resp']), rUs, routeLine(rUs, C_RESP, 0.4), ship(rUs, { speed: 0.014, off: 0.3, cargo: [0x9fe1cb, 0x9fe1cb, 0x9fe1cb], nom: 'Produits respiratoires', info: 'Fabriqués aux États-Unis, livrés à Maastricht puis répartis en Europe' }));
{ const f = flow('F5', 'Maastricht → Europe', 'Maastricht', 'Pays d’Europe', 'Produits respiratoires, « dispatchés en Europe »', 'R25', ['resp']);
  [[-11, 0.6, -5], [17, 0.6, -5.5], [3, 0.6, 13.5]].forEach((b, i) => { const c = arc([19, 2.6, 10], b, 9); inFlow(f, c, arcLine(c, C_RESP, 0.35), parcel(c, C_RESP, 0.1, i / 3)); }); }
{ const f = flow('F6', '? → Sheffield', 'Origine non précisée', 'Sheffield', 'Petit stock respiratoire pour le marché britannique', 'R26', ['resp']);
  const c = arc([-32, 1.5, -37], [-24, 2.6, -4.5], 12), g = parcel(c, C_RESP, 0.08, 0.2), q = label('?', { size: 70, color: '#7df0c4', scale: 1.2 }); q.position.set(-32, 3.4, -37); g.add(q); inFlow(f, c, arcLine(c, C_RESP, 0.35), g); }
const rFerry = curve([[-36, 1], [-34, 6], [-30, 11], [-24, 16]]);
inFlow(flow('F8', 'Lits : Royaume-Uni → France', 'Royaume-Uni', 'France', 'Lits médicalisés, par bon de commande', 'R08, R09', ['mad']), rFerry, routeLine(rFerry, C_MAD, 0.5), ship(rFerry, { speed: 0.05, off: 0, s: 0.62, cargo: [0xff8a3d, 0xff8a3d, 0xff8a3d], swap: [0xff8a3d, 0x35d49a], nom: 'Lits médicalisés, du Royaume-Uni vers la France', info: 'Le code du produit change en passant d’une société à l’autre' }));
const rRo = curve([[47, -9], [45, -37], [10, -37], [-17, -30.5]]);
inFlow(flow('F9', 'Élévateurs : Bucarest → Royaume-Uni', 'Bucarest', 'Royaume-Uni', 'Élévateurs de bain, par bon de commande', 'R08', ['mad']), rRo, routeLine(rRo, C_MAD, 0.35), ship(rRo, { speed: 0.017, off: 0.6, s: 0.62, cargo: [0x9b7bff, 0x9b7bff, 0x9b7bff], nom: 'Élévateurs de bain, de la Roumanie vers le Royaume-Uni', info: 'Vendus par bon de commande, comme à un client extérieur' }));
// F17 : composants des produits respiratoires, des fournisseurs asiatiques vers VivaCare USA (cas)
const rAsUs = curve([[56, 38], [30, 50], [-30, 50], [-60, 30], [-63, 14]]);
inFlow(flow('F17', 'Composants : Asie → États-Unis', 'Asie', 'États-Unis', 'Composants des produits respiratoires, fabriqués par VivaCare USA', 'Cas', ['resp']), rAsUs, routeLine(rAsUs, C_RESP, 0.35), ship(rAsUs, { speed: 0.012, off: 0.2, cargo: [0x9fe1cb, 0x9fe1cb, 0x9fe1cb], nom: 'Composants respiratoires', info: 'Achetés surtout chez des fournisseurs asiatiques, pour les produits fabriqués par VivaCare USA' }));
const MAIRIES = [[-26, -14, 10, 8], [21, -15, 9, 7.5], [-9, 21, 9, 6]];
{ const f = flow('F11', 'Entité → clients nationaux', 'Chaque entité', 'Ses clients nationaux', 'Produits et SAV', 'R15', ['mad', 'resp'], C_MIXTE);
  MAIRIES.forEach(([cx, cz, dx, dz], n) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz], i) => { const c = arc([cx, 4, cz], [cx + sx * dx, 1, cz + sz * dz], 8); inFlow(f, c, arcLine(c, C_MIXTE, 0.16), parcel(c, C_MIXTE, 0.14, (i + n) / 4)); })); }
// Flux financiers : l'argent va de l'acheteur au vendeur, en pièces dorées dans les airs
{ const c = arc([-9, 4, 21], [-26, 4, -14], 17); inFlow(flow('F12', 'France → Royaume-Uni', 'France', 'Royaume-Uni', 'Achat de lits médicalisés, par bon de commande', 'R08', ['fin']), c, arcLine(c, C_FIN, 0.3), parcel(c, C_FIN, 0.11, 0, true)); }
{ const c = arc([-26, 4, -14], [52, 2.5, 2], 26); inFlow(flow('F13', 'Royaume-Uni → Roumanie', 'Royaume-Uni', 'Roumanie', 'Achat d’élévateurs de bain, par bon de commande', 'R08', ['fin']), c, arcLine(c, C_FIN, 0.3), parcel(c, C_FIN, 0.08, 0.4, true)); }
{ const f = flow('F14', 'Entités → fournisseurs en Asie', 'Chaque entité', 'Fournisseurs en Asie', 'Achats de produits de négoce, commandés séparément', 'Cas, R28', ['fin']);
  MAIRIES.forEach(([cx, cz], n) => { const c = arc([cx, 4, cz], [63, 1.5, 31], 30 - n * 4); inFlow(f, c, arcLine(c, C_FIN, 0.3), parcel(c, C_FIN, 0.07, n / 3, true)); }); }
{ const f = flow('F15', 'Clients nationaux → entités', 'Clients nationaux', 'Chaque entité', 'Chiffre d’affaires : Royaume-Uni 130 000 k$, Allemagne 90 000 k$, France 40 000 k$', 'Annexe 3', ['fin']);
  MAIRIES.forEach(([cx, cz, dx, dz], n) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz], i) => { const c = arc([cx + sx * dx, 1, cz + sz * dz], [cx, 4, cz], 4.5); inFlow(f, c, arcLine(c, C_FIN, 0.14), parcel(c, C_FIN, 0.14, (i + n) / 4 + 0.5, true)); })); }
// Bouée de frontière : là où le code change
{ const b = new THREE.Group(); b.position.set(-30, -0.6, 9.5); b.add(shadow(new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.6, 8), M(0xd8433b)))); const l = new THREE.Mesh(new THREE.SphereGeometry(0.22), glow(0xffd166, 3)); l.position.y = 1; b.add(l); scene.add(b); tickers.push(t => { b.position.y = -0.55 + Math.sin(t * 1.9) * 0.12; l.visible = Math.sin(t * 5) > 0; }); const cd = label('code UK → code FR', { size: 32, scale: 0.6, color: '#ffd166', bg: 'rgba(12,16,38,.7)' }); cd.position.set(-30, 3.2, 9.5); scene.add(cd); siteLabels.push(cd); }
// Camion Bucarest → Munich
{ const c = new THREE.CatmullRomCurve3([[50, -1], [44, -3], [40, -4], [37, -6], [33, -8]].map(p => new THREE.Vector3(p[0], 0.3, p[1]))); const tr = new THREE.Group(); tr.add(box(1.5, 0.8, 0.8, M(0x9b7bff), -0.2, 0, 0)); tr.add(box(0.55, 0.6, 0.75, M(0xf6f4ef), 0.85, 0, 0)); tr.traverse(o => { o.castShadow = false; }); scene.add(tr); site(tr, 'Camion Bucarest → Munich', 'Équipements fabriqués en Roumanie, assemblés à Munich'); tickers.push(t => { const k = (t * 0.07) % 1, p = c.getPointAt(k), q = c.getPointAt(Math.min(k + 0.02, 1)); tr.position.copy(p); tr.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x); }); inFlow(flow('F7', 'Bucarest → Munich', 'Bucarest', 'Munich', 'Équipements pour l’assemblage', 'Cas', ['mad']), c, arcLine(c, C_MAD, 0.35), tr); }
// Le drone de la finance : une seule personne pour les trois entités
{ const d = new THREE.Group(); d.add(new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), glow(C_PERS, 2.4))); const rot = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.05, 6, 24), glow(0xffffff, 1.8)); rot.rotation.x = Math.PI / 2; d.add(rot); scene.add(d); site(d, 'Finance', 'La seule fonction mutualisée : une personne pour les trois entités');
  const c = new THREE.CatmullRomCurve3([[-26, 12, -14], [21, 13, -15], [-9, 11, 21]].map(p => new THREE.Vector3(...p)), true); const trail = new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(160)), new THREE.LineBasicMaterial({ color: C_PERS, transparent: true, opacity: 0.35 })); scene.add(trail);
  inFlow(flow('F16', 'Finance : une personne pour les trois', 'La finance', 'Les trois entités', 'Une personne pour les trois ; rarement, le SAV respiratoire répare pour un autre pays', 'R10', ['pers']), c, trail, d);
  tickers.push(t => { d.position.copy(c.getPointAt((t * 0.03) % 1)); rot.rotation.z = t * 6; }); const l = label('Finance', { size: 32, scale: 0.6, color: '#ffd0e0' }); d.add(l); l.position.y = 1.5; }
// Les antennes de l'approvisionnement : le seul lien, imparfait
{ const pts = [[-11, 3, -27], [34, 3, -28], [4, 3, 31.5]].map(p => new THREE.Vector3(...p)); pts.forEach(p => { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 3, 6), M(0xdfe6f5)); a.position.set(p.x, 1.5, p.z); scene.add(a); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.2), glow(C_INFO, 2.8)); tip.position.copy(p); scene.add(tip); });
  const f10 = flow('F10', 'Information entre approvisionneurs', 'Service approvisionnement de chaque entité', 'Les deux autres', 'Information', 'Cas, R14', ['info']);
  [[0, 1], [1, 2], [2, 0]].forEach(([i, j], n) => { const mid = pts[i].clone().lerp(pts[j], 0.5); mid.y = 16; const c = new THREE.QuadraticBezierCurve3(pts[i], mid, pts[j]); const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(60)), new THREE.LineDashedMaterial({ color: C_INFO, transparent: true, opacity: 0.3, dashSize: 0.8, gapSize: 0.8 })); l.computeLineDistances(); scene.add(l); const dot = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6), glow(C_INFO, 3)), dg = new THREE.Group(); dg.add(dot); scene.add(dg); inFlow(f10, c, l, dg); tickers.push(t => { const k = (t * 0.12 + n / 3) % 1; dot.position.copy(c.getPoint(k)); const lost = Math.floor(t * 0.12 + n / 3) % 3 === n; dot.visible = !(lost && k > 0.55); }); }); }
// La zone de tempête sur la route d'Asie : coûts instables
{ const st = new THREE.Group(); st.position.set(60, 0, -6); for (let i = 0; i < 5; i++) { const cl = new THREE.Mesh(new THREE.SphereGeometry(2.2 + (i % 2), 7, 5), new THREE.MeshStandardMaterial({ color: 0x3a3f66, transparent: true, opacity: 0.8, flatShading: true })); cl.position.set((i - 2) * 2.4, 9 + (i % 2) * 0.8, (i % 3 - 1) * 1.6); st.add(cl); }
  const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.5, 0.18), glow(0xfff3a0, 4)); bolt.position.set(0, 5.4, 0); bolt.rotation.z = 0.25; st.add(bolt); tickers.push(t => { bolt.visible = (Math.sin(t * 2.1) > 0.93) || (Math.sin(t * 3.7 + 1) > 0.97); st.position.x = 60 + Math.sin(t * 0.2) * 2; }); scene.add(st); siteName('Coûts de transport instables', 60, 14.5, -6); }

// ───────────────────────── Faisceaux : un par problème ─────────────────────────
// La couleur dit le thème ; la forme dit le statut : losange plein = avéré, anneau = potentiel, croix = non retenu.
const beacons = [], used = {};
PROBLEMS.forEach((p, i) => {
  const a = ANCHORS[p.a], n = used[p.a] = (used[p.a] || 0) + 1, ang = n * 2.4, r = n === 1 ? 0 : 2.3;
  const x = a[0] + Math.cos(ang) * r, z = a[1] + Math.sin(ang) * r, col = THEMES[p.theme].c, g = new THREE.Group(); g.position.set(x, 0, z);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.16, 11, 8, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.3), transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.position.y = 6; g.add(beam);
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.7), fog: false }); let orb;
  if (p.type === 'Avéré') orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.7), mat);
  else if (p.type === 'Potentiel') orb = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.14, 8, 28), mat);
  else { orb = new THREE.Group(); [1, -1].forEach(k => { const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.26, 0.26), mat); bar.rotation.z = k * Math.PI / 4; orb.add(bar); }); }
  orb.position.y = 12; g.add(orb);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.95, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.5), transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.12; g.add(ring);
  const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 15, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); hit.position.y = 7.5; hit.userData.problem = i; g.add(hit); pickables.push(hit);
  scene.add(g); beacons.push({ g, beam, orb, ring, flat: p.type !== 'Avéré', p, i, pos: new THREE.Vector3(x, 0, z) });
});
tickers.push(t => beacons.forEach((b, k) => { if (b.flat) b.orb.quaternion.copy(camera.quaternion); else b.orb.rotation.y = t * 1.4 + k; b.orb.position.y = 12 + Math.sin(t * 2 + k) * 0.35; const s = 1 + ((t * 0.7 + k * 0.37) % 1) * 2.2; b.ring.scale.setScalar(s); b.ring.material.opacity = 0.8 * (1 - ((t * 0.7 + k * 0.37) % 1)); }));

// ───────────────────────── Rendu ─────────────────────────
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.72, 0.55, 0.92); composer.addPass(bloom); composer.addPass(new OutputPass());
// Décalage de la vue : la ville est centrée dans la zone libre, entre la barre du haut et les commandes du bas
let offCur = 0, offTarget = 0;
function resize() { const w = window.innerWidth, h = window.innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; if (offCur) camera.setViewOffset(w, h, 0, offCur, w, h); else camera.updateProjectionMatrix(); }
window.addEventListener('resize', resize); resize();

// ───────────────────────── Interface ─────────────────────────
const $ = id => document.getElementById(id), tip = $('tip'), card = $('card'), chips = $('chips');
const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches, TOUR_MS = 6500;
let filter = null, selected = null, fly = null, mode = 'prob', flowSel = null, flowCat = null, probOn = false, linked = new Set(), seq = null, tour = null;
FLOWS.sort((a, b) => +a.id.slice(1) - +b.id.slice(1));
// Lien flux ↔ problèmes : uniquement par source commune (même note du DAF ou même annexe)
const refs = s => s.toLowerCase().match(/r\d+|annexe \d+/g) || [];
FLOWS.forEach(f => { const r = refs(f.src); f.probs = beacons.filter(b => refs(b.p.src).some(x => r.includes(x))).map(b => b.i); });
const plur = (n, w) => n + ' ' + w + (n > 1 ? 's' : '');
const liens = n => n ? ' · ' + plur(n, 'problème') + (n > 1 ? ' liés' : ' lié') : '';
const hex = c => '#' + new THREE.Color(c).getHexString();
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const press = (el, v) => { el.classList.toggle('on', v); el.setAttribute('aria-pressed', v ? 'true' : 'false'); };
const GLYPH = { 'Avéré': '◆', 'Potentiel': '○', 'Non retenu': '✕' };
// Sources en clair : « R13 » devient « Réunion DAF R13 »
function srcHtml(src, lead = '', tail = '') {
  const parts = [], r = src.match(/R\d+/g) || [];
  if (r.length) parts.push('Réunion DAF ' + r.join(', '));
  (src.match(/annexe \d+/gi) || []).forEach(a => parts.push(a.charAt(0).toUpperCase() + a.slice(1).toLowerCase()));
  if (/cas/i.test(src)) parts.push('Énoncé du cas');
  return `<span class="src" title="R01 à R30 : réponses du DAF dans le compte rendu de la réunion. Annexe : annexe du cas.">${lead}${esc(parts.join(' · '))}${tail}</span>`;
}
function applyFilter() {
  let shown = 0;
  beacons.forEach(b => {
    const on = mode === 'prob' ? probOn && (!filter || b.p.theme === filter) : linked.has(b.i), sel = selected === b.i, dim = selected !== null && !sel;
    b.g.visible = on; if (on) shown++;
    b.g.scale.setScalar(selected === null && (filter || mode === 'flux') ? 1.7 : 1);
    b.beam.material.opacity = sel ? 0.9 : dim ? 0.08 : 0.4; b.orb.visible = !dim; b.ring.visible = !dim; b.orb.scale.setScalar(sel ? 1.9 : 1);
  });
  document.body.classList.toggle('beams', shown > 0);
  countryLabels.forEach(l => { l.material.opacity = selected === null ? 1 : 0; });
  [...chips.children].forEach(c => { const k = c.dataset.k || null, t = c.dataset.t; press(c, t === 'cat' ? k === flowCat : t === 'theme' && probOn && k === filter); });
  const nCat = flowCat ? FLOWS.filter(f => f.cats.includes(flowCat)).length : 0;
  $('count').textContent = mode === 'flux' ? (flowSel ? '1 flux sur ' + FLOWS.length : flowCat ? nCat + ' flux sur ' + FLOWS.length : FLOWS.length + ' flux · choisissez une catégorie') : probOn ? plur(shown, 'problème') : beacons.length + ' problèmes · choisissez un thème';
}
function applyFlow() { linked = new Set((mode !== 'flux' ? [] : flowSel ? FLOWS.filter(f => f.id === flowSel) : flowCat ? FLOWS.filter(f => f.cats.includes(flowCat)) : []).flatMap(f => f.probs)); FLOWS.forEach(f => { const inCat = !flowCat || f.cats.includes(flowCat), on = flowSel ? flowSel === f.id : inCat, hi = flowSel ? flowSel === f.id : !!flowCat && inCat; f.lines.forEach(l => { l.material.opacity = hi ? 1 : on ? (mode === 'flux' ? Math.min(1, l.userData.op * 2.4) : l.userData.op) : 0.03; l.material.color.set(f.c); }); f.movers.forEach(m => { m.visible = on; }); f.pulses.forEach(p => { p.visible = hi; }); }); }
function frameFlows(list) { const b = new THREE.Box3(); list.forEach(f => { f.curves.forEach(c => c.getPoints(24).forEach(p => b.expandByPoint(p))); f.probs.forEach(i => b.expandByPoint(beacons[i].pos)); }); const ctr = b.getCenter(new THREE.Vector3()).setY(0), sz = b.getSize(new THREE.Vector3()), r = Math.max(sz.x, sz.z * 1.5, 20), k = Math.max(0.95, 1.7 / camera.aspect); const tg = ctr.clone(); flyTo(new THREE.Vector3(tg.x - r * 0.07 * k, (r * 0.6 + 16) * k, tg.z + (r * 0.8 + 16) * k), tg); }

// Fiche : fermeture, précédent / suivant dans le thème ou la catégorie en cours
const curId = () => selected !== null ? selected : flowSel;
function mkSeq() { return selected !== null ? { t: 'prob', list: beacons.filter(b => b.g.visible).map(b => b.i) } : flowSel ? { t: 'flow', list: FLOWS.filter(f => f.cats.includes(flowCat)).map(f => f.id) } : null; }
function ensureSeq() { if (!seq || (seq.t === 'prob') !== (selected !== null) || !seq.list.includes(curId())) seq = mkSeq(); return seq; }
function step(d) { const q = ensureSeq(); if (!q) return; const n = q.list.length, i = (q.list.indexOf(curId()) + d + n) % n; q.t === 'prob' ? select(q.list[i]) : selectFlow(q.list[i]); }
function showCard(html, nav) {
  const q = nav ? ensureSeq() : null, i = q ? q.list.indexOf(curId()) : -1, n = i < 0 ? 0 : q.list.length;
  card.innerHTML = `<div class="nav">${n > 1 ? `<button type="button" data-a="prev" aria-label="Précédent" title="Précédent (←)">‹</button><span class="pos">${i + 1} / ${n}</span><button type="button" data-a="next" aria-label="Suivant" title="Suivant (→)">›</button>` : ''}<button type="button" data-a="close" aria-label="Fermer" title="Fermer">×</button></div>${html}${tour ? '<i class="prog"></i>' : ''}`;
  card.classList.add('show');
}
function closeCard() { hideTip(); if (selected !== null) { if (mode === 'flux') flowSel ? selectFlow(flowSel) : setCat(flowCat); else { select(null); flyTo(HOME.pos, HOME.target); } } else if (flowSel) setCat(flowCat); else if (flowCat) setCat(null); }
card.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (a === 'close') { stopTour(); closeCard(); } else if (a) { step(a === 'next' ? 1 : -1); if (tour) armTour(); const again = card.querySelector(`[data-a="${a}"]`); if (again) again.focus(); } else if (b.dataset.flow) { stopTour(); seq = null; selectFlow(b.dataset.flow); } });

function setCat(k) { flowCat = k; flowSel = null; select(null); applyFlow(); buildChips(); if (!k) return flyTo(HOME.pos, HOME.target); const list = FLOWS.filter(f => f.cats.includes(k)), ct = CATS[k]; showCard(`<span class="tag" style="background:${hex(ct.c)}">${ct.nom}</span><span class="src">${list.length} flux${liens(linked.size)}</span><div class="flows">${list.map(f => `<button type="button" class="sub" data-flow="${f.id}"><i style="background:${hex(f.c)}"></i>${esc(f.nom)}</button>`).join('')}</div>`, false); frameFlows(list); }
function setTheme(k) { probOn = true; filter = k; select(null); applyFilter(); flyTo(HOME.pos, HOME.target); }
function selectFlow(id) { if (!id) return setCat(flowCat); const f = FLOWS.find(x => x.id === id); if (!flowCat || !f.cats.includes(flowCat)) flowCat = f.cats[0]; flowSel = id; select(null); applyFlow(); buildChips(); showCard(`<span class="tag" style="background:${hex(f.c)}">${f.cats.map(k => CATS[k].nom).join(' et ')}</span>${srcHtml(f.src, f.id + ' · ', liens(f.probs.length))}<p>${esc(f.de)} → ${esc(f.vers)} : ${esc(f.quoi.charAt(0).toLowerCase() + f.quoi.slice(1))}</p>`, true); frameFlows([f]); }
function setMode(m) { stopTour(); seq = null; mode = m; probOn = false; filter = null; flowSel = null; flowCat = null; select(null); applyFlow(); buildChips(); flyTo(HOME.pos, HOME.target); }
function buildChips() { chips.innerHTML = ''; if (mode === 'flux') { chip(null, 'Tous', null, setCat, 'cat'); Object.entries(CATS).forEach(([k, v]) => chip(k, v.nom, hex(v.c), setCat, 'cat')); } else { chip(null, 'Tous', null, setTheme, 'theme'); Object.entries(THEMES).forEach(([k, v]) => chip(k, v.nom, v.c, setTheme, 'theme')); } press($('mProb'), mode === 'prob'); press($('mFlux'), mode === 'flux'); applyFilter(); }
function chip(k, nom, c, fn, t) { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k || ''; b.dataset.t = t; b.innerHTML = (c ? `<i style="background:${c}"></i>` : '') + nom; b.onclick = () => { stopTour(); seq = null; fn(k); }; chips.appendChild(b); }
function hideTip() { tip.style.opacity = 0; }
function flyTo(pos, target, dur = 1.5) { hideTip(); fly = { t0: performance.now(), dur: (REDUCE ? Math.min(dur, 0.25) : dur) * 1000, p0: camera.position.clone(), p1: pos, q0: controls.target.clone(), q1: target }; }
const HOME = { get target() { return new THREE.Vector3(2, 0, 6); }, get pos() { const k = Math.max(0.95, 1.7 / camera.aspect); return new THREE.Vector3(2 - 10 * k, 80 * k, 6 + 108 * k); } };
function select(i) {
  selected = i; hideTip();
  if (i === null) { card.classList.remove('show'); return applyFilter(); }
  const b = beacons[i], th = THEMES[b.p.theme], dir = camera.position.clone().sub(controls.target).setY(0).normalize();
  showCard(`<span class="tag" style="background:${th.c}">${th.nom}</span><span class="type">${GLYPH[b.p.type]} ${b.p.type}</span>${srcHtml(b.p.src)}<p>${esc(b.p.t)}</p>`, true);
  flyTo(b.pos.clone().add(dir.multiplyScalar(40)).setY(30), b.pos.clone().setY(1)); applyFilter();
}
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); let down = null;
function pick(e) { mouse.set(e.clientX / window.innerWidth * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1); ray.setFromCamera(mouse, camera); const hits = ray.intersectObjects(pickables, false).filter(h => { let o = h.object; while (o) { if (!o.visible) return false; o = o.parent; } return true; }); return hits.find(h => h.object.userData.problem !== undefined) || hits[0] || null; }
// Bulle : jamais pendant un déplacement de caméra, ni pour le problème dont la fiche est déjà ouverte
canvas.addEventListener('pointermove', e => { const h = fly || e.buttons ? null : pick(e), u = h && h.object.userData; canvas.style.cursor = h ? 'pointer' : 'grab'; if (!h || (u.problem !== undefined && u.problem === selected)) return hideTip(); tip.innerHTML = u.problem !== undefined ? `<b style="color:${THEMES[PROBLEMS[u.problem].theme].c}">${THEMES[PROBLEMS[u.problem].theme].nom}</b>${esc(PROBLEMS[u.problem].t)}` : `<b>${esc(u.site.nom)}</b>${esc(u.site.info || '')}`; tip.style.opacity = 1; tip.style.left = Math.min(e.clientX + 16, window.innerWidth - 330) + 'px'; tip.style.top = (e.clientY + 16) + 'px'; });
canvas.addEventListener('pointerleave', hideTip);
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; hideTip(); stopTour(); });
canvas.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; const h = pick(e); if (h && h.object.userData.problem !== undefined) { seq = null; select(h.object.userData.problem); } else if (h && h.object.userData.flow) { seq = null; if (mode !== 'flux') { mode = 'flux'; probOn = false; filter = null; flowCat = null; } selectFlow(h.object.userData.flow); } else if (selected !== null) closeCard(); });
function toggleNames() { const v = !siteLabels[0].visible; siteLabels.forEach(l => { l.visible = v; }); press($('names'), v); }
window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const onButton = e.target instanceof Element && e.target.closest('button');
  if (e.key === 'Escape') { $('keys').hidden = true; $('help').setAttribute('aria-expanded', 'false'); goHome(); }
  else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && curId() !== null) { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); if (tour) armTour(); }
  else if (e.key.toLowerCase() === 'n') toggleNames();
  else if (e.key === ' ' && !onButton) { e.preventDefault(); controls.autoRotate = !controls.autoRotate; }
});
// Visite : avance seule ; le bouton met en pause, les flèches de la fiche reculent ou avancent
function goHome() { stopTour(); seq = null; probOn = false; filter = null; flowSel = null; flowCat = null; applyFlow(); select(null); buildChips(); flyTo(HOME.pos, HOME.target); }
function tourUi() { press($('tour'), !!tour); $('tour').textContent = tour ? 'Pause' : 'Visite'; }
function armTour() { clearInterval(tour); tour = setInterval(() => step(1), TOUR_MS); }
function stopTour() { if (!tour) return; clearInterval(tour); tour = null; tourUi(); const p = card.querySelector('.prog'); if (p) p.remove(); }
$('tour').onclick = () => {
  if (tour) return stopTour();
  armTour(); tourUi();
  if (curId() !== null) return step(0);
  if (mode === 'flux') { seq = { t: 'flow', list: FLOWS.filter(f => !flowCat || f.cats.includes(flowCat)).map(f => f.id) }; selectFlow(seq.list[0]); }
  else { probOn = true; seq = { t: 'prob', list: beacons.filter(b => !filter || b.p.theme === filter).map(b => b.i) }; select(seq.list[0]); }
};
$('home').onclick = goHome;
$('mProb').onclick = () => setMode('prob'); $('mFlux').onclick = () => setMode('flux');
$('names').onclick = toggleNames;
$('help').onclick = () => { const k = $('keys'); k.hidden = !k.hidden; $('help').setAttribute('aria-expanded', k.hidden ? 'false' : 'true'); };
function measure() { const top = (card.classList.contains('show') ? card : $('mode')).getBoundingClientRect().top; offTarget = Math.max(0, (window.innerHeight - top - 50) / 2); }
applyFlow(); buildChips(); measure(); offCur = offTarget; resize();
flyTo(HOME.pos, HOME.target, 4.2);
setTimeout(() => document.body.classList.add('ready'), 300);

// ───────────────────────── Boucle ─────────────────────────
const clock = new THREE.Clock(); let frames = 0, tCheck = 0, tier = 0, distPrev = -1, nFrame = 0;
setTimeout(() => { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; }, 1500);
const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
(function loop() {
  requestAnimationFrame(loop);
  const t = clock.getElapsedTime();
  for (const f of tickers) f(t);
  if (fly) { const k = Math.min(1, (performance.now() - fly.t0) / fly.dur), e = ease(k); camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.q0, fly.q1, e); if (k >= 1) fly = null; }
  controls.update();
  const dist = camera.position.distanceTo(controls.target);
  bloom.strength = 0.26 + 0.46 * THREE.MathUtils.clamp((dist - 45) / 70, 0, 1);
  // Noms : les pays grossissent avec la distance ; les sites gardent une taille lisible et n'apparaissent qu'une fois rapproché
  if (Math.abs(dist - distPrev) > 0.05) { distPrev = dist; const C = THREE.MathUtils.clamp, ks = C(dist / 56, 1, 2.1), op = C((118 - dist) / 14, 0, 1), kc = C(dist / 90, 1, 1.9); for (const l of siteLabels) { l.scale.copy(l.userData.base ||= l.scale.clone()).multiplyScalar(ks); l.material.opacity = op; } for (const l of countryLabels) l.scale.copy(l.userData.base ||= l.scale.clone()).multiplyScalar(kc); }
  if (++nFrame % 10 === 0) measure();
  if (Math.abs(offTarget - offCur) > 0.5) { offCur += (offTarget - offCur) * (REDUCE ? 1 : 0.14); camera.setViewOffset(window.innerWidth, window.innerHeight, 0, offCur, window.innerWidth, window.innerHeight); }
  composer.render();
  frames++; if (t > 6 && !document.hidden) { if (!tCheck) { tCheck = t; frames = 0; } else if (t - tCheck > 3) { const fps = frames / (t - tCheck); tCheck = t; frames = 0; if (fps < 28 && tier < 2) { tier++; renderer.setPixelRatio(tier === 1 ? Math.min(window.devicePixelRatio, 1.25) : 1); if (tier === 2) bloom.enabled = false; resize(); } } }
})();
window.__city = { beacons, select, scene, camera, controls, FLOWS, CATS, selectFlow, setCat, setMode, step, goHome };
