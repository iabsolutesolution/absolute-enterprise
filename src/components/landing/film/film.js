import * as THREE from "three";
import { END, LAUNCH, CUT, clamp, lerp, ss, io, rnd, lin } from "./math.js";
import { createScenery } from "./scenery.js";
import { createParticles } from "./particles.js";
import { createModels, rbox } from "./models.js";
import { createLens } from "./lens.js";
// 랜딩 3D 본체. 장면 번호(0~4, 홈페이지=5)를 sceneAt으로 받아 그 장면까지 재생한 뒤 멈춰 기다린다
// WebGL2를 쓸 수 없으면 오류를 던지므로 부르는 쪽에서 랜딩을 건너뛴다
// 준비 과정이 길어 단계마다 onProgress(0~1)를 부르고 기다린다. 그 사이 isClosed()가 참이 되면 정리하고 멈춘다
export async function createFilm({ canvas, white, reduceMotion, sceneAt, onTick, onLost, onProgress, isClosed }) {
  const small = Math.min(innerWidth, innerHeight) < 560;
  const N = small ? 2400 : 4600;
  let LV = 0;
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  if (!R.capabilities.isWebGL2) {
    R.dispose();
    throw new Error("WebGL2 not available");
  }
  R.outputEncoding = THREE.LinearEncoding;
  R.toneMapping = THREE.NoToneMapping;
  R.localClippingEnabled = true;
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;
  const report = async (value) => {
    await onProgress(value);
    if (!isClosed()) return;
    R.dispose();
    R.forceContextLoss();
    throw new Error("landing closed");
  };
  await report(0.6);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 0.3, 2400);
  const { earthWorld, spaceWorld, SUN, noiseTex, sun, fire, skyMat, sky, envDay, envNight, height, sea, planet, air } = createScenery(R, scene, small);
  await report(0.85);
  const { all, dots } = createParticles(noiseTex);
  const spin = dots(small ? 260 : 620, false);
  earthWorld.add(spin);
  const blast = dots(small ? 170 : 340, false, true);
  earthWorld.add(blast);
  const stars = dots(small ? 1100 : 2400, true);
  spaceWorld.add(stars);
  stars.q.forEach((q, i) => {
    const a = q[0] * 6.283, y = q[1] * 2 - 1, r = Math.sqrt(1 - y * y) * 900, b = 0.2 + Math.pow(q[2], 3) * 0.9;
    stars.put(i, Math.cos(a) * r, y * 900, Math.sin(a) * r, 0.75 + q[3] * 0.35, 0.85, 1.1 - q[3] * 0.3, b, (q[2] > 0.97 ? 8 : 2.8) + q[3] * 1.6);
  });
  stars.flush();
  const craft = new THREE.Group();
  scene.add(craft);
  const { A, B, pBot, bot, cCore, head, eyes, core, aL, aR, pShip, ship, throat, hero, tipN, tipS } = createModels(craft, N);
  const lens = createLens(R, scene, cam);
  // cubes
  const cubeG = rbox(1, 1, 1, 0.13, 1);
  const glow = new Float32Array(N);
  cubeG.setAttribute("g", new THREE.InstancedBufferAttribute(glow, 1));
  const cubeM = new THREE.MeshStandardMaterial({ color: lin("#d5dae3"), metalness: 1, roughness: 0.2, envMapIntensity: 1.25 });
  cubeM.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float g;varying float vg;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvg=g;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vg;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=vg>0.?vec3(3.4,1.05,.16)*vg:vColor*-vg;");
  };
  const M = new THREE.InstancedMesh(cubeG, cubeM, N);
  M.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3).fill(1), 3);
  const tint = M.instanceColor.array;
  craft.add(M);
  M.castShadow = M.receiveShadow = true;
  M.frustumCulled = false;
  const halo = dots(1, true);
  craft.add(halo);
  // engine
  const flame = dots(small ? 300 : 560, true);
  craft.add(flame);
  const jet = (() => {
    const g = new THREE.CylinderGeometry(0.62, 0.16, 1, 40, 24, true);
    g.translate(0, -0.5, 0);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { t: { value: 0 }, p: { value: 0 }, n: { value: noiseTex } },
      vertexShader: "varying vec2 u;varying vec3 a,b;uniform float t;void main(){u=uv;vec3 p=position;p.xz*=1.+.10*sin(p.y*26.+t*40.)*(-p.y);vec4 q=modelViewMatrix*vec4(p,1.);a=normalize(normalMatrix*normal);b=normalize(-q.xyz);gl_Position=projectionMatrix*q;}",
      fragmentShader: "varying vec2 u;varying vec3 a,b;uniform float t,p;uniform sampler2D n;void main(){float y=clamp(1.-u.y,0.,.999);float k=texture2D(n,vec2(u.x*.5,u.y*.4+t*1.6)).b;float f=pow(abs(dot(normalize(a),normalize(b))),1.4);float e=f*pow(1.-y,1.3)*(.55+k*.9);vec3 c=mix(vec3(5.,3.6,2.4),vec3(3.2,.75,.08),smoothstep(.05,.6,y));gl_FragColor=vec4(c*e*p,1.);}"
    }));
    m.position.y = 1;
    m.renderOrder = 4;
    craft.add(m);
    return m;
  })();
  const I = Array.from({ length: N }, () => {
    const L2 = 2.6 + Math.floor(rnd() * 4) * 1.35, pl = Math.floor(rnd() * 14) / 14 * Math.PI * 2, u = rnd() * 2 - 1, a = rnd() * 6.283, r = 34 + rnd() * 40, q = Math.sqrt(1 - u * u);
    return { L: L2, pl, th: rnd(), far: [Math.cos(a) * q * r, 6 + Math.abs(u) * r * 0.7, Math.sin(a) * q * r], d: rnd(), ax: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), sp: rnd() * 6.283, k: rnd() };
  });
  const field = (i, o) => {
    const q = I[i], th = 0.16 + (q.th + LV * 0.05) % 1 * (Math.PI - 0.32), s = Math.sin(th), r = q.L * s * s, ph = q.pl + LV * 0.16;
    const y = r * s * Math.cos(ph);
    o[0] = -r * Math.cos(th) * 2.05;
    o[1] = 4.75 + (y < 0 ? y * 0.56 : y * 0.74);
    o[2] = r * s * Math.sin(ph);
    o[3] = Math.cos(th);
  };
  const lines = (() => {
    const pl = small ? 10 : 14, Ls = [2.6, 3.95, 5.3, 6.65], sg = 54, sd = 5, p = [], x = [];
    for (const l of Ls) for (let j = 0; j < pl; j++) {
      const o = p.length / 4;
      for (let i = 0; i <= sg; i++) for (let k = 0; k < sd; k++) p.push(i / sg, l, j / pl * 6.283, k / sd * 6.283);
      for (let i = 0; i < sg; i++) for (let k = 0; k < sd; k++) {
        const a = o + i * sd + k, b = o + i * sd + (k + 1) % sd;
        x.push(a, b, a + sd, b, b + sd, a + sd);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("f", new THREE.Float32BufferAttribute(p, 4));
    g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(p.length / 4 * 3), 3));
    g.setIndex(x);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { t: { value: 0 }, a: { value: 0 } },
      vertexShader: `attribute vec4 f;uniform float t;varying float c,h;vec3 P(float u){float th=.10+u*2.9416,s=sin(th),r=f.y*s*s,ph=f.z+t*.16,y=r*s*cos(ph);return vec3(-r*cos(th)*2.05,4.75+(y<0.?y*.56:y*.74),r*s*sin(ph));}
 void main(){vec3 p=P(f.x),d=normalize(P(f.x+.01)-P(f.x-.01)),n=normalize(cross(d,vec3(.13,.31,.94))),b=cross(d,n);c=cos(.10+f.x*2.9416);h=f.x+f.y*.37+f.z*.21;gl_Position=projectionMatrix*modelViewMatrix*vec4(p+(n*cos(f.w)+b*sin(f.w))*.017,1.);}`,
      fragmentShader: `varying float c,h;uniform float t,a;void main(){vec3 k=mix(vec3(.05,.42,2.2),vec3(2.4,.26,.03),smoothstep(-.35,.35,c));float w=.32+1.5*pow(.5+.5*sin(h*14.-t*3.2),5.);gl_FragColor=vec4(k*w*a,1.);}`
    }));
    m.frustumCulled = false;
    m.renderOrder = 2;
    craft.add(m);
    return m;
  })();
  const botLine = (t2) => t2 < 13 ? (t2 - 8.75) / 0.85 * 8 : 8 - (t2 - 13) / 0.6 * 8.6, shipLine = (t2) => 9.8 - (t2 - 14.4) / 0.7 * 10.2;
  const dum = new THREE.Object3D(), a3 = [0, 0, 0], b3 = [0, 0, 0];
  const place = (t2) => {
    const show = t2 > 3.2 && t2 < 9.75 || t2 >= 13 && t2 < 15.2;
    M.visible = show;
    if (!show) return;
    const ln = botLine(t2), sl = shipLine(t2);
    for (let i = 0; i < N; i++) {
      const q = I[i];
      let k, x, y, z, s, ang = 0, g = 0, pole = 0;
      const e = A.at[i], f = B.at[i], big = 0.15 * (0.65 + q.k * 0.7);
      if (t2 < 7.4) {
        k = io(clamp((t2 - 3.2 - q.d * 1.5) / 1.5));
        field(i, b3);
        const w = (1 - k) * 2.6, cs = Math.cos(w), sn = Math.sin(w);
        x = lerp(q.far[0] * cs - q.far[2] * sn, b3[0], k);
        y = lerp(q.far[1], b3[1], k);
        z = lerp(q.far[0] * sn + q.far[2] * cs, b3[2], k);
        s = big * ss(0, 0.12, k);
        ang = LV * 1.8 + q.sp;
        pole = ss(0.45, 1, k);
      } else if (t2 < 13) {
        k = io(clamp((t2 - 7.4 - e[1] / 7.4 * 0.85 - q.d * 0.25) / 1.05));
        field(i, a3);
        const m = Math.sin(k * Math.PI) * 1.1;
        x = lerp(a3[0], e[0], k) + q.ax.x * m;
        y = lerp(a3[1], e[1], k) + q.ax.y * m;
        z = lerp(a3[2], e[2], k) + q.ax.z * m;
        s = lerp(big, A.v * 0.9, k);
        ang = (1 - k) * (LV * 1.8 + q.sp);
        pole = 1 - ss(0, 0.7, k);
        if (e[1] < ln - 0.1 && k > 0.9) s = 0;
        g = k * Math.exp(-Math.abs(e[1] - ln) * 2.6) * 0.8;
        if (pole > 0.02) g = 0;
      } else {
        const d = clamp((7.6 - e[1]) / 7.6) * 0.6 + q.d * 0.14;
        k = io(clamp((t2 - 13 - d) / 1.2));
        const m = 1 + Math.sin(k * Math.PI) * 0.85, w = Math.sin(k * Math.PI) * 1.1, px = lerp(e[0], f[0], k) * m, pz = lerp(e[2], f[2], k) * m;
        x = px * Math.cos(w) - pz * Math.sin(w);
        z = px * Math.sin(w) + pz * Math.cos(w);
        y = lerp(e[1], f[1], k) + Math.sin(k * Math.PI) * 0.7;
        s = lerp(A.v, B.v, k) * (0.9 - Math.sin(k * Math.PI) * 0.15);
        ang = k > 0 && k < 1 ? k * Math.PI * 2 : 0;
        if (e[1] < ln) s = 0;
        if (k > 0.9 && f[1] > sl + 0.1) s = 0;
        g = (1 - k) * Math.exp(-Math.abs(e[1] - ln) * 2.4) * 0.8 + k * Math.exp(-Math.abs(f[1] - sl) * 2.4) * 0.8;
      }
      dum.position.set(x, y, z);
      dum.quaternion.setFromAxisAngle(q.ax, ang);
      dum.scale.setScalar(Math.max(s, 1e-5));
      dum.updateMatrix();
      M.setMatrixAt(i, dum.matrix);
      if (pole > 0) {
        const c = t2 < 7.4 ? b3[3] : a3[3], n = ss(-0.16, 0.2, c), w = pole * ss(0.03, 0.24, Math.abs(c));
        tint[i * 3] = lerp(1, lerp(0.07, 1.5, n), w);
        tint[i * 3 + 1] = lerp(1, lerp(0.34, 0.17, n), w);
        tint[i * 3 + 2] = lerp(1, lerp(1.7, 0.03, n), w);
        g = -w * 0.55;
      } else tint[i * 3] = tint[i * 3 + 1] = tint[i * 3 + 2] = 1;
      glow[i] = g;
    }
    M.instanceColor.needsUpdate = true;
    M.instanceMatrix.needsUpdate = true;
    cubeG.attributes.g.needsUpdate = true;
  };
  // camera path
  const KEY = [
    [0, [46, 16, 66], [0, -5, 0]],
    [2.6, [6.2, 2.6, 9.6], [0, 0.95, 0]],
    [3.4, [6.4, 2.6, 10.6], [0, 1.3, 0]],
    [5.4, [11, 5.2, 17.5], [0, 4, 0]],
    [7.2, [2, 4.4, 19.5], [0, 4.1, 0]],
    [9.4, [-6.2, 2.7, 14.2], [2.2, 3.9, 0, 1]],
    [11.3, [-2.6, 2.9, 13.8], [2.7, 3.9, 0, 1]],
    [12.8, [4.5, 2.4, 15.5], [0, 4, 0]],
    [14.4, [11, 2, 14.5], [0, 4.5, 0]],
    [16.6, [9.2, 1.5, 15.5], [0, 4.8, 0]]
  ];
  const cr = (a, b, c, d, k) => 0.5 * (2 * b + (-a + c) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (-a + 3 * b - 3 * c + d) * k * k * k);
  const P = new THREE.Vector3(), L = new THREE.Vector3();
  const rise = (t2) => {
    const u = Math.max(0, t2 - LAUNCH);
    return u * u * 2.1 + Math.pow(u, 3.6) * 2.1;
  };
  const shot = (t2) => {
    if (t2 < LAUNCH) {
      let i = 0;
      while (i < KEY.length - 2 && t2 >= KEY[i + 1][0]) i++;
      const a = KEY[Math.max(0, i - 1)], b = KEY[i], c = KEY[i + 1], d = KEY[Math.min(KEY.length - 1, i + 2)], k = clamp((t2 - b[0]) / (c[0] - b[0]));
      P.set(...[0, 1, 2].map((j) => cr(a[1][j], b[1][j], c[1][j], d[1][j], k)));
      const w = (q) => (j) => q[2][j] * (j || cam.aspect > 1.2 ? 1 : 0);
      const A2 = w(a), B2 = w(b), C2 = w(c), D2 = w(d);
      L.set(...[0, 1, 2].map((j) => cr(A2(j), B2(j), C2(j), D2(j), k)));
    } else if (t2 < CUT) {
      const u = t2 - LAUNCH, y = rise(t2);
      P.set(9.2 + u * 2.6, 1.5 + y * 0.62, 15.5 + u * 4);
      L.set(0, 4.8 + y * (1 - 0.06 * u), 0);
    } else {
      const u = clamp((t2 - CUT) / (END - CUT));
      P.set(lerp(-3, 0, ss(0, 1, u)), lerp(4, 3.2, u), lerp(20, 23, u));
      L.set(lerp(1.5, 0, u), lerp(1.8, 1.2, u), 0);
    }
    const narrow = cam.aspect < 1 ? lerp(1.75, 1.2, clamp(cam.aspect)) : 1;
    if (t2 < CUT) {
      P.sub(L).multiplyScalar(narrow).add(L);
      if (t2 > 2) P.y = Math.max(P.y, height(P.x, P.z) + 1.2);
    }
    const sh = ss(15.2, 16.4, t2) * (1 - ss(18.2, 19.6, t2)) * 0.11;
    P.x += Math.sin(LV * 61) * sh + Math.sin(LV * 0.31) * 0.2;
    P.y += Math.sin(LV * 73 + 1) * sh + Math.sin(LV * 0.23) * 0.1;
    cam.position.copy(P);
    cam.lookAt(L);
  };
  // giant word behind the summit
  const wc = document.createElement("canvas");
  wc.width = 2048;
  wc.height = 420;
  const wt = new THREE.CanvasTexture(wc);
  const word = new THREE.Mesh(new THREE.PlaneGeometry(1, 420 / 2048), new THREE.MeshBasicMaterial({ map: wt, transparent: true, depthWrite: false, fog: false, color: new THREE.Color(1.5, 1.44, 1.4) }));
  word.renderOrder = 2;
  scene.add(word);
  const paint = () => {
    const x = wc.getContext("2d");
    x.clearRect(0, 0, 2048, 420);
    x.fillStyle = "#fff";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.font = '800 330px Archivo,"Arial Black",sans-serif';
    x.fillText("ABSOLUTE", 1024, 225, 2e3);
    wt.needsUpdate = true;
  };
  paint();
  if (document.fonts) document.fonts.load("800 100px Archivo").then(paint).catch(() => {
  });
  const dirv = new THREE.Vector3(), upv = new THREE.Vector3();
  const setWord = (t2) => {
    const a = ss(1.5, 2.6, t2) * (1 - ss(3.3, 4.2, t2));
    word.visible = a > 0;
    if (!a) return;
    const D = 46, wd = 2 * D * Math.tan(cam.fov * Math.PI / 360) * cam.aspect;
    cam.getWorldDirection(dirv);
    upv.set(0, 1, 0).applyQuaternion(cam.quaternion);
    word.position.copy(cam.position).addScaledVector(dirv, D).addScaledVector(upv, wd * 0.05 + D * 0.06);
    word.quaternion.copy(cam.quaternion);
    word.scale.setScalar(wd * 0.88);
    word.material.opacity = a * 0.97;
  };
  const fog = new THREE.Fog(new THREE.Color(0.44, 0.36, 0.47), 60, 820);
  let mx = 0, my = 0, hx = 0, hy = 0;
  const onPointer = (e) => {
    mx = e.clientX / innerWidth * 2 - 1;
    my = e.clientY / innerHeight * 2 - 1;
  };
  const draw = (t2, live2) => {
    LV = live2;
    const space = t2 >= CUT;
    earthWorld.visible = !space;
    spaceWorld.visible = space || t2 > LAUNCH + 1.4;
    planet.visible = air.visible = space;
    scene.environment = space ? envNight : envDay;
    skyMat.uniforms.s.value = space ? 1 : ss(LAUNCH + 1, CUT, t2) * 0.5;
    skyMat.uniforms.t.value = live2;
    scene.fog = space ? null : fog;
    sea.material.uniforms.t.value = live2;
    planet.material.uniforms.t.value = live2;
    place(t2);
    {
      const a = ss(4.4, 6.2, t2) * (1 - ss(7.4, 8.3, t2));
      lines.visible = a > 0;
      lines.material.uniforms.a.value = a;
      lines.material.uniforms.t.value = live2;
    }
    pBot.constant = t2 < 8.7 ? -1 : t2 < 9.75 ? botLine(t2) : t2 < 13 ? 99 : botLine(t2);
    bot.visible = t2 > 8.7 && t2 < 13.7;
    pShip.constant = t2 < 14.4 ? -99 : t2 < 15.2 ? -shipLine(t2) : 9999;
    ship.visible = t2 > 14.35;
    const up = ss(10, 10.6, t2) * (1 - ss(12.1, 12.7, t2));
    aR.a.rotation.z = up * 2.3;
    aR.e.rotation.z = up * (0.42 + Math.sin(live2 * 8.5) * 0.4);
    aL.a.rotation.z = -up * (0.16 + Math.sin(live2 * 2.1) * 0.05) - 0.03;
    aL.e.rotation.z = 0.04;
    hx = lerp(hx, mx, 0.06);
    hy = lerp(hy, my, 0.06);
    const lk = ss(9.7, 10.4, t2) * (1 - ss(12.6, 13, t2));
    head.rotation.set(hy * 0.16 * lk, (hx * 0.45 + 0.12) * lk, up * Math.sin(live2 * 2.2) * 0.07);
    {
      const b = live2 % 3.7, c = b < 0.16 ? Math.abs(b - 0.08) / 0.08 : 1;
      eyes.forEach((e) => e.scale.y = Math.max(0.08, c * ss(9.5, 9.8, t2)));
      core.material.color.copy(cCore).multiplyScalar(0.8 + Math.sin(live2 * 2.4) * 0.2);
    }
    {
      const a = ss(3.3, 5.2, t2), b = ss(7.6, 9.1, t2);
      hero.visible = t2 < 9.4;
      const y = lerp(lerp(1.04 + Math.sin(live2 * 1.6) * 0.05, 3.55, a), 4.75, b), z = lerp(0, 0.5, b);
      hero.position.set(0, y, z);
      hero.scale.setScalar(lerp(lerp(0.98, 2.5, a), 0.3, b));
      {
        const q = (1 - b) * (1 - a);
        hero.rotation.set(0.1 * q - 0.04 * a, (Math.sin(live2 * 0.45) * 0.42 + 0.62) * q + 0.12 * a * (1 - b), (0.16 + Math.sin(live2 * 0.7) * 0.04) * q);
      }
      tipN.emissiveIntensity = tipS.emissiveIntensity = ss(3.4, 4.8, t2) * 1.5 + b * 2;
      hero.children[0].material.emissiveIntensity = ss(3.6, 5, t2) * 0.62;
      halo.put(0, 0, y, z, 1, 0.42, 0.1, ss(3.4, 4.6, t2) * (1 - ss(7, 9, t2)) * 0.16, 7 + Math.sin(live2 * 4) * 0.4);
      halo.flush();
    }
    {
      let y = 0, rx = 0, rz = 0, x = 0, z = 0, ry = 0;
      if (t2 < 13) {
        const hop = (k) => {
          const u = clamp((t2 - k) / 0.62);
          return u > 0 && u < 1 ? 4 * u * (1 - u) : 0;
        };
        y = hop(11.45) * 1.1 + hop(12.1) * 0.7;
        ry = ss(7.4, 9.4, t2) * -0.12;
        const w = t2 - 9.7;
        if (w > 0) rz = 0.17 * Math.sin(w * 8.5) * Math.exp(-w * 2.7);
      } else if (!space) {
        ry = lerp(-0.12, 0, ss(13, 15, t2));
        y = rise(t2);
        const j = ss(15.2, 16.4, t2) * 0.028 * (1 - ss(17, 18, t2));
        x = Math.sin(live2 * 88) * j;
        z = Math.sin(live2 * 97) * j;
      } else {
        const u = clamp((t2 - CUT) / (END - CUT - 0.3)), e = Math.pow(u, 1.7);
        x = lerp(-7.5, 27, e);
        y = lerp(-7, 17, Math.pow(u, 1.45));
        z = lerp(4, -105, Math.pow(u, 2.4));
        rz = lerp(-0.5, -0.85, u);
        rx = lerp(-0.18, -0.9, u);
        ry = live2 * 0.12 - 0.5;
      }
      craft.position.set(x, y, z);
      craft.rotation.set(rx, ry, rz, "ZXY");
    }
    {
      const p = ss(15.2, 16.5, t2), len = lerp(3, space ? 9 : 12, ss(16, 18, t2)), fl = 0.85 + Math.sin(live2 * 47) * 0.08 + Math.sin(live2 * 31) * 0.07;
      flame.visible = jet.visible = p > 0;
      throat.material.color.setRGB((space ? 2.4 : 5) * p * fl, (space ? 1 : 2.1) * p * fl, (space ? 0.3 : 0.5) * p * fl);
      fire.position.set(craft.position.x, craft.position.y + (space ? -1 : Math.max(0.5 - craft.position.y, -1.5)), craft.position.z);
      fire.intensity = space ? 0 : p * fl * 16 * (1 - ss(17.6, 18.8, t2));
      if (p > 0) {
        jet.scale.set(1, Math.min(len * 0.62, space ? 99 : craft.position.y + 0.95), 1);
        jet.material.uniforms.t.value = live2;
        jet.material.uniforms.p.value = p * (space ? 0.42 : 1) * fl;
        flame.material.blending = space ? THREE.AdditiveBlending : THREE.NormalBlending;
        flame.q.forEach((q, i) => {
          const a = (live2 * (1.5 + q[3]) + q[0]) % 1, r = (0.1 + a * 0.5) * Math.sqrt(q[1]), h = q[2] * 6.283;
          let fy = 0.95 - a * len * p, fr = r;
          if (!space && craft.position.y + fy < 0.2) {
            fr += (0.2 - craft.position.y - fy) * 0.62;
            fy = 0.2 - craft.position.y + q[1] * 0.5;
          }
          flame.put(i, Math.cos(h) * fr, fy, Math.sin(h) * fr, lerp(space ? 1.5 : 4.2, 1.5, a), lerp(space ? 1.1 : 2, 0.22, a), lerp(space ? 0.8 : 0.6, 0.02, a), (1 - a) * (1 - a) * (space ? 0.16 : 0.42) * p, lerp(1.1, 0.5, a) * (0.7 + p * 0.5));
        });
        flame.flush();
      }
    }
    if (!space) {
      spin.q.forEach((q, i) => {
        const a = (q[0] + live2 * (0.05 + q[3] * 0.05)) % 1;
        spin.put(i, (a - 0.5) * 46, q[1] * 9 - 2.2 + Math.sin(live2 * 1.3 + q[2] * 9) * 0.5 + a * 2, (q[2] - 0.5) * 30, 1.25, 0.95, 0.75, Math.sin(a * Math.PI) * 0.5, 0.035 + q[3] * q[3] * 0.09);
      });
      spin.flush();
      const p = ss(15.2, 16.3, t2), f = 1 - ss(18.4, 19.6, t2);
      blast.visible = p > 0;
      if (p > 0) {
        const near = ss(16.4, 17.6, t2);
        blast.q.forEach((q, i) => {
          const a = (live2 * (0.26 + q[3] * 0.16) + q[0]) % 1, h = q[1] * 6.283, r = 1.9 + Math.pow(a, 0.6) * lerp(9, 19, near), px = Math.cos(h) * r, pz = Math.sin(h) * r, hot = Math.exp(-a * 7) * (1 - ss(17.4, 18.4, t2));
          blast.put(i, px, Math.max(height(px, pz), -9) * 0.8 + 0.5 + a * (1.4 + q[2] * 4.2), pz, 0.95 + hot * 2.4, 0.8 + hot * 0.6, 0.76 - hot * 0.3, Math.sin(Math.min(1, a * 1.4) * Math.PI * 0.72) * (1 - a) * 0.9 * p * f, 3 + a * 8 + q[2] * 1.5);
        });
        blast.flush();
      }
      sun.position.copy(SUN).multiplyScalar(60);
      sun.position.y += craft.position.y;
      sun.target.position.set(0, craft.position.y + 2, 0);
      sun.color.copy(lin("#ffd2a6"));
      sun.intensity = 4;
    } else {
      sun.position.set(-40, 46, 24).add(craft.position);
      sun.target.position.copy(craft.position);
      sun.color.setRGB(1, 0.96, 0.9);
      sun.intensity = 3;
    }
    white.style.opacity = 0.97 * ss(CUT - 0.6, CUT - 0.04, t2) * (1 - ss(CUT + 0.02, CUT + 0.7, t2));
    shot(t2);
    setWord(t2);
    sky.position.copy(cam.position);
    stars.position.copy(cam.position);
    lens.render(live2);
  };
  // 재생: START는 장면 시작, HOLD는 다음 스크롤을 기다리는 지점(초)
  const START = [0, 3.4, 7.4, 12.6, 16.6, 16.6], HOLD = [3.1, 7.2, 11.3, 16.5, END, END];
  let t = 0, last = 0, live = 0, Q = 1, slow = 0, cnt = 0, ups = 0, raf = 0;
  const size = () => {
    const w = innerWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, small ? 1.4 : 1.5) * Q, W = Math.round(w * d), H = Math.round(h * d);
    R.setPixelRatio(1);
    R.setSize(W, H, false);
    lens.setSize(W, H);
    cam.aspect = w / h;
    cam.fov = w < h ? 50 : 42;
    cam.updateProjectionMatrix();
    for (const o of all) o.material.uniforms.k.value = H / (2 * Math.tan(cam.fov * Math.PI / 360));
  };
  const step = (d, i) => {
    const h = HOLD[i];
    if (reduceMotion) {
      t = i === 2 ? 10.9 : h;
      return;
    }
    if (i === 5 && t < CUT - 0.1) t = CUT - 0.1;
    if (t > h + 0.02) t = Math.max(h, t - d * 7);
    else t = Math.min(h, t + d * (t < START[i] - 0.05 ? 4 : 1));
  };
  // 느린 기기에서는 해상도를 낮추고, 여유가 생기면 다시 올린다
  const tune = (raw) => {
    if (raw >= 400 || document.hidden) return;
    slow += raw;
    if (++cnt < 50) return;
    const a = slow / 50;
    slow = cnt = 0;
    if (a > 30 && Q > 0.7) {
      Q = Math.max(0.7, Q * 0.85);
      size();
    } else if (a < 17.5 && Q < 1 && ups < 2) {
      ups++;
      Q = Math.min(1, Q / 0.85);
      size();
    }
  };
  // 화면에 표시할 고도(m)
  const altitude = () => t < LAUNCH ? 8849 : t < CUT ? 8849 + Math.pow((t - LAUNCH) / (CUT - LAUNCH), 2.4) * 61e3 : lerp(1e5, 408e3, ss(CUT, END, t));
  const loop = (n) => {
    raf = requestAnimationFrame(loop);
    const raw = n - last, d = Math.min(0.05, raw / 1e3);
    last = n;
    if (!reduceMotion) live += d;
    const { index, visible } = sceneAt();
    step(d, index);
    onTick(altitude());
    if (visible) {
      draw(t, live);
      tune(raw);
    }
  };
  const lost = (e) => {
    e.preventDefault();
    onLost();
  };
  await report(1);
  canvas.addEventListener("webglcontextlost", lost);
  addEventListener("pointermove", onPointer, { passive: true });
  addEventListener("resize", size);
  size();
  draw(0, 0);
  last = performance.now();
  raf = requestAnimationFrame(loop);
  const restart = () => {
    t = 0;
  };
  const finish = () => {
    t = END;
  };
  const dispose = () => {
    cancelAnimationFrame(raf);
    canvas.removeEventListener("webglcontextlost", lost);
    removeEventListener("pointermove", onPointer);
    removeEventListener("resize", size);
    scene.traverse((o) => {
      o.geometry?.dispose();
      [].concat(o.material ?? []).forEach((m) => {
        m.map?.dispose();
        m.bumpMap?.dispose();
        m.dispose();
      });
    });
    noiseTex.dispose();
    envDay.dispose();
    envNight.dispose();
    lens.dispose();
    R.dispose();
    R.forceContextLoss();
  };
  return { restart, finish, dispose };
}
