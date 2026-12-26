// Refracción del cristal: el fondo se curva en el borde de las barras, como en una lente gruesa. Solo Chromium admite url() en backdrop-filter;
// en el resto queda el desenfoque de `.cristal`. Método adaptado de la skill apple-liquid-glass.
const NS = "http://www.w3.org/2000/svg";
let n = 0, defs: SVGElement;
const puede = () => !!(navigator as any).userAgentData?.brands?.some((b: { brand: string }) => b.brand === "Chromium") && CSS.supports("backdrop-filter", "url(#a)") && !matchMedia("(prefers-reduced-transparency: reduce)").matches;
/** Mapa de desplazamiento: neutro en el centro; en el borde cada píxel toma lo que hay más adentro. */
function mapa(w: number, h: number, r: number, borde: number) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d")!, im = x.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const px = i + 0.5 - w / 2, py = j + 0.5 - h / 2, qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r, esq = qx > 0 && qy > 0, l = Math.hypot(qx, qy) || 1;
    const dentro = r - (esq ? l : Math.max(qx, qy)), k = dentro < 0 || dentro > borde ? 0 : (1 - dentro / borde) ** 2;
    const o = (j * w + i) * 4; im.data[o] = 128 - 127 * k * Math.sign(px) * (esq ? qx / l : qx > qy ? 1 : 0); im.data[o + 1] = 128 - 127 * k * Math.sign(py) * (esq ? qy / l : qx > qy ? 0 : 1); im.data[o + 2] = 128; im.data[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); return c.toDataURL();
}
/** Curva el fondo de `el` mientras esté montado. Devuelve la limpieza, así que sirve tal cual como ref. */
export function refracta(el: HTMLElement | null) {
  if (!el || !puede()) return () => {};
  if (!defs) { const s = document.createElementNS(NS, "svg"); s.setAttribute("aria-hidden", "true"); s.style.cssText = "position:absolute;width:0;height:0"; defs = s; document.body.append(s); }
  const f = document.createElementNS(NS, "filter"), id = "refr" + n++; f.id = id; defs.append(f); let antes = "";
  const ro = new ResizeObserver(() => {
    const w = el.offsetWidth, h = el.offsetHeight; if (w < 40 || h < 40 || antes === w + "x" + h) return; antes = w + "x" + h;
    const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2), borde = 18;
    f.setAttribute("filterUnits", "userSpaceOnUse"); f.setAttribute("color-interpolation-filters", "sRGB"); for (const [k, v] of Object.entries({ x: 0, y: 0, width: w, height: h })) f.setAttribute(k, String(v));
    f.innerHTML = `<feImage href="${mapa(w, h, r, borde)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="44" xChannelSelector="R" yChannelSelector="G"/>`;
    el.style.setProperty("backdrop-filter", `url(#${id}) blur(7px) saturate(170%)`);
  });
  ro.observe(el); return () => { ro.disconnect(); f.remove(); el.style.removeProperty("backdrop-filter"); };
}
