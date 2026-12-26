import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const BODY = { w: 3.2, d: 2.2, h: 0.09 };
export const SCREEN = { w: 3.02, h: 3.02 / 1.6 };
const KB = { w: 2.76, z: -0.93 };
const U = KB.w / 15;

/** A flat metal slab with rounded corners, lying in the XY plane. */
export const slab = (w: number, h: number, r: number, t: number) => {
  const x = -w / 2;
  const y = -h / 2;
  const s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  const bevel = Math.min(0.014, t / 3);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: t - bevel * 2,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 3,
    curveSegments: 10,
  });
  g.translate(0, 0, bevel - t / 2);
  return g;
};

type Key = { label: string; x: number; z: number; w: number; d: number };

const ROWS: { h: number; keys: [string, number][] }[] = [
  { h: 0.62, keys: [["esc", 1.5], ...Array.from({ length: 12 }, (_, i): [string, number] => [`F${i + 1}`, 1]), ["", 1.5]] },
  { h: 1, keys: [..."`1234567890-=".split("").map((k): [string, number] => [k, 1]), ["delete", 2]] },
  { h: 1, keys: [["tab", 1.5], ..."QWERTYUIOP[]".split("").map((k): [string, number] => [k, 1]), ["\\", 1.5]] },
  { h: 1, keys: [["caps", 1.75], ..."ASDFGHJKL;'".split("").map((k): [string, number] => [k, 1]), ["enter", 2.25]] },
  { h: 1, keys: [["shift", 2.25], ..."ZXCVBNM,./".split("").map((k): [string, number] => [k, 1]), ["shift", 2.75]] },
  { h: 1, keys: [["fn", 1], ["ctrl", 1], ["alt", 1], ["cmd", 1.25], ["", 5.5], ["cmd", 1.25], ["alt", 1], ["←", 1], ["↓", 1], ["→", 1]] },
];

const keys: Key[] = [];
let z = KB.z;
for (const row of ROWS) {
  let x = -KB.w / 2;
  for (const [label, w] of row.keys) {
    keys.push({ label, x: x + (w * U) / 2, z: z + (row.h * U) / 2, w: w * U, d: row.h * U });
    x += w * U;
  }
  z += row.h * U;
}
export const KEYBOARD = { w: KB.w, d: z - KB.z, cz: (z + KB.z) / 2 };

export const keycaps = () => {
  const gap = 0.03;
  const parts = keys.map((k) => {
    const g = new RoundedBoxGeometry(k.w - gap, 0.045, k.d - gap, 2, 0.014);
    g.translate(k.x, 0, k.z);
    return g;
  });
  const merged = mergeGeometries(parts)!;
  parts.forEach((g) => g.dispose());
  return merged;
};

const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
};

const FONT = '"Archivo Variable", system-ui, sans-serif';

/** White key letters on black; the shader tints them with the light colour. */
export const legendTexture = () => {
  const W = 2048;
  const s = W / KEYBOARD.w;
  const [c, g] = canvas(W, Math.round(KEYBOARD.d * s));
  g.fillStyle = "#000";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (const k of keys) {
    const word = k.label.length > 1;
    g.font = `500 ${word ? 27 : 50}px ${FONT}`;
    g.fillText(k.label, (k.x + KEYBOARD.w / 2) * s, (k.z - KB.z) * s + 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
};

const screenTexture = (c: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const wideText = (g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, weight = 650) => {
  g.font = `${weight} ${size}px ${FONT}`;
  (g as CanvasRenderingContext2D & { fontStretch?: string }).fontStretch = "expanded";
  g.fillText(text, x, y);
};

export const homeScreen = (glow: string) => {
  const [c, g] = canvas(1280, 800);
  g.fillStyle = "#120a06";
  g.fillRect(0, 0, 1280, 800);
  const r = g.createRadialGradient(980, 900, 40, 980, 900, 1150);
  r.addColorStop(0, "#ffe3bd");
  r.addColorStop(0.28, glow);
  r.addColorStop(0.62, "#7a2f16");
  r.addColorStop(1, "rgba(18,10,6,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 1280, 800);
  g.fillStyle = "#fff6ea";
  wideText(g, "Nwankwo", 72, 330, 164);
  wideText(g, "Dave", 72, 500, 164);
  wideText(g, "Websites, AI tools and marketing", 78, 706, 38, 500);
  return screenTexture(c);
};

export const marketingScreen = (glow: string) => {
  const [c, g] = canvas(1280, 800);
  g.fillStyle = glow;
  g.fillRect(0, 0, 1280, 800);
  g.fillStyle = "#1c0705";
  wideText(g, "50+", 64, 470, 440, 700);
  wideText(g, "qualified leads", 78, 640, 104);
  wideText(g, "for two Teamsource clients", 82, 716, 42, 500);
  return screenTexture(c);
};

const flatVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

/** Shows two screens at once: the next one slides up over the last, like scrolling a page. */
export const screenMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: { a: { value: null }, b: { value: null }, t: { value: 0 }, on: { value: 0 } },
    vertexShader: flatVertex,
    fragmentShader: /* glsl */ `
      uniform sampler2D a, b; uniform float t, on; varying vec2 vUv;
      void main() {
        vec3 c = vUv.y < t ? texture2D(b, vec2(vUv.x, vUv.y + 1.0 - t)).rgb
                           : texture2D(a, vec2(vUv.x, vUv.y - t)).rgb;
        vec2 q = abs(vUv - 0.5) * vec2(1.6, 1.0) - vec2(0.8, 0.5) + 0.018;
        float corner = 1.0 - smoothstep(0.016, 0.019, length(max(q, 0.0)));
        gl_FragColor = vec4(c * corner * on, 1.0);
        #include <colorspace_fragment>
      }`,
  });

/** Light under the keys, and the lit letters on top of them. */
export const lightMaterial = (legend?: THREE.Texture) =>
  new THREE.ShaderMaterial({
    uniforms: {
      color: { value: new THREE.Color() },
      time: { value: 0 },
      power: { value: 0 },
      map: { value: legend ?? null },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    premultipliedAlpha: true, // adds light without hiding the page behind the canvas
    vertexShader: flatVertex,
    fragmentShader: /* glsl */ `
      uniform vec3 color; uniform float time, power; uniform sampler2D map; varying vec2 vUv;
      void main() {
        float wave = 0.5 + 0.5 * sin(vUv.x * 7.0 - vUv.y * 2.5 - time * 0.9);
        float level = mix(0.55, 1.0, wave * wave) * power;
        ${
          legend
            ? "vec3 c = mix(color, vec3(1.0), 0.45) * texture2D(map, vUv).r * level * 1.5;"
            : `vec2 e = smoothstep(0.0, 0.05, vUv) * smoothstep(0.0, 0.05, 1.0 - vUv);
               vec3 c = color * level * e.x * e.y * 2.2;`
        }
        gl_FragColor = vec4(c, 0.0);
        #include <colorspace_fragment>
      }`,
  });

/** Soft pool of light on the desk. */
export const poolMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color() }, power: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    premultipliedAlpha: true, // adds light without hiding the page behind the canvas
    vertexShader: flatVertex,
    fragmentShader: /* glsl */ `
      uniform vec3 color; uniform float power; varying vec2 vUv;
      void main() {
        float d = max(0.0, 1.0 - length(vUv - 0.5) * 2.0);
        gl_FragColor = vec4(color * d * d * d * power, 0.0);
        #include <colorspace_fragment>
      }`,
  });

/** A few soft boxes in a dark room, so the metal has edges to catch. */
export const studio = (gl: THREE.WebGLRenderer) => {
  const room = new THREE.Scene();
  const box = (w: number, h: number, x: number, y: number, zz: number, power: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power * 1.06), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, zz);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  box(9, 1.6, 0, 6, -5, 7);
  box(1.2, 7, -7, 2.5, 0, 5);
  box(1.2, 7, 7, 2.5, -1, 4);
  box(8, 3, 0, 5, 6, 0.7);
  const pmrem = new THREE.PMREMGenerator(gl);
  const target = pmrem.fromScene(room, 0.03);
  pmrem.dispose();
  return target.texture;
};
