import * as THREE from "three";
import { lerp, ss, rnd, lin } from "./math.js";
// rounded box
export const rbox = (w, h, d, r, s = 4) => {
  r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
  const n = s * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed(), p = g.attributes.position, q = g.attributes.normal, e = 0.5 / n, a = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    a.fromBufferAttribute(p, i);
    const S = [Math.sign(a.x), Math.sign(a.y), Math.sign(a.z)];
    a.set(a.x - S[0] * e, a.y - S[1] * e, a.z - S[2] * e).normalize();
    p.setXYZ(i, (w / 2 - r) * S[0] + a.x * r, (h / 2 - r) * S[1] + a.y * r, (d / 2 - r) * S[2] + a.z * r);
    q.setXYZ(i, a.x, a.y, a.z);
  }
  return g;
};
// 로봇, 로켓, 말굽자석과 자석 조각이 모일 자리(A: 로봇, B: 로켓)
export function createModels(craft, N) {
  // voxel layouts: where each magnet cube lands before the finished body appears
  const box = (x, y, z, a, b, c) => (p) => Math.max(Math.abs(p[0] - x) - a, Math.abs(p[1] - y) - b, Math.abs(p[2] - z) - c);
  const ball = (x, y, z, r) => (p) => Math.hypot(p[0] - x, p[1] - y, p[2] - z) - r;
  const two = (f) => [f(-1), f(1)];
  const robotS = [
    box(0, 6.58, 0, 0.98, 0.7, 0.76),
    ball(-1.02, 6.58, 0, 0.33),
    ball(1.02, 6.58, 0, 0.33),
    box(0, 5.72, 0, 0.36, 0.2, 0.34),
    box(0, 4.62, 0, 1.34, 1, 0.76),
    box(0, 3.3, 0, 0.95, 0.32, 0.54),
    ...two((s) => ball(s * 1.92, 5.28, 0, 0.55)),
    ...two((s) => box(s * 1.98, 4.42, 0, 0.27, 0.6, 0.27)),
    ...two((s) => box(s * 1.98, 3.2, 0.03, 0.4, 0.66, 0.43)),
    ...two((s) => box(s * 1.98, 2.2, 0.05, 0.28, 0.4, 0.28)),
    ...two((s) => box(s * 0.8, 2.72, 0, 0.3, 0.52, 0.3)),
    ...two((s) => ball(s * 0.85, 2.1, 0.1, 0.4)),
    ...two((s) => box(s * 0.88, 1.24, 0, 0.45, 0.72, 0.5)),
    ...two((s) => box(s * 0.88, 0.32, 0.26, 0.6, 0.31, 0.95))
  ];
  const prof = (y) => y < 1.7 || y > 9.4 ? -1 : y < 3 ? lerp(0.82, 1.12, ss(1.7, 3, y)) : y < 6.2 ? 1.12 : 1.12 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 6.2) / 3.2, 2)));
  const rocketS = [(p) => p[1] < 1.7 || p[1] > 9.4 ? 1 : Math.hypot(p[0], p[2]) - prof(p[1]), (p) => {
    const y = p[1];
    if (y < 0.05 || y > 3.9) return 1;
    const a = Math.abs(p[0]), c = Math.abs(p[2]), r = Math.max(a, c), t = Math.min(a, c), out = y < 0.9 ? 2.4 : lerp(2.4, 1, (y - 0.9) / 3);
    return Math.max(t - 0.13, r - out, (0.9 - y) * 1.2 + 0.7 - r);
  }];
  const voxel = (parts, b) => {
    const fill = (v2) => {
      const out = [], hit = (x, y, z) => {
        const p = [x, y, z];
        for (const q of parts) if (q(p) < 0) return true;
        return false;
      };
      for (let x = -b[0] + v2 / 2; x < b[0]; x += v2) for (let y = v2 / 2; y < b[1]; y += v2) for (let z = -b[2] + v2 / 2; z < b[2]; z += v2) if (hit(x, y, z) && !(hit(x + v2, y, z) && hit(x - v2, y, z) && hit(x, y + v2, z) && hit(x, y - v2, z) && hit(x, y, z + v2) && hit(x, y, z - v2))) out.push([x, y, z]);
      return out;
    };
    let v = 0.15, o = fill(v);
    while (o.length > N) {
      v *= 1.06;
      o = fill(v);
    }
    const L = o.length, at = [];
    for (let i = 0; i < N; i++) at.push(o[i < L ? i : Math.floor(rnd() * L)]);
    at.sort((a, b2) => a[1] - b2[1] + (rnd() - 0.5) * 0.8);
    return { v, at };
  };
  const A = voxel(robotS, [3, 7.6, 1.6]), B = voxel(rocketS, [2.7, 9.6, 2.7]);
  // finished bodies
  const kit = (plane) => {
    const o = { clippingPlanes: [plane], clipShadows: true, side: THREE.DoubleSide }, P = (c, r, m, cc, x = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: lin(c), roughness: r, metalness: m, clearcoat: cc, clearcoatRoughness: 0.08 }, o, x));
    return { white: P("#eef0f3", 0.42, 0, 0.9), orange: P("#ff6a10", 0.38, 0.05, 1), dark: P("#191d27", 0.5, 0.35, 0.12), steel: P("#a9b1bd", 0.24, 1, 0), glass: P("#04060a", 0.06, 0.2, 1, { envMapIntensity: 1.5 }), raw: P, lamp: (c) => new THREE.MeshBasicMaterial({ color: c, clippingPlanes: [plane] }) };
  };
  const add = (to, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz);
    o.castShadow = o.receiveShadow = true;
    to.add(o);
    return o;
  };
  const grp = (to, x, y, z) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    to.add(g);
    return g;
  };
  const cyl = (a, b, h, s = 40) => new THREE.CylinderGeometry(a, b, h, s), sph = (r) => new THREE.SphereGeometry(r, 40, 28), tor = (r, t) => new THREE.TorusGeometry(r, t, 16, 56);
  const pBot = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), bot = grp(craft, 0, 0, 0), k1 = kit(pBot);
  const cEye = new THREE.Color(0.55, 2.6, 3.6), cCore = new THREE.Color(5, 1.7, 0.35);
  const head = grp(bot, 0, 5.78, 0), eyes = [];
  add(bot, cyl(0.34, 0.42, 0.5), k1.steel, 0, 5.74, 0);
  for (const y of [5.62, 5.74, 5.86]) add(bot, tor(0.38, 0.045), k1.dark, 0, y, 0, Math.PI / 2);
  add(head, rbox(2.06, 1.5, 1.62, 0.56, 8), k1.white, 0, 0.82, 0);
  add(head, rbox(1.68, 0.94, 0.5, 0.34, 8), k1.dark, 0, 0.8, 0.62);
  add(head, rbox(1.56, 0.82, 0.5, 0.3, 8), k1.glass, 0, 0.8, 0.655);
  for (const s of [-1, 1]) {
    eyes.push(add(head, rbox(0.23, 0.36, 0.05, 0.1, 4), k1.lamp(cEye), s * 0.36, 0.82, 0.915));
    add(head, cyl(0.36, 0.36, 0.2), k1.orange, s * 1.06, 0.8, 0, 0, 0, Math.PI / 2);
    add(head, cyl(0.22, 0.22, 0.26), k1.steel, s * 1.08, 0.8, 0, 0, 0, Math.PI / 2);
  }
  add(head, rbox(0.7, 0.1, 1, 0.05), k1.orange, 0, 1.55, -0.05);
  add(head, cyl(0.03, 0.045, 0.7, 16), k1.steel, 1.1, 1.3, 0);
  add(head, sph(0.085), k1.lamp(cCore), 1.1, 1.68, 0);
  add(bot, rbox(2.74, 2.04, 1.6, 0.52, 8), k1.white, 0, 4.62, 0);
  add(bot, rbox(1.42, 1.22, 0.3, 0.24, 6), k1.dark, 0, 4.7, 0.7);
  add(bot, tor(0.46, 0.075), k1.steel, 0, 4.75, 0.86);
  add(bot, tor(0.34, 0.03), k1.orange, 0, 4.75, 0.88);
  const core = add(bot, sph(0.3), k1.lamp(cCore), 0, 4.75, 0.78);
  core.scale.z = 0.45;
  core.castShadow = false;
  for (const s of [-1, 1]) {
    add(bot, rbox(0.34, 0.72, 0.12, 0.06), k1.orange, s * 1, 4.85, 0.765);
    for (let i = 0; i < 3; i++) add(bot, rbox(0.34, 0.045, 0.06, 0.02), k1.dark, s * 1, 4.22 - i * 0.1, 0.775);
  }
  add(bot, rbox(1.7, 1.4, 0.5, 0.2, 5), k1.dark, 0, 4.7, -0.86);
  add(bot, rbox(2.3, 0.05, 1.63, 0.02), k1.dark, 0, 3.98, 0);
  add(bot, cyl(0.58, 0.66, 0.55), k1.steel, 0, 3.55, 0);
  for (const y of [3.42, 3.55, 3.68]) add(bot, tor(0.64, 0.05), k1.dark, 0, y, 0, Math.PI / 2);
  add(bot, rbox(1.9, 0.66, 1.14, 0.28, 6), k1.dark, 0, 3.22, 0);
  add(bot, rbox(0.56, 0.4, 0.12, 0.1), k1.orange, 0, 3.22, 0.56);
  const arm = (s) => {
    const a = grp(bot, s * 1.92, 5.28, 0);
    add(a, sph(0.56), k1.orange);
    add(a, cyl(0.3, 0.3, 0.1), k1.steel, s * 0.53, 0, 0, 0, 0, Math.PI / 2);
    add(a, sph(0.36), k1.dark, -s * 0.32, -0.05, 0);
    add(a, cyl(0.24, 0.24, 1), k1.steel, s * 0.05, -0.86, 0);
    add(a, cyl(0.3, 0.27, 0.42), k1.dark, s * 0.05, -0.72, 0);
    const e = grp(a, s * 0.06, -1.4, 0);
    add(e, cyl(0.31, 0.31, 0.62), k1.dark, 0, 0, 0, Math.PI / 2);
    add(e, cyl(0.19, 0.19, 0.68), k1.orange, 0, 0, 0, Math.PI / 2);
    add(e, rbox(0.84, 1.3, 0.9, 0.3, 7), k1.white, 0, -0.72, 0.03);
    add(e, rbox(0.865, 0.13, 0.925, 0.06), k1.orange, 0, -1.08, 0.03);
    add(e, rbox(0.3, 0.5, 0.06, 0.05), k1.dark, 0, -0.62, 0.475);
    add(e, cyl(0.24, 0.24, 0.3), k1.steel, 0, -1.44, 0.03);
    const h = grp(e, 0, -1.62, 0.03);
    add(h, rbox(0.56, 0.4, 0.46, 0.15, 5), k1.dark, 0, -0.02, 0);
    for (let i = -1; i < 2; i++) {
      add(h, rbox(0.145, 0.3, 0.18, 0.07, 3), k1.steel, i * 0.18, -0.33, 0.05);
      add(h, rbox(0.14, 0.24, 0.17, 0.065, 3), k1.dark, i * 0.18, -0.56, 0.07);
    }
    add(h, rbox(0.15, 0.36, 0.17, 0.07, 3), k1.dark, -s * 0.34, -0.2, 0.06, 0, 0, -s * 0.6);
    return { a, e };
  };
  const aL = arm(-1), aR = arm(1);
  for (const s of [-1, 1]) {
    add(bot, cyl(0.27, 0.27, 1.1), k1.steel, s * 0.8, 2.62, 0);
    add(bot, cyl(0.37, 0.31, 0.62), k1.dark, s * 0.8, 2.72, 0);
    add(bot, cyl(0.36, 0.36, 0.66), k1.dark, s * 0.85, 2.08, 0.02, 0, 0, Math.PI / 2);
    add(bot, rbox(0.52, 0.5, 0.34, 0.16, 5), k1.orange, s * 0.86, 2.1, 0.36);
    add(bot, rbox(0.94, 1.46, 1.04, 0.32, 7), k1.white, s * 0.88, 1.24, 0);
    add(bot, rbox(0.34, 0.7, 0.1, 0.05), k1.dark, s * 0.88, 1.24, 0.5);
    add(bot, cyl(0.3, 0.34, 0.24), k1.steel, s * 0.88, 0.62, 0);
    add(bot, rbox(1.2, 0.52, 1.86, 0.24, 6), k1.dark, s * 0.88, 0.36, 0.26);
    add(bot, rbox(1.02, 0.3, 0.7, 0.14, 5), k1.white, s * 0.88, 0.52, 0.74);
    add(bot, rbox(1.16, 0.16, 1.8, 0.07), k1.orange, s * 0.88, 0.1, 0.26);
  }
  const pShip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ship = grp(craft, 0, 0, 0), k2 = kit(pShip);
  {
    const c = document.createElement("canvas");
    c.width = 2048;
    c.height = 2048;
    const x = c.getContext("2d"), Y = (y) => 2048 * (1 - (y - 1.7) / 7.7), b = document.createElement("canvas");
    b.width = b.height = 2048;
    const z = b.getContext("2d");
    x.fillStyle = "#eef0f3";
    x.fillRect(0, 0, 2048, 2048);
    z.fillStyle = "#fff";
    z.fillRect(0, 0, 2048, 2048);
    x.fillStyle = "#ff6a10";
    x.fillRect(0, 0, 2048, Y(7.75));
    x.fillRect(0, Y(3.75), 2048, Y(3.45) - Y(3.75));
    x.fillStyle = "#1c2029";
    x.fillRect(0, Y(7.75), 2048, 14);
    x.fillRect(0, Y(2.05), 2048, 2048);
    for (const y of [2.05, 3.1, 4.2, 5, 6.2, 7.1, 7.72, 8.5]) {
      x.fillStyle = "rgba(20,28,44,.42)";
      x.fillRect(0, Y(y), 2048, 4);
      z.fillStyle = "#222";
      z.fillRect(0, Y(y) - 1, 2048, 6);
    }
    for (let i = 0; i < 8; i++) {
      const u = i * 256 + 60;
      x.fillStyle = "rgba(20,28,44,.3)";
      x.fillRect(u, Y(7.1), 4, Y(2.05) - Y(7.1));
      z.fillStyle = "#333";
      z.fillRect(u, Y(7.1), 5, Y(2.05) - Y(7.1));
    }
    for (let i = 0; i < 900; i++) {
      const a = rnd() * 0.05;
      x.fillStyle = `rgba(40,48,66,${a})`;
      x.fillRect(rnd() * 2048, Y(7.6) + rnd() * 1200, 2 + rnd() * 3, 40 + rnd() * 190);
    }
    const text = () => {
      for (const u of [0.645, 0.145]) {
        x.save();
        x.translate(u * 2048, Y(5.55));
        x.rotate(-Math.PI / 2);
        x.fillStyle = "#1b2a52";
        x.font = '800 118px Archivo,"Arial Black",sans-serif';
        x.textAlign = "center";
        x.textBaseline = "middle";
        x.fillText("ABSOLUTE", 0, 0);
        x.restore();
      }
    };
    text();
    const T = new THREE.CanvasTexture(c), Q = new THREE.CanvasTexture(b);
    T.encoding = THREE.sRGBEncoding;
    T.anisotropy = Q.anisotropy = 8;
    if (document.fonts) document.fonts.load("800 100px Archivo").then(() => {
      x.fillStyle = "#eef0f3";
      for (const u of [0.645, 0.145]) x.fillRect(u * 2048 - 74, Y(7.05), 148, Y(4.25) - Y(7.05));
      text();
      T.needsUpdate = true;
    }).catch(() => {
    });
    const pts = [];
    for (let i = 0; i <= 120; i++) {
      const y = lerp(1.7, 9.4, i / 120);
      pts.push(new THREE.Vector2(Math.max(1e-4, prof(y)), y));
    }
    add(ship, new THREE.LatheGeometry(pts, 96, Math.PI, Math.PI * 2), k2.raw("#ffffff", 0.4, 0.05, 0.9, { color: new THREE.Color(1, 1, 1), map: T, bumpMap: Q, bumpScale: 0.02 }));
    add(ship, tor(0.52, 0.09), k2.steel, 0, 5.5, 1.06);
    const w = add(ship, sph(0.46), k2.glass, 0, 5.5, 0.98);
    w.scale.z = 0.45;
    add(ship, tor(0.4, 0.018), k2.lamp(new THREE.Color(0.4, 1.7, 2.4)), 0, 5.5, 1.13);
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + 0.39;
      add(ship, sph(0.035), k2.dark, Math.cos(a) * 0.52, 5.5 + Math.sin(a) * 0.52, 1.14);
    }
    const s = new THREE.Shape();
    s.moveTo(0.7, 1.75);
    s.lineTo(1.5, 0.55);
    s.quadraticCurveTo(1.9, 0.02, 2.42, 0.05);
    s.quadraticCurveTo(2.52, 0.5, 2.46, 1);
    s.quadraticCurveTo(2.2, 2.5, 1.02, 3.9);
    s.lineTo(0.8, 3.9);
    s.closePath();
    const f = new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 5, curveSegments: 26 });
    f.translate(0, 0, -0.065);
    for (let i = 0; i < 4; i++) {
      add(ship, f, k2.orange, 0, 0, 0, 0, i * Math.PI / 2);
      const g = grp(ship, 0, 0, 0);
      g.rotation.y = i * Math.PI / 2;
      add(g, rbox(0.12, 0.95, 0.27, 0.05), k2.steel, 2.44, 0.52, 0);
    }
    add(ship, new THREE.LatheGeometry([[0.42, 1.85], [0.5, 1.7], [0.55, 1.5], [0.68, 1.2], [0.84, 0.88], [0.88, 0.84], [0.8, 0.88], [0.6, 1.3], [0.4, 1.75]].map((p) => new THREE.Vector2(...p)), 56), k2.steel);
    for (const [y, r] of [[1.62, 0.55], [1.42, 0.61], [1.22, 0.7]]) add(ship, tor(r, 0.035), k2.dark, 0, y, 0, Math.PI / 2);
  }
  const throat = add(ship, new THREE.CircleGeometry(0.62, 40), new THREE.MeshBasicMaterial({ color: 0 }), 0, 1.24, 0, Math.PI / 2);
  throat.castShadow = false;
  // the first magnet
  const brushed = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const x = c.getContext("2d");
    x.fillStyle = "#888";
    x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      const g = 90 + rnd() * 110 | 0;
      x.fillStyle = `rgba(${g},${g},${g},.35)`;
      x.fillRect(rnd() * 512 - 60, rnd() * 512, 60 + rnd() * 200, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  })();
  const hero = new THREE.Group();
  craft.add(hero);
  const poleN = lin("#ff4a0c"), poleS = lin("#1f6bff");
  const tipN = new THREE.MeshPhysicalMaterial({ color: poleN, roughness: 0.28, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.06, emissive: poleN, emissiveIntensity: 0 }), tipS = new THREE.MeshPhysicalMaterial({ color: poleS, roughness: 0.28, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.06, emissive: poleS, emissiveIntensity: 0 });
  {
    const u = new THREE.Shape(), O = 0.66, I0 = 0.31, h = 0.42;
    u.moveTo(-O, h);
    u.lineTo(-O, 0);
    u.absarc(0, 0, O, Math.PI, Math.PI * 2, false);
    u.lineTo(O, h);
    u.lineTo(I0, h);
    u.lineTo(I0, 0);
    u.absarc(0, 0, I0, 0, -Math.PI, true);
    u.lineTo(-I0, h);
    u.closePath();
    const g = new THREE.ExtrudeGeometry(u, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.04, bevelSegments: 6, curveSegments: 48 });
    g.translate(0, 0, -0.15);
    const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: lin("#c3cad6"), metalness: 1, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.04, envMapIntensity: 1.5, bumpMap: brushed, bumpScale: 4e-3, emissive: new THREE.Color(0.62, 0.68, 0.82), emissiveIntensity: 0 }));
    hero.add(m);
    const t = rbox(0.44, 0.36, 0.4, 0.045, 4);
    hero.add(Object.assign(new THREE.Mesh(t, tipN)));
    hero.children[1].position.set(-0.485, 0.63, 0);
    hero.add(new THREE.Mesh(t, tipS));
    hero.children[2].position.set(0.485, 0.63, 0);
    hero.children.forEach((o) => {
      o.castShadow = o.receiveShadow = true;
    });
  }
  return { A, B, pBot, bot, cCore, head, eyes, core, aL, aR, pShip, ship, throat, hero, tipN, tipS };
}
