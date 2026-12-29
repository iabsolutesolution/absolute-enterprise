import * as THREE from "three";
import { clamp, lerp, ss, vn, ridge, lin } from "./math.js";
// 배경: 하늘, 조명, 설산, 구름바다, 지구
export function createScenery(R, scene, small) {
  const earthWorld = new THREE.Group(), spaceWorld = new THREE.Group();
  scene.add(earthWorld, spaceWorld);
  const SUN = new THREE.Vector3(-0.78, 0.27, 0.34).normalize();
  // one tiling noise texture feeds rock, snow, clouds, smoke and sky: rg slope, b soft noise, a ridged noise
  const noiseTex = (() => {
    const S = 512, H = new Float32Array(S * S), D = new Float32Array(S * S), hs = (x, y, p, o) => {
      const s = Math.sin((x % p + p) % p * 127.1 + (y % p + p) % p * 311.7 + o * 74.7) * 43758.5453;
      return s - Math.floor(s);
    };
    for (let o = 0, p = 4, a = 0.5; o < 7; o++, p *= 2, a *= 0.52) {
      const T = new Float32Array(p * p);
      for (let y = 0; y < p; y++) for (let x = 0; x < p; x++) T[y * p + x] = hs(x, y, p, o);
      for (let y = 0; y < S; y++) {
        const v = y / S * p, j = Math.floor(v), g = v - j, gg = g * g * g * (g * (g * 6 - 15) + 10), j0 = j * p, j1 = (j + 1) % p * p;
        for (let x = 0; x < S; x++) {
          const u = x / S * p, i = Math.floor(u), f = u - i, ff = f * f * f * (f * (f * 6 - 15) + 10), i1 = (i + 1) % p;
          const n = lerp(lerp(T[j0 + i], T[j0 + i1], ff), lerp(T[j1 + i], T[j1 + i1], ff), gg);
          H[y * S + x] += n * a;
          D[y * S + x] += Math.pow(1 - Math.abs(n * 2 - 1), 2) * a;
        }
      }
    }
    const d = new Uint8Array(S * S * 4), at = (x, y) => H[(y + S) % S * S + (x + S) % S] * 0.6 + D[(y + S) % S * S + (x + S) % S] * 0.4;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      d[i * 4] = clamp((at(x + 1, y) - at(x - 1, y)) * 4 + 0.5) * 255;
      d[i * 4 + 1] = clamp((at(x, y + 1) - at(x, y - 1)) * 4 + 0.5) * 255;
      d[i * 4 + 2] = clamp((H[i] - 0.18) / 0.68) * 255;
      d[i * 4 + 3] = clamp(D[i] * 1.02) * 255;
    }
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  })();
  // light
  const sun = new THREE.DirectionalLight(lin("#ffd2a6"), 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 15, bottom: -10, near: 1, far: 120 });
  sun.shadow.bias = -5e-4;
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 3;
  const fire = new THREE.PointLight(lin("#ff8a33"), 0, 46, 2);
  scene.add(sun, sun.target, fire);
  // sky
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { s: { value: 0 }, d: { value: SUN }, n: { value: noiseTex }, t: { value: 0 } },
    vertexShader: "varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 v;uniform float s,t;uniform vec3 d;uniform sampler2D n;void main(){vec3 q=normalize(v);float y=q.y;
float a=dot(normalize(q.xz+1e-4),normalize(d.xz))*.5+.5;
vec3 hz=mix(vec3(.42,.30,.40),vec3(1.25,.52,.20),a*a);vec3 c=mix(hz,mix(vec3(.17,.21,.42),vec3(.50,.36,.38),a*a),smoothstep(-.02,.16,y));c=mix(c,vec3(.035,.085,.25),smoothstep(.10,.62,y));c=mix(c,vec3(.012,.035,.13),smoothstep(.5,1.,y));
float g=max(dot(q,d),0.);c+=vec3(1.1,.42,.12)*pow(g,8.)*.55+vec3(1.3,.75,.35)*pow(g,90.)*1.1+vec3(1.,.82,.55)*pow(g,2600.)*42.;
if(y>.01){vec2 p=q.xz/(y+.13);float k=texture2D(n,p*vec2(.05,.16)+vec2(t*.0006,0.)).b*.62+texture2D(n,p*vec2(.17,.42)+.3).b*.38;k=smoothstep(.53,.86,k)*smoothstep(.03,.2,y);c=mix(c,mix(vec3(.55,.40,.48),vec3(1.7,.85,.48),a*a)*(.55+.5*g),k*.6);}
c=mix(c,vec3(.36,.33,.46),smoothstep(.0,-.25,y));
vec3 sp=vec3(.0012,.0022,.007)+vec3(.003,.006,.022)*smoothstep(.5,-.5,y);gl_FragColor=vec4(mix(c,sp,s),1.);
#include <encodings_fragment>
}`
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1700, 48, 32), skyMat);
  scene.add(sky);
  const pm = new THREE.PMREMGenerator(R);
  const envDay = (() => {
    const e = new THREE.Scene();
    e.add(new THREE.Mesh(new THREE.SphereGeometry(40, 48, 32), skyMat));
    const g = new THREE.Mesh(new THREE.CircleGeometry(38, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.27, 0.27, 0.37), side: THREE.DoubleSide }));
    g.rotation.x = -Math.PI / 2;
    g.position.y = -3;
    e.add(g);
    {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(36, 36, 6.5, 64, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.035, 0.04, 0.065), side: THREE.DoubleSide }));
      w.position.y = -1.2;
      e.add(w);
    }
    return pm.fromScene(e, 0.012).texture;
  })();
  const envNight = (() => {
    const e = new THREE.Scene(), b = (c, x, y, z, a, h, d) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(a, h, d), new THREE.MeshBasicMaterial({ color: c }));
      m.position.set(x, y, z);
      e.add(m);
    };
    e.add(new THREE.Mesh(new THREE.SphereGeometry(60, 24, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.012, 0.02, 0.05), side: THREE.BackSide })));
    b(new THREE.Color(0.22, 0.5, 1.1), 0, -34, 0, 90, 3, 90);
    b(new THREE.Color(9, 8.4, 7.6), -30, 30, 14, 14, 14, 14);
    return pm.fromScene(e, 0.02).texture;
  })();
  // mountain: heights, then sun shadows traced across it
  const RID = [2.75, 0.35, -1.55];
  const height = (x, z) => {
    const r = Math.hypot(x, z), a = Math.atan2(z, x);
    let k = 0;
    for (const q of RID) k = Math.max(k, Math.pow(Math.max(0, Math.cos(a - q + Math.sin(r * 0.09) * 0.18)), 7));
    const w = ss(3.6, 15, r);
    let y = -Math.pow(Math.max(0, r - 3.2), 0.97) * (1.12 - 0.52 * k) * ss(2.6, 6.5, r);
    y += (ridge(x * 0.055 + 5, z * 0.055 + 9, 6) - 0.42) * 16 * w * (0.35 + 0.65 * ss(6, 40, r)) + (ridge(x * 0.24, z * 0.24, 4) - 0.4) * 1.5 * w;
    return Math.max(y, -66 + ridge(x * 85e-4 + 31, z * 85e-4 + 17, 7) * 82 * ss(70, 190, r)) + (vn(x * 0.55 + 3, z * 0.55) - 0.5) * 0.34 * ss(1.5, 6, r);
  };
  {
    const rings = small ? 190 : 330, seg = small ? 300 : 560, RM = 680, PW = 2.35, H = new Float32Array((rings + 1) * seg), pos = new Float32Array((rings + 1) * seg * 3), sh = new Float32Array((rings + 1) * seg), idx = [];
    for (let i = 0; i <= rings; i++) {
      const r = RM * Math.pow(i / rings, PW);
      for (let j = 0; j < seg; j++) {
        const a = j / seg * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, n = i * seg + j;
        H[n] = height(x, z);
        pos[n * 3] = x;
        pos[n * 3 + 1] = H[n];
        pos[n * 3 + 2] = z;
      }
    }
    const look = (x, z) => {
      const r = Math.hypot(x, z);
      if (r >= RM * 0.98) return -99;
      const u = Math.pow(r / RM, 1 / PW) * rings, i = Math.min(rings - 1, Math.floor(u)), f = u - i, b = (Math.atan2(z, x) / 6.28318530718 % 1 + 1) % 1 * seg, j = Math.floor(b) % seg, g2 = b - Math.floor(b), k = (j + 1) % seg;
      return lerp(lerp(H[i * seg + j], H[i * seg + k], g2), lerp(H[(i + 1) * seg + j], H[(i + 1) * seg + k], g2), f);
    };
    const sx = SUN.x / Math.hypot(SUN.x, SUN.z), sz = SUN.z / Math.hypot(SUN.x, SUN.z), sl = SUN.y / Math.hypot(SUN.x, SUN.z);
    for (let n = 0; n < sh.length; n++) {
      const x = pos[n * 3], z = pos[n * 3 + 2], y = pos[n * 3 + 1], r = Math.hypot(x, z);
      let o2 = 1, d = 0.5 + r * 0.022;
      for (let k = 0; k < 22; k++) {
        const c = (y + d * sl - look(x + sx * d, z + sz * d)) / (d * 0.16 + 0.1);
        if (c < o2) o2 = c;
        if (o2 < -1) break;
        d *= 1.27;
      }
      sh[n] = lerp(1, ss(-0.6, 1, o2), ss(5, 16, r));
    }
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) {
      const a = i * seg + j, b = i * seg + (j + 1) % seg;
      idx.push(a, b, a + seg, b, b + seg, a + seg);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("sh", new THREE.BufferAttribute(sh, 1));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, envMapIntensity: 0.62, side: THREE.DoubleSide });
    m.onBeforeCompile = (s) => {
      s.uniforms.nt = { value: noiseTex };
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float sh;varying float vS;varying vec3 vW,vN;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvS=sh;vW=position;vN=normal;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying float vS;varying vec3 vW,vN;uniform sampler2D nt;float gS;vec3 gN;
vec4 tri(vec3 b,float k,out vec3 g){vec4 x=texture2D(nt,vW.zy*k),y=texture2D(nt,vW.xz*k),z=texture2D(nt,vW.xy*k);x.rg-=.5;y.rg-=.5;z.rg-=.5;g=vec3(0.,x.g,x.r)*b.x+vec3(y.r,0.,y.g)*b.y+vec3(z.r,z.g,0.)*b.z;return x*b.x+y*b.y+z*b.z;}`).replace("#include <color_fragment>", `vec3 n0=normalize(vN);if(n0.y<0.)n0=-n0;vec3 b=pow(abs(n0),vec3(5.));b/=b.x+b.y+b.z;vec3 g1,g2,g3;float far=length(vW-cameraPosition);
vec3 g4;vec4 a1=tri(b,.0173,g1),a2=tri(b,.11,g2),a4=tri(b,.031,g4),a3=tri(b,.62,g3);float ff=smoothstep(25.,95.,far);a2=mix(a2,a4,ff*.85);g2=mix(g2,g4*1.5,ff*.85);float nr=1.-smoothstep(12.,60.,far);
gS=smoothstep(.60,.74,n0.y+(a1.a-.5)*.42+(a2.a-.5)*.34+(a3.b-.5)*.10*nr);gS=max(gS,1.-smoothstep(4.5,7.5,length(vW.xz)+(a2.b-.5)*3.));
float st=sin(vW.y*1.15+a1.b*9.+vW.x*.12)*.5+.5;vec3 rock=mix(vec3(.022,.026,.038),vec3(.088,.086,.098),a2.b*.7+st*.35);rock*=.55+a3.a*.9;
vec3 snow=vec3(.80,.85,.93)*(.93+.07*a2.b);diffuseColor.rgb=mix(rock,snow,gS);vec4 wd=texture2D(nt,mat2(.86,.5,-.5,.86)*vW.xz*vec2(.045,.21)),wf=texture2D(nt,mat2(.86,.5,-.5,.86)*vW.xz*vec2(.16,.8)+.37);wd.rg-=.5;wf.rg-=.5;
vec3 gr=mix(g1*2.6+g2*2.4+g3*1.3*nr,g1*.6+g2*.55+g3*.55*nr+vec3(wd.r*.4+wf.r*.25,0.,wd.g*1.5+wf.g*.9)*nr*.62,gS);gN=normalize(n0-(gr-dot(gr,n0)*n0));`).replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(.86,.62,gS);").replace("#include <normal_fragment_maps>", "normal=normalize((viewMatrix*vec4(gN,0.)).xyz);").replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
reflectedLight.directDiffuse*=mix(.05,1.,vS);reflectedLight.directSpecular*=vS;reflectedLight.indirectDiffuse*=mix(.72,1.,vS)*mix(vec3(1.),vec3(.92,.98,1.12),gS);
{vec2 c=floor(vW.xz*38.);float r=fract(sin(dot(c,vec2(12.98,78.23)))*43758.5);vec3 f=normalize(vec3(fract(r*17.)-.5,1.,fract(r*91.)-.5));float k=pow(max(dot(reflect(normalize(vW-cameraPosition),f),normalize(vec3(${SUN.x},${SUN.y},${SUN.z}))),0.),160.);reflectedLight.directSpecular+=vec3(1.,.85,.7)*k*step(.965,r)*gS*vS*nr*5.;}`);
    };
    const o = new THREE.Mesh(g, m);
    o.receiveShadow = true;
    earthWorld.add(o);
  }
  // sea of clouds with real relief
  const sea = (() => {
    const rings = small ? 90 : 150, seg = small ? 140 : 220, p = [], x = [];
    for (let i = 0; i <= rings; i++) {
      const r = 1250 * Math.pow(i / rings, 1.7);
      for (let j = 0; j < seg; j++) {
        const a = j / seg * Math.PI * 2;
        p.push(Math.cos(a) * r, 0, Math.sin(a) * r);
      }
    }
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) {
      const a = i * seg + j, b = i * seg + (j + 1) % seg;
      x.push(a, b, a + seg, b, b + seg, a + seg);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(x);
    const C = `uniform sampler2D n;uniform float t;float H(vec2 p){p+=vec2(t*.55,t*.2);float a=texture2D(n,p*.0011).b*.46+texture2D(n,p*.0034+.2).a*.30+texture2D(n,p*.0105+.6).b*.16+texture2D(n,p*.034).b*.08;return a;}`;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: { n: { value: noiseTex }, t: { value: 0 }, d: { value: SUN } },
      vertexShader: `varying vec3 w;varying float h;${C}void main(){vec3 p=position;h=H(p.xz);p.y+=(h-.5)*34.;vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
      fragmentShader: `varying vec3 w;varying float h;uniform vec3 d;${C}void main(){float r=length(w.xz),e=2.2+r*.012,a=H(w.xz);vec3 N=normalize(vec3((a-H(w.xz+vec2(e,0.)))*46./e,1.,(a-H(w.xz+vec2(0.,e)))*46./e));
 float o=H(w.xz+d.xz*(14.+r*.03))-a;float l=clamp(dot(N,d)*1.25+.28,0.,1.)*(1.-smoothstep(.0,.13,o)*.75);vec3 V=normalize(w-cameraPosition);float g=max(dot(V,d),0.);
 vec3 c=mix(vec3(.17,.18,.34),vec3(1.25,.70,.46),l);c+=vec3(1.4,.55,.18)*pow(g,5.)*.35*(.3+l);float s=dot(normalize(V.xz),normalize(d.xz))*.5+.5;
 c=mix(c,mix(vec3(.42,.30,.40),vec3(1.2,.52,.22),s*s),smoothstep(260.,1100.,r));gl_FragColor=vec4(c,smoothstep(.36,.50,a+smoothstep(130.,480.,r)*.3)*(1.-smoothstep(1000.,1240.,r)*.6));}`
    }));
    m.position.y = -35;
    m.renderOrder = 1;
    earthWorld.add(m);
    return m;
  })();
  // planet
  const GN = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+11.3;a*=.5;}return s;}`;
  const PC = new THREE.Vector3(0, -119, -62), PR = 100, PD = { value: new THREE.Vector3(-0.55, 0.62, -0.12).normalize() };
  const planet = new THREE.Mesh(new THREE.SphereGeometry(PR, 160, 110), new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, d: PD },
    vertexShader: "varying vec3 o,w,m;void main(){o=normalize(position);m=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",
    fragmentShader: `varying vec3 o,w,m;uniform float t;uniform vec3 d;${GN}
float f3(vec3 p){vec3 b=pow(abs(o),vec3(3.));b/=b.x+b.y+b.z;return fbm(p.yz)*b.x+fbm(p.zx+7.)*b.y+fbm(p.xy+3.)*b.z;}
float cl(vec3 q){vec3 s=q*7.+vec3(t*.01,0.,0.);float a=f3(s+f3(q*15.)*.9),b=f3(q*38.+a*2.);return smoothstep(.50,.80,a*.78+b*.30);}
void main(){vec3 N=normalize(m),V=normalize(cameraPosition-w);float a=f3(o*4.6+3.);float land=smoothstep(.495,.52,a);
vec3 sea=mix(vec3(.004,.018,.07),vec3(.01,.07,.16),smoothstep(.36,.5,a));float g=f3(o*15.+a);vec3 gr=mix(vec3(.030,.060,.022),vec3(.21,.145,.075),smoothstep(.42,.62,g));gr=mix(gr,vec3(.55),smoothstep(.66,.74,g+a*.2));vec3 c=mix(sea,gr,land);
float k=cl(o),sh=cl(normalize(o+vec3(-.006,.008,0.)));c*=1.-sh*.45;c=mix(c,vec3(.70,.75,.83)*(.62+.55*f3(o*30.+k)),k*.96);
float l=dot(N,d),day=smoothstep(-.10,.45,l);vec3 H=normalize(d+V);c=c*(day*1.75+.004)*mix(vec3(1.5,.75,.42),vec3(1.),smoothstep(0.,.4,l));c+=(1.-land)*(1.-k)*vec3(1.,.9,.75)*pow(max(dot(N,H),0.),90.)*1.3*day;
c+=vec3(1.,.5,.16)*smoothstep(.6,.72,f3(o*52.))*land*(1.-k)*(1.-day)*.7;
float r=pow(1.-max(dot(N,V),0.),3.2);c+=vec3(.10,.32,.95)*r*(day*1.7+.03);gl_FragColor=vec4(c,1.);}`
  }));
  planet.position.copy(PC);
  planet.rotation.set(0.5, 0.4, 0.2);
  spaceWorld.add(planet);
  const air = new THREE.Mesh(new THREE.SphereGeometry(PR * 1.04, 96, 64), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { d: PD },
    vertexShader: "varying vec3 w,m;void main(){m=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",
    fragmentShader: "varying vec3 w,m;uniform vec3 d;void main(){vec3 V=normalize(w-cameraPosition);float k=pow(clamp(dot(normalize(m),V)*3.1,0.,1.),4.8);gl_FragColor=vec4(vec3(.10,.34,1.1)*k*(smoothstep(-.3,.5,dot(normalize(m),d))*1.5+.03),1.);}"
  }));
  air.position.copy(PC);
  spaceWorld.add(air);
  return { earthWorld, spaceWorld, SUN, noiseTex, sun, fire, skyMat, sky, envDay, envNight, height, sea, planet, air };
}
