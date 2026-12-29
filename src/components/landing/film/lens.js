import * as THREE from "three";
// 카메라 후처리: 빛 번짐, 색 보정, 비네트, 필름 입자
export function createLens(R, scene, cam) {
  const gl2 = R.capabilities.isWebGL2, opt = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const rt = gl2 ? new THREE.WebGLMultisampleRenderTarget(4, 4, opt) : new THREE.WebGLRenderTarget(4, 4, opt);
  if (gl2) rt.samples = 4;
  const bl = Array.from({ length: 6 }, () => new THREE.WebGLRenderTarget(4, 4, Object.assign({ depthBuffer: false }, opt)));
  const V = "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}", fs = new THREE.Scene(), fc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  fq.frustumCulled = false;
  fs.add(fq);
  const mk = (f, x = {}, o = {}) => new THREE.ShaderMaterial(Object.assign({ depthTest: false, depthWrite: false, uniforms: Object.assign({ m: { value: null }, x: { value: new THREE.Vector2() } }, x), vertexShader: V, fragmentShader: "varying vec2 u;uniform sampler2D m;uniform vec2 x;" + f }, o));
  const S4 = "vec3 s4(){vec3 a=min(texture2D(m,u).rgb,vec3(24.))*4.;a+=min(texture2D(m,u+x).rgb,vec3(24.))+min(texture2D(m,u-x).rgb,vec3(24.))+min(texture2D(m,u+vec2(x.x,-x.y)).rgb,vec3(24.))+min(texture2D(m,u-vec2(x.x,-x.y)).rgb,vec3(24.));return a/8.;}";
  const mPre = mk(S4 + "void main(){vec3 c=s4();float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.05,2.4,l),1.);}"), mDn = mk(S4 + "void main(){gl_FragColor=vec4(s4(),1.);}");
  const mUp = mk("void main(){vec3 a=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)a+=texture2D(m,u+vec2(i,j)*x).rgb*(i==0?2.:1.)*(j==0?2.:1.);gl_FragColor=vec4(a/16.*.92,1.);}", {}, { blending: THREE.AdditiveBlending, transparent: true });
  const mEnd = mk(`uniform sampler2D b;uniform float t,e;void main(){vec3 c=texture2D(m,u).rgb+texture2D(b,u).rgb*.16;c*=e;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.10);c=mix(c,c*vec3(.95,.99,1.06),(1.-l)*.6);vec2 q=u-.5;c*=1.-dot(q,q)*.42;c+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.98,78.23)))*43758.5)-.5)*.018;gl_FragColor=vec4(c,1.);}`, { b: { value: null }, t: { value: 0 }, e: { value: 0.95 } });
  const pass = (m, s, d) => {
    m.uniforms.m.value = s.texture;
    m.uniforms.x.value.set(1 / s.width, 1 / s.height);
    fq.material = m;
    R.setRenderTarget(d);
    R.render(fs, fc);
  };
  const render = (time) => {
    R.autoClear = true;
    R.setRenderTarget(rt);
    R.render(scene, cam);
    pass(mPre, rt, bl[0]);
    for (let i = 1; i < 6; i++) pass(mDn, bl[i - 1], bl[i]);
    R.autoClear = false;
    for (let i = 5; i; i--) pass(mUp, bl[i], bl[i - 1]);
    R.autoClear = true;
    mEnd.uniforms.b.value = bl[0].texture;
    mEnd.uniforms.t.value = time % 10 * 60;
    pass(mEnd, rt, null);
  };
  const setSize = (W, H) => {
    rt.setSize(W, H);
    bl.forEach((b, i) => b.setSize(Math.max(2, W >> i + 1), Math.max(2, H >> i + 1)));
  };
  const dispose = () => {
    rt.dispose();
    bl.forEach((b) => b.dispose());
    [mPre, mDn, mUp, mEnd].forEach((m) => m.dispose());
    fq.geometry.dispose();
  };
  return { render, setSize, dispose };
}
