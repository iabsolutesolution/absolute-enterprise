import * as THREE from "three";
import { rnd } from "./math.js";
// 눈가루, 연기, 불꽃, 별에 쓰는 점 입자. put으로 값을 넣고 flush로 반영한다
export function createParticles(noiseTex) {
  const all = [];
  const dots = (n, add, puff) => {
    const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 4), s = new Float32Array(n);
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("c", new THREE.BufferAttribute(c, 4));
    g.setAttribute("s", new THREE.BufferAttribute(s, 1));
    g.setAttribute("q0", new THREE.BufferAttribute(Float32Array.from({ length: n }, () => rnd()), 1));
    const o = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: { k: { value: 1 }, n: { value: noiseTex } },
      vertexShader: "attribute vec4 c;attribute float s,q0;varying vec4 v;varying float q;uniform float k;void main(){v=c;q=q0;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(s*k/max(.3,-p.z),0.,700.);gl_Position=projectionMatrix*p;}",
      fragmentShader: puff ? `varying vec4 v;varying float q;uniform sampler2D n;void main(){vec2 u=gl_PointCoord-.5;float d=length(u)*2.;float e=texture2D(n,u*.34+q*vec2(3.1,7.7)).b*.65+texture2D(n,u*.9+q*5.).b*.35;float a=smoothstep(0.,.55,(1.-d)-(1.-e)*.62+.12)*v.a;if(a<.004)discard;float l=clamp(-u.x*1.1-u.y*1.2+.55+(e-.5)*.7,0.,1.);gl_FragColor=vec4(v.rgb*mix(vec3(.36,.38,.58),vec3(1.2,1.02,.9),l),a);}` : "varying vec4 v;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),1.6)*v.a;if(a<.003)discard;gl_FragColor=vec4(v.rgb,a);}"
    }));
    o.frustumCulled = false;
    o.renderOrder = 3;
    o.q = Array.from({ length: n }, () => [rnd(), rnd(), rnd(), rnd()]);
    o.put = (i, x, y, z, r, g2, b, a, z2) => {
      p[i * 3] = x;
      p[i * 3 + 1] = y;
      p[i * 3 + 2] = z;
      c[i * 4] = r;
      c[i * 4 + 1] = g2;
      c[i * 4 + 2] = b;
      c[i * 4 + 3] = a;
      s[i] = z2;
    };
    o.flush = () => {
      g.attributes.position.needsUpdate = g.attributes.c.needsUpdate = g.attributes.s.needsUpdate = true;
    };
    all.push(o);
    return o;
  };
  return { all, dots };
}
