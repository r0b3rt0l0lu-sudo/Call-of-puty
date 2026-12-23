// Plató fotográfico para las imágenes de compartir: vidrio, agua, sombras y desenfoque de verdad, con three.js.
// Cada foto suma muchas tomas con la luz, la cámara y el enfoque un poco movidos; así las sombras y los bordes salen suaves como en una cámara.
import {
  AddEquation, AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, Color, CustomBlending, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, HalfFloatType, LatheGeometry, LinearFilter, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  MeshLambertMaterial, MeshStandardMaterial, NoBlending, OneFactor, OneMinusSrcAlphaFactor, OrthographicCamera, Path, PCFShadowMap, PerspectiveCamera, Plane, PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial, Shape, ShapePath, SphereGeometry, SRGBColorSpace,
  Texture, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget, type Material, type Object3D,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CIFRAS } from "./cifras";
import { infla, modelo } from "./modelos3d";

/** Ambiente: decorado, agua y piezas macizas. `sol` = color de la luz; `rebote` = color de los reflejos cálidos. */
export type Set3D = { suelo: string; pared: [string, string]; agua: string; hondo: string; pieza: string; sol: string; cielo: string; rebote: string };
export type Toma = { grupo: Object3D; ancho: number; mira: [number, number, number]; pos: [number, number, number]; y: number; lente?: number; vacio?: boolean }; // ancho = unidades que caben a lo ancho en el punto de mira; y = altura (0..1) de la imagen donde cae ese punto
export type Punto = (x: number, y: number, z: number) => [number, number]; // del plató a fracciones de la imagen

const ORO = "#D9A93F", MIEL = "#D98E0B"; // oro macizo y agua dorada
let R: WebGLRenderer;
const halton = (i: number, b: number) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

function monta() {
  if (R) return;
  R = new WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.localClippingEnabled = true; R.shadowMap.enabled = true; R.shadowMap.type = PCFShadowMap; R.setClearColor(0, 0); R.transmissionResolutionScale = 0.6;
}
/** Suelta la memoria de la gráfica al cerrar el panel. */
export function cierra() { if (!R) return; R.dispose(); R.forceContextLoss(); (R as unknown) = undefined; }

/* ---- Materiales ---- */
/** Vidrio: suma reflejos y tiñe los cantos. Va aparte del agua para que esta se vea a través. */
const vidrio = (s: Set3D, min: number, cl: Plane[]) => { const m = new MeshPhysicalMaterial({ color: 0, roughness: 0.03, envMapIntensity: 0.8, clippingPlanes: cl, transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor });
  m.onBeforeCompile = (x) => { x.uniforms.minimo = { value: min }; x.uniforms.canto = { value: new Color(s.hondo).lerp(new Color(s.agua), 0.6) }; x.fragmentShader = "uniform vec3 canto;uniform float minimo;\n" + x.fragmentShader.replace("#include <opaque_fragment>", "float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.4);float al=mix(minimo,.72,fr);gl_FragColor=vec4(outgoingLight*.55+canto*al,al);").replace("#include <premultiplied_alpha_fragment>", ""); }; return m; };
const agua = (color: string, hondo: string, cl: Plane[]) => { const m = new MeshPhysicalMaterial({ color: new Color(color).lerp(new Color("#fff"), 0.12), roughness: 0.04, transmission: hondo === MIEL ? 0.45 : 0.8, ior: 1.34, thickness: 0.9, attenuationColor: new Color(color).lerp(new Color(hondo), 0.4), attenuationDistance: 0.9, emissive: color, emissiveIntensity: 1, clippingPlanes: cl, clipShadows: true });
  // el agua concentra la luz en el lado contrario al sol
  m.onBeforeCompile = (x) => { x.fragmentShader = x.fragmentShader.replace("#include <emissivemap_fragment>", "totalEmissiveRadiance*=.08+.5*pow(max(dot(normal,normalize(vec3(.62,-.42,.55))),0.),2.);"); }; return m; };
const superficie = (color: string, cl: Plane[]) => new MeshBasicMaterial({ color: new Color(color).lerp(new Color("#fff"), 0.4), side: BackSide, clippingPlanes: cl, transparent: true, opacity: 0.85 }); // va tras el agua: solo se ve donde asoma la superficie
const maciza = (color: string) => color === ORO ? new MeshPhysicalMaterial({ color: "#E3AC35", metalness: 1, roughness: 0.22, envMapIntensity: 1.25 }) : new MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.7 });
const encoge = (g: BufferGeometry, d: number) => { const o = g.clone(), p = o.attributes.position, n = o.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) - n.getX(i) * d, p.getY(i) - n.getY(i) * d, p.getZ(i) - n.getZ(i) * d); return o; };
const pon = (g: BufferGeometry, m: Material, sombra: "agua" | "si" | "no", orden = 0) => { const x = new Mesh(g, m); x.castShadow = sombra !== "no"; x.receiveShadow = sombra === "si"; x.userData.agua = sombra === "agua"; x.renderOrder = orden; return x; };

/** Recipiente de vidrio con agua hasta `nivel` (0..1). `dorado` = meta cumplida. */
function recipiente(g: BufferGeometry, nivel: number, s: Set3D, dorado = nivel >= 0.999) {
  const o = new Group(); g.computeBoundingBox(); const { min, max } = g.boundingBox!, corta = nivel > 0.01 && nivel < 0.98, aire = new Plane(new Vector3(0, 1, 0), 0);
  if (nivel < 0.98) o.add(pon(g, vidrio(s, 0.36, corta ? [aire] : []), "no", 3)); // la parte vacía, algo esmerilada para que se lea
  if (nivel > 0.01) {
    const cl = corta ? [new Plane(new Vector3(0, -1, 0), 0)] : [], w = encoge(g, 0.028), c = dorado ? "#FFCB45" : s.agua, h = dorado ? MIEL : s.hondo; o.add(pon(g, vidrio(s, 0.02, cl), "no", 3)); o.userData.pon = () => cl[0] && (aire.constant = -(cl[0].constant = new Vector3(0, min.y + (max.y - min.y) * (0.03 + nivel * 0.94), 0).applyMatrix4(o.matrixWorld).y));
    o.add(pon(w, superficie(c, cl), "no", 2), pon(w, agua(c, h, cl), "agua", 1));
  }
  return o;
}
/* ---- Piezas ---- */
/** Objeto de un hábito, apoyado en el suelo (y = 0), de unas 2 unidades de alto por `k`. */
export async function objeto(kind: string, nivel: number, s: Set3D, k = 1, giro = 0): Promise<Group> {
  const img = kind.startsWith("img:"), m = modelo(img ? "img" : kind), o = new Group(), lleno = nivel >= 0.999, v = recipiente(m.h, nivel, s, lleno && !m.s) /* con piezas macizas, el oro va en ellas: agua dorada en un vaso parecería cerveza */; o.add(v);
  if (m.s) o.add(pon(m.s, maciza(lleno ? ORO : s.pieza), "si"));
  if (img) { const im = new Image(); im.src = kind.slice(4); await im.decode().catch(() => {}); const tx = new Texture(im); tx.colorSpace = SRGBColorSpace; tx.needsUpdate = true; const p = new Mesh(new PlaneGeometry(1.36, 1.36), new MeshBasicMaterial({ map: tx, transparent: true })); p.position.z = 0.215; p.renderOrder = 4; o.add(p); }
  o.rotation.y = m.yaw + giro; const base = Math.min(m.y0, m.s ? (m.s.boundingBox ?? (m.s.computeBoundingBox(), m.s.boundingBox!)).min.y : 9); o.children.forEach((c) => (c.position.y -= base)); const f = new Group(); f.add(o); f.scale.setScalar(k); return f;
}
/** Cifra de vidrio de altura `alto`; devuelve también su ancho. */
export function cifra(t: string, nivel: number, s: Set3D, alto: number, oro = false): [Group, number] {
  const f = new Group(), k = alto / 67; let x = 0;
  for (const ch of t) {
    const [w, d] = CIFRAS[ch], g = glifo(ch, w, d), o = oro ? new Group().add(pon(g, maciza(ORO), "si")) : recipiente(g, nivel, s); // 84 = lado del recuadro en que se modela
    o.scale.setScalar(k * 42); o.position.set((x + w / 2) * k, 33.5 * k, 0); f.add(o); x += w - 1.5;
  }
  return [f, x * k];
}
const glifos = new Map<string, BufferGeometry>();
function glifo(ch: string, w: number, d: string) {
  let g = glifos.get(ch); if (g) return g; const sp = new ShapePath(), X = (v: number) => (v - w / 2) / 42, Y = (v: number) => (v - 33.5) / 42;
  for (const [, c, a] of d.matchAll(/([MLQZ])([^MLQZ]*)/g)) { const n = a.split(" ").map(Number); if (c === "M") sp.moveTo(X(n[0]), Y(n[1])); else if (c === "L") sp.lineTo(X(n[0]), Y(n[1])); else if (c === "Q") sp.quadraticCurveTo(X(n[0]), Y(n[1]), X(n[2]), Y(n[3])); }
  g = infla(sp.subPaths.map((p) => p.getPoints(16)), 0.27, 0.15, 132); glifos.set(ch, g); return g;
}
/** Tubo de vidrio de radio `r` y altura `h`, con agua hasta `nivel`. */
export const tubo = (r: number, h: number, nivel: number, s: Set3D) => { const v: Vector2[] = [new Vector2(0, 0)], c = Math.min(r, 0.16); for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI / 2; v.push(new Vector2(r - c + Math.sin(a) * c, c - Math.cos(a) * c)); } for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI / 2; v.push(new Vector2(r - c + Math.cos(a) * c, h - c + Math.sin(a) * c)); } v.push(new Vector2(0, h)); return recipiente(new LatheGeometry(v, 64), nivel, s); };
/** Bandeja con hoyos: `cols` × filas; cada hueco es [x, z, radio]. */
export function bandeja(w: number, d: number, alto: number, hoyos: [number, number, number][], color: string) {
  const f = new Group(), sh = new Shape(), r = 0.45, a = w / 2, b = d / 2; sh.moveTo(-a + r, -b); sh.lineTo(a - r, -b); sh.absarc(a - r, -b + r, r, -Math.PI / 2, 0); sh.lineTo(a, b - r); sh.absarc(a - r, b - r, r, 0, Math.PI / 2); sh.lineTo(-a + r, b); sh.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); sh.lineTo(-a, -b + r); sh.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5);
  const base = sh.clone(); for (const [x, z, q] of hoyos) { const h = new Path(); h.absarc(x, -z, q, 0, Math.PI * 2, true); sh.holes.push(h); }
  const cv = 0.05, tapa = toCreasedNormals(new ExtrudeGeometry(sh, { depth: alto - 2 * cv, bevelEnabled: true, bevelThickness: cv, bevelSize: cv, bevelOffset: -cv, bevelSegments: 5, curveSegments: 40 }), 0.6), fondo = new ExtrudeGeometry(base, { depth: 0.06, bevelEnabled: false, curveSegments: 24 });
  for (const g of [tapa, fondo]) g.rotateX(-Math.PI / 2); tapa.translate(0, cv, 0); f.add(bloque(tapa, color, 0.4), bloque(fondo, color, 0.4)); return f;
}
export const canica = (r: number, oro: boolean, s: Set3D) => { const o = new Group(), g = new SphereGeometry(r, 48, 32); o.add(pon(g, agua(oro ? "#FFCB45" : s.agua, oro ? MIEL : s.hondo, []), "agua", 1)); return o; };
export const caja = (w: number, h: number, d: number, color: string) => bloque(new RoundedBoxGeometry(w, h, d, 4, 0.06), color);
const bloque = (g: BufferGeometry, color: string, rug = 0.55) => { const m = pon(g, new MeshStandardMaterial({ color, roughness: rug, envMapIntensity: 0.55 }), "si"); return m; };

/* ---- Decorado y luz ---- */
function ciclorama(s: Set3D) { // suelo que sube en curva hasta ser pared: sin esquina, como en un estudio
  const p: [number, number][] = []; for (let z = 14; z > -5; z -= 1) p.push([z, 0]); for (let a = 0; a <= 1; a += 1 / 24) p.push([-5 - Math.sin(a * Math.PI / 2) * 4, 4 - Math.cos(a * Math.PI / 2) * 4]); for (let y = 5; y <= 30; y += 1) p.push([-9, y]);
  const pos: number[] = [], col: number[] = [], idx: number[] = [], [S, A, B] = [s.suelo, ...s.pared].map((x) => new Color(x));
  p.forEach(([z, y], i) => { const c = S.clone().lerp(A, Math.min(1, Math.max(0, (4 - z) / 11 + y / 9))).lerp(B, Math.min(1, Math.max(0, (y - 2.5) / 9))).multiplyScalar(1.12 + 0.95 * Math.min(1, y / 4)); /* la pared recibe menos luz que el suelo: se compensa */ for (const x of [-40, 40]) { pos.push(x, y, z); col.push(c.r, c.g, c.b); } if (i) { const q = i * 2; idx.push(q - 2, q - 1, q, q - 1, q + 1, q); } });
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new Mesh(g, new MeshLambertMaterial({ vertexColors: true, side: DoubleSide })); m.receiveShadow = true; return m;
}
function reflejos(s: Set3D) { // lo que se refleja en el vidrio: cúpula de cielo, ventana grande a la izquierda, tira a la derecha y suelo cálido
  const e = new Scene(), pl = (w: number, h: number, c: string, i: number, p: [number, number, number]) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); e.add(m); };
  e.add(new Mesh(new SphereGeometry(20, 32, 16), new ShaderMaterial({ side: BackSide, uniforms: { a: { value: new Color(s.cielo) }, b: { value: new Color(s.rebote) } }, vertexShader: "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform vec3 a,b;varying vec3 p;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.35,.35,p.y))*.75,1.);}" })));
  for (const [x, y] of [[-1.7, 1.7], [1.7, 1.7], [-1.7, -1.7], [1.7, -1.7]]) pl(3, 3, "#fff", 9, [-7 + x * 0.6, 7 + y, 5 + x * 0.8]);
  pl(1.2, 10, "#fff", 7, [9, 4, 2]); pl(9, 1, s.rebote, 5, [2, 1, -10]);
  const g = new PMREMGenerator(R), t = g.fromScene(e, 0.004).texture; g.dispose(); return t;
}

const FINAL = `uniform sampler2D t;uniform float n;uniform float g;varying vec2 u;float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec4 q=texture2D(t,u)/n;float a=min(1.,q.a);vec3 c=max(q.rgb,0.);vec3 k=vec3(.8);c=mix(c,k+(1.-k)*(1.-exp(-(c-k)/(1.-k))),step(k,c));c=mix(c*12.92,1.055*pow(max(c,vec3(.0031)),vec3(1./2.4))-.055,step(.0031308,c));c+=(r(gl_FragCoord.xy)-.5)*g;gl_FragColor=vec4(c*mix(1.,a,step(a,.999)),a);}`;
const cam2 = new OrthographicCamera(-1, 1, 1, -1, 0, 1), VS = "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}";

/** Hace la foto sobre `cv` (ya con su tamaño) sumando `n` tomas; cede el hilo entre tomas y se detiene si `sigue()` deja de ser cierto. */
export async function foto(s: Set3D, q: Toma, W: number, H: number, n: number, sigue: () => boolean): Promise<{ lienzo: HTMLCanvasElement; punto: Punto } | null> {
  monta(); R.setSize(W, H, false);
  const E = new Scene(), env = reflejos(s), rt = new WebGLRenderTarget(W, H, { type: HalfFloatType, samples: 4 }), ac = new WebGLRenderTarget(W, H, { type: HalfFloatType, minFilter: LinearFilter, depthBuffer: false });
  E.add(q.grupo); if (!q.vacio) E.add(ciclorama(s));
  const luz = (i: number, lado: number) => { const l = new DirectionalLight("#fff", i); l.castShadow = true; l.shadow.mapSize.set(1536, 1536); Object.assign(l.shadow.camera, { left: -lado, right: lado, top: lado, bottom: -lado, near: 1, far: 40 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02; l.shadow.radius = 2; E.add(l, l.target); return l; };
  const lado = q.ancho * 1.15, sol = luz(1, lado), cielo = luz(1, lado), mira = new Vector3(...q.mira); for (const l of [sol, cielo]) l.target.position.copy(mira);
  const pos = new Vector3(...q.pos), dist = pos.distanceTo(mira), K = new PerspectiveCamera((Math.atan((q.ancho / 2 / dist) * (H / W)) * 360) / Math.PI, W / H, 0.1, 90), coloca = (dx: number, dy: number, lx: number, ly: number) => { K.position.copy(pos); K.lookAt(mira); K.updateMatrixWorld(); K.translateX(lx); K.translateY(ly); K.lookAt(mira); K.setViewOffset(W, H, dx, (0.5 - q.y) * H + dy, W, H); K.updateMatrixWorld(); };
  E.updateMatrixWorld(true); E.traverse((o) => { o.userData.pon?.(); const m = (o as Mesh).material as MeshStandardMaterial | undefined; if (m?.isMeshStandardMaterial) m.envMap = env; });
  const solC = new Color(s.sol), cieloC = new Color(s.cielo).lerp(new Color("#fff"), 0.5), tinte = new Color(s.agua).lerp(new Color("#fff"), 0.15), aguas: Mesh[] = []; E.traverse((o) => { if (o.userData.agua) aguas.push(o as Mesh); });
  const quad = new Mesh(new PlaneGeometry(2, 2)), Q = new Scene(); Q.add(quad); const suma = new ShaderMaterial({ uniforms: { t: { value: rt.texture } }, vertexShader: VS, fragmentShader: "uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=min(texture2D(t,u),vec4(12.));}", blending: AdditiveBlending, depthTest: false, transparent: true, premultipliedAlpha: true }), fin = new ShaderMaterial({ uniforms: { t: { value: ac.texture }, n: { value: n }, g: { value: 0.012 } }, vertexShader: VS, fragmentShader: FINAL, blending: NoBlending, depthTest: false });
  R.setRenderTarget(ac); R.clear(); let ok = true, hechas = 0; const inicio = performance.now();
  for (let i = 0; i < n; i++) {
    const a = halton(i + 1, 2), b = halton(i + 1, 3), c = halton(i + 1, 5), d = halton(i + 1, 7), th = a * Math.PI * 2, r = Math.sqrt(b), lens = q.lente ?? 0.05;
    coloca(c - 0.5, d - 0.5, Math.cos(th) * r * lens, Math.sin(th) * r * lens);
    // la sombra del agua es de color: en las tomas pares el agua tapa la luz y en las impares deja pasar solo su tinte
    const tapa = i % 2 === 0; aguas.forEach((m) => (m.castShadow = tapa)); sol.color.copy(solC); if (tapa) sol.color.multiply(new Color(1 - tinte.r, 1 - tinte.g, 1 - tinte.b)); else sol.color.multiply(tinte); sol.intensity = 2 * 2.4;
    sol.position.set(mira.x - 7 + (a - 0.5) * 1.5, mira.y + 9 + (d - 0.5) * 1.2, mira.z + 5 + (b - 0.5) * 1.5);
    const ph = c * Math.PI * 2, y = 0.4 + 0.6 * d; cielo.color.copy(cieloC); cielo.intensity = 2.5; cielo.position.set(mira.x + Math.cos(ph) * 14 * Math.sqrt(1 - y * y), mira.y + 14 * y, mira.z + Math.sin(ph) * 14 * Math.sqrt(1 - y * y));
    R.setRenderTarget(rt); R.autoClear = true; R.render(E, K); quad.material = suma as never; R.autoClear = false; R.setRenderTarget(ac); R.render(Q, cam2);
    hechas = i + 1;
    if (i % 2) { if (hechas >= 8 && performance.now() - inicio > 8000) break; /* móvil lento: basta con lo que haya */ await new Promise((f) => setTimeout(f)); if (!sigue()) { ok = false; break; } }
  }
  coloca(0, 0, 0, 0); const v = new Vector3(), punto: Punto = (x, y, z) => { v.set(x, y, z).project(K); return [(v.x + 1) / 2, (1 - v.y) / 2]; };
  if (ok) { fin.uniforms.n.value = hechas; R.setRenderTarget(null); quad.material = fin as never; R.autoClear = true; R.render(Q, cam2); }
  const mats = new Set<Material>(); E.traverse((o) => { const m = (o as Mesh).material as Material | undefined; if (m) mats.add(m); }); mats.forEach((m) => m.dispose()); for (const x of [env, rt, ac, suma, fin, quad.geometry]) x.dispose();
  return ok ? { lienzo: R.domElement, punto } : null;
}
