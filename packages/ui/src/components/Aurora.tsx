"use client";
import { useEffect, useRef } from "react";

// Fondo de degradado "malla" en WebGL: 3 colores del tema (--g1..g3) que se mueven despacio.
// Medio resolución y ~30 fps para ir fluido en Android; con prefers-reduced-motion pinta un solo fotograma.
const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FS = `precision mediump float;uniform vec2 r;uniform float t;uniform vec3 a,b,c,bg;
void main(){vec2 u=gl_FragCoord.xy/r;u.x*=r.x/r.y;
float w1=.5+.5*sin(u.x*2.1+t*.30+sin(u.y*1.7+t*.21)*1.4);
float w2=.5+.5*sin(u.y*2.4-t*.26+sin(u.x*1.9-t*.17)*1.3);
float w3=.5+.5*sin((u.x+u.y)*1.6+t*.22);
vec3 col=mix(bg,a,w1*.85);col=mix(col,b,w2*.7);col=mix(col,c,w3*.55);
gl_FragColor=vec4(col,1.);}`;
const rgb = (s: string): [number, number, number] => { const h = s.trim().replace("#", ""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number]; };

export default function Aurora() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return; // sin WebGL: queda el degradado CSS de fondo
    const sh = (ty: number, src: string) => { const s = gl.createShader(ty)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(pr, n);
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, last = 0, t0 = performance.now();
    const colors = () => { const cs = getComputedStyle(document.documentElement);
      gl.uniform3fv(U("a"), rgb(cs.getPropertyValue("--g1"))); gl.uniform3fv(U("b"), rgb(cs.getPropertyValue("--g2")));
      gl.uniform3fv(U("c"), rgb(cs.getPropertyValue("--g3"))); gl.uniform3fv(U("bg"), rgb(cs.getPropertyValue("--bg"))); };
    const size = () => { cv.width = Math.ceil(innerWidth / 2); cv.height = Math.ceil(innerHeight / 2); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U("r"), cv.width, cv.height); };
    const draw = (now: number) => { gl.uniform1f(U("t"), (now - t0) / 1000 + 12); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const loop = (now: number) => { raf = requestAnimationFrame(loop); if (now - last < 33) return; last = now; draw(now); };
    const start = () => { cancelAnimationFrame(raf); colors(); size(); if (mq.matches || document.hidden) draw(t0); else raf = requestAnimationFrame(loop); };
    const dark = matchMedia("(prefers-color-scheme: dark)");
    start(); addEventListener("resize", start); mq.addEventListener("change", start); dark.addEventListener("change", start); document.addEventListener("visibilitychange", start);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", start); mq.removeEventListener("change", start); dark.removeEventListener("change", start); document.removeEventListener("visibilitychange", start); };
  }, []);
  return <canvas ref={ref} className="aurora" aria-hidden />;
}
