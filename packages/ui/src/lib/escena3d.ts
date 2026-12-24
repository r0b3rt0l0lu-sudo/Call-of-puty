// Un solo contexto WebGL para todos los objetos: cada uno se dibuja aquí y se copia a su propio <canvas>. Los navegadores limitan los contextos (~16) y así caben los que hagan falta.
// Solo hay bucle mientras algo se mueve; en reposo no gasta batería.
import { Color, DoubleSide, Group, LessEqualDepth, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Texture, Vector3, WebGLRenderer } from "three";
import { modelo, type Modelo } from "./modelos3d";

const LUZ = `
uniform float on;varying vec3 vN;varying vec3 vP;
vec3 az(vec3 a,vec3 b){return mix(a,b,on);}
float foco(vec3 r){ // dos ventanas de estudio: una grande arriba a la izquierda y una tira a la derecha
  vec2 a=vec2(dot(r,normalize(vec3(1.,0.,.45))),dot(r,normalize(vec3(-.1,1.,-.35))));
  float g=smoothstep(-.78,-.7,a.x)*smoothstep(-.2,-.28,a.x)*smoothstep(.42,.5,a.y)*smoothstep(.93,.85,a.y);
  float t=smoothstep(.8,.84,a.x)*smoothstep(.97,.93,a.x)*smoothstep(-.35,-.2,a.y)*smoothstep(.6,.45,a.y);
  return g+t*.55;}`;
const VS = `uniform float hunde;varying vec3 vN;varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position-normal*hunde,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS_S = LUZ + `void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP),r=reflect(-v,n);float d=.5+.5*dot(n,normalize(vec3(-.45,.8,.6))),f=pow(1.-max(dot(n,v),0.),3.);
vec3 c=mix(az(vec3(0.,.15,.24),vec3(.16,.5,.72)),az(vec3(.02,.38,.59),vec3(.75,.9,1.)),smoothstep(.15,.95,d));c=mix(c,az(vec3(.4,.78,.95),vec3(1.)),f*.55);gl_FragColor=vec4(c+foco(r)*.42,1.);}`;
const FS_L = LUZ + `uniform float nivel;uniform float t;uniform float amp;uniform vec2 inc;uniform float arena;uniform vec2 lim;
void main(){float x=vP.x,ola=inc.x*x+inc.y*vP.z+amp*(sin(x*5.+t*7.)*.6+sin(vP.z*6.-t*5.+x*2.)*.4),alto=nivel+ola;
if(arena>.5){float k=clamp((nivel-lim.x)/(lim.y-lim.x),0.,1.);alto=vP.y>0.?lim.y*.96*(1.-k)*(k<1.?1.:-1.):lim.x+(-lim.x)*.92*k-.35*length(vP.xz)*step(.02,k)*(1.-k*.6);if(vP.y<=0.&&length(vP.xz)<.045&&k>.01&&k<.99)alto=0.;alto+=ola*.3;}
if(vP.y>alto)discard;
vec3 n=normalize(vN),v=normalize(cameraPosition-vP);
if(!gl_FrontFacing){float b=smoothstep(-.9,.9,vP.z);gl_FragColor=vec4(az(mix(vec3(.25,.75,.95),vec3(.55,.88,1.),b),mix(vec3(.78,.92,1.),vec3(1.),b)),1.);return;}
vec3 r=reflect(-v,n);float d=.5+.5*dot(n,normalize(vec3(-.45,.8,.6))),f=pow(1.-max(dot(n,v),0.),2.5),h=clamp((vP.y-lim.x)/(lim.y-lim.x),0.,1.);
vec3 c=mix(az(vec3(0.,.33,.55),vec3(.45,.76,.93)),az(vec3(0.,.66,.9),vec3(1.)),smoothstep(.05,.75,d*.65+h*.35));c=mix(c,az(vec3(.25,.84,1.),vec3(1.)),f*.7);
c+=smoothstep(.055,0.,alto-vP.y)*az(vec3(.3,.25,.08),vec3(0.));gl_FragColor=vec4(c+foco(r)*.5,1.);}`;
const FS_V = LUZ + `uniform float nivel;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP),r=reflect(-v,n);float f=pow(1.-max(dot(n,v),0.),2.2),d=.5+.5*dot(n,normalize(vec3(-.45,.8,.6)));
float a=mix(.2,.86,f)*mix(1.,.8,on)+(1.-d)*.16;a*=mix(.32,1.,smoothstep(-.02,.02,vP.y-nivel));vec3 c=mix(az(vec3(.76,.9,.97),vec3(.82,.93,1.)),az(vec3(.2,.58,.78),vec3(1.)),f);float s=foco(r)*.85;gl_FragColor=vec4(c*a+s,min(1.,a+s));}`;
const FS_I = `uniform sampler2D tx;uniform float nivel;varying vec2 u;varying float y;void main(){vec4 c=texture2D(tx,u);float g=dot(c.rgb,vec3(.3,.59,.11));vec3 k=mix(mix(vec3(.6,.82,.94),vec3(1.),g),c.rgb,step(y,nivel));float a=c.a*mix(.55,1.,step(y,nivel));gl_FragColor=vec4(k*a,a);}`;

const LADO = 640; // píxeles del lienzo compartido: el objeto más grande (Foco, 230 px a 2,5×) cabe
type Pieza = { /** Ancho en píxeles si no es cuadrada: también son las que siguen al móvil. */ w?: number; cv: HTMLCanvasElement; cx: CanvasRenderingContext2D; m: Modelo; tx?: Texture; px: number; lv: number; to: number; vel: number; on: number; onTo: number; amp: number; inc: number; vi: number; giro: number; rx: number; ry: number; trx: number; tryy: number; visto: boolean; vivo: boolean };
const todas = new Set<Pieza>();
let R: WebGLRenderer, E: Scene, K: PerspectiveCamera, G: Group, S: Mesh, L: Mesh, P: Mesh, V: Mesh, I: Mesh, raf = 0, antes = 0, t = 0, grav = 0;
const calma = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.rm === "on";

function monta() {
  if (R) return;
  R = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" }); R.setPixelRatio(1); R.setSize(LADO, LADO, false); R.setClearColor(new Color(0), 0); R.setScissorTest(true);
  R.domElement.addEventListener("webglcontextrestored", () => todas.forEach((p) => p.visto && pinta(p)));
  E = new Scene(); K = new PerspectiveCamera(24, 1, 0.1, 30); K.position.set(0, 1.35, 5.9); K.lookAt(0, -0.06, 0);
  const u = { on: { value: 0 }, nivel: { value: 0 }, t: { value: 0 }, amp: { value: 0 }, inc: { value: [0, 0] }, arena: { value: 0 }, lim: { value: [0, 1] }, tx: { value: null as Texture | null } };
  const mat = (fs: string, hunde: number, o: object = {}) => new ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: { ...u, hunde: { value: hunde } }, ...o });
  G = new Group(); E.add(G);
  const add = (m: ShaderMaterial, orden: number) => { const x = new Mesh(undefined, m); x.renderOrder = orden; x.frustumCulled = false; G.add(x); return x; };
  S = add(mat(FS_S, 0), 0); L = add(mat(FS_L, 0.035, { side: DoubleSide }), 1);
  P = add(mat(FS_V, 0, { colorWrite: false, transparent: true }), 2); // primero la profundidad: sin ella se verían las piezas del vidrio unas a través de otras
  V = add(mat(FS_V, 0, { transparent: true, premultipliedAlpha: true, depthWrite: false, depthFunc: LessEqualDepth }), 3);
  I = add(new ShaderMaterial({ vertexShader: "varying vec2 u;varying float y;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);y=w.y;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: FS_I, uniforms: u, transparent: true, premultipliedAlpha: true }), 4); I.geometry = new PlaneGeometry(1.36, 1.36); I.position.z = 0.215;
}
function pinta(p: Pieza) {
  const { m, px, cx } = p, u = (L.material as ShaderMaterial).uniforms, lleno = p.lv >= 0.999, vacio = p.lv <= 0.001;
  S.visible = !!m.s; if (m.s) S.geometry = m.s;
  L.geometry = P.geometry = V.geometry = m.h; L.visible = m.arena ? true : !vacio;
  u.on.value = p.on; u.nivel.value = m.arena || (!lleno && !vacio) ? m.y0 + (m.y1 - m.y0) * p.lv : lleno ? 9 : -9; u.t.value = t; u.amp.value = p.amp; u.inc.value = [p.inc, p.inc * 0.4]; u.arena.value = m.arena ? 1 : 0; u.lim.value = [m.y0, m.y1]; u.tx.value = p.tx ?? null; I.visible = !!p.tx;
  G.rotation.set(p.rx, m.yaw + p.ry + p.giro, 0); G.position.y = Math.sin(Math.min(1, Math.abs(p.giro) / (Math.PI * 2)) * Math.PI) * 0.16;
  R.setViewport(0, 0, px, px); R.setScissor(p.w ? Math.round((px - p.w) / 2) : 0, 0, p.w ?? px, px); R.clear(); R.render(E, K);
  if (p.w) { cx.clearRect(0, 0, p.w, px); return void cx.drawImage(R.domElement, Math.round((px - p.w) / 2), LADO - px, p.w, px, 0, 0, p.w, px); }
  cx.clearRect(0, 0, px, px);
  cx.save(); cx.translate(px / 2, px * 0.9); cx.scale(1, 0.17); const r = px * 0.36 * (1 - G.position.y), g = cx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(0,38,61,${0.34 + p.on * 0.16})`); g.addColorStop(1, "rgba(0,38,61,0)"); cx.fillStyle = g; cx.fillRect(-r, -r, 2 * r, 2 * r); cx.restore();
  cx.drawImage(R.domElement, 0, LADO - px, px, px, 0, 0, px, px);
}
/** Avanza muelles y olas; devuelve false cuando el objeto ya está quieto. */
function paso(p: Pieza, dt: number) {
  p.vel += ((p.to - p.lv) * 70 - p.vel * 13) * dt; p.lv += p.vel * dt; if (p.lv < 0 || p.lv > 1.02) { p.lv = Math.max(0, Math.min(1, p.lv)); p.vel = 0; }
  const g = p.w ? grav : 0; p.vi += ((g - p.inc) * 90 - p.vi * 4.5) * dt; p.inc += p.vi * dt; p.amp *= Math.exp(-dt * 1.7); p.on += (p.onTo - p.on) * Math.min(1, dt * 9);
  if (p.giro) { p.giro *= Math.exp(-dt * 4.6); if (Math.abs(p.giro) < 0.004) p.giro = 0; }
  p.rx += (p.trx - p.rx) * Math.min(1, dt * 11); p.ry += (p.tryy - p.ry) * Math.min(1, dt * 11);
  const quieto = Math.abs(p.to - p.lv) + Math.abs(p.vel) < 0.002 && p.amp < 0.003 && Math.abs(p.inc - g) + Math.abs(p.vi) < 0.004 && Math.abs(p.onTo - p.on) < 0.01 && !p.giro && Math.abs(p.trx - p.rx) + Math.abs(p.tryy - p.ry) < 0.004;
  if (quieto) reposa(p); return !quieto;
}
const reposa = (p: Pieza) => { p.lv = p.to; p.vel = p.amp = p.vi = p.giro = 0; p.inc = p.w && !calma() ? grav : 0; p.on = p.onTo; p.rx = p.trx; p.ry = p.tryy; };
function bucle(ahora: number) {
  const dt = Math.min(0.033, (ahora - antes) / 1000 || 0.016); antes = ahora; t += dt; let sigue = false;
  for (const p of todas) if (p.vivo && p.visto) { p.vivo = paso(p, dt); pinta(p); sigue ||= p.vivo; }
  raf = sigue ? requestAnimationFrame(bucle) : 0;
}
const mueve = (p: Pieza) => { if (!p.visto) return; if (calma()) { reposa(p); p.vivo = false; return pinta(p); } p.vivo = true; if (!raf) { antes = performance.now(); raf = requestAnimationFrame(bucle); } };
let io: IntersectionObserver;
const deCanvas = new WeakMap<Element, Pieza>();

/** Engancha un objeto a su canvas. Lanza un error si no hay WebGL (el componente enseña entonces la silueta plana). */
export function crea(cv: HTMLCanvasElement, kind: string, size: number, level: number, inv: boolean, ancho?: number) {
  monta();
  io ??= new IntersectionObserver((l) => l.forEach((e) => { const p = deCanvas.get(e.target); if (!p) return; p.visto = e.isIntersecting; if (p.visto) mueve(p); }), { rootMargin: "80px" });
  const px = Math.min(LADO, Math.round(size * Math.min(2.5, Math.max(1.5, devicePixelRatio || 1)))); cv.width = cv.height = px;
  const w = ancho && Math.round(ancho * px / size); if (w) cv.width = w;
  const p: Pieza = { w, cv, cx: cv.getContext("2d")!, m: modelo(kind.startsWith("img:") ? "img" : kind), px, lv: 0, to: level, vel: 0, on: inv ? 1 : 0, onTo: inv ? 1 : 0, amp: level ? 0.05 : 0, inc: 0, vi: 0, giro: 0, rx: 0, ry: 0, trx: 0, tryy: 0, visto: false, vivo: false };
  if (kind.startsWith("img:")) { const im = new Image(); im.onload = () => { p.tx = new Texture(im); p.tx.needsUpdate = true; mueve(p); }; im.src = kind.slice(4); }
  todas.add(p); deCanvas.set(cv, p); io.observe(cv);
  return {
    pon(lv: number, on: boolean) { if (lv === p.to && (on ? 1 : 0) === p.onTo) return; const sube = lv > p.to; p.amp = 0.075; p.vi = sube ? 1.5 : -1; if (sube && lv >= 1) p.giro = -Math.PI * 2; p.to = lv; p.onTo = on ? 1 : 0; mueve(p); },
    inclina(x: number, y: number) { p.tryy = x * 0.9; p.trx = y * 0.5; if (!calma()) mueve(p); },
    /** Toque sin cambio de nivel: un saltito y el líquido se mueve. */
    toca() { p.amp = 0.075; p.vi = 1.5; p.giro ||= -0.7; mueve(p); },
    /** Empujón de lado: el agua se balancea. */
    empuja(v: number) { if (calma()) return; p.vi = Math.max(-5, Math.min(5, p.vi + v)); p.amp = Math.min(0.05, p.amp + Math.abs(v) * 0.01); mueve(p); },
    quita() { todas.delete(p); io.unobserve(cv); p.tx?.dispose(); },
  };
}
/** Inclina el agua de los recipientes como la del móvil. Los cambios mínimos se ignoran para que el bucle pueda pararse. */
export function gravedad(p: number) { if (Math.abs(p - grav) < 0.012) return; grav = p; if (!calma()) todas.forEach((x) => x.w && mueve(x)); }
/** A qué altura de su canvas (0 arriba, 1 abajo) queda el nivel `lv` de un modelo. */
export function altura(kind: string, lv: number) { monta(); const m = modelo(kind); K.updateMatrixWorld(); return (1 - new Vector3(0, m.y0 + (m.y1 - m.y0) * lv, 0).project(K).y) / 2; }
/** Un objeto quieto, ya lleno hasta `level`, en un canvas suelto (los widgets de Android). `px` como mucho 640. */
export async function quieto(kind: string, px: number, level: number): Promise<HTMLCanvasElement> {
  monta(); const cv = document.createElement("canvas"), img = kind.startsWith("img:"); cv.width = cv.height = px = Math.min(LADO, px);
  let tx: Texture | undefined; if (img) { const im = new Image(); im.src = kind.slice(4); await im.decode(); tx = new Texture(im); tx.needsUpdate = true; }
  pinta({ cv, cx: cv.getContext("2d")!, m: modelo(img ? "img" : kind), tx, px, lv: level, to: level, vel: 0, on: 0, onTo: 0, amp: 0, inc: 0, vi: 0, giro: 0, rx: 0, ry: 0, trx: 0, tryy: 0, visto: true, vivo: false }); tx?.dispose();
  return cv;
}
