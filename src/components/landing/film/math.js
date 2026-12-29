// 랜딩 3D 공용 값과 수식. END: 전체 길이(초), LAUNCH: 발사 시점, CUT: 우주 장면 시작
import * as THREE from "three";
export const END = 24.5, LAUNCH = 16.6, CUT = 19.7;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, x) => {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
export const io = (k) => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
let seed = 7;
export const rnd = () => {
  seed = seed * 16807 % 2147483647;
  return seed / 2147483647;
};
export const lin = (h, k = 1) => new THREE.Color(h).convertSRGBToLinear().multiplyScalar(k);
export const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const vn = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y);
  let f = x - i, g = y - j;
  f = f * f * (3 - 2 * f);
  g = g * g * (3 - 2 * g);
  return lerp(lerp(hash(i, j), hash(i + 1, j), f), lerp(hash(i, j + 1), hash(i + 1, j + 1), f), g);
};
export const ridge = (x, y, o) => {
  let a = 0.5, s = 0, w = 1;
  for (let k = 0; k < o; k++) {
    let v = 1 - Math.abs(vn(x, y) * 2 - 1);
    v *= v * w;
    w = clamp(v * 1.6);
    s += v * a;
    const X = x * 1.62 - y * 1.28;
    y = x * 1.28 + y * 1.62 + 3.1;
    x = X + 7.7;
    a *= 0.5;
  }
  return s;
};
