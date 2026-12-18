"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

export type Trail = { id: string; c: string };
/** Estelas de luz en 3D: cada hábito hecho dibuja su tubo (se "pinta" de punta a punta) y el resto queda apagado. Se mueve con el puntero. */
export default function Trails3D({ trails, on }: { trails: Trail[]; on: string[] }) {
  const host = useRef<HTMLDivElement>(null), onRef = useRef(on);
  onRef.current = on;
  useEffect(() => {
    const el = host.current; if (!el) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); el.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style, { width: "100%", height: "100%", display: "block" });
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, 0.1, 50); cam.position.set(0, 0, 7);
    const group = new THREE.Group(); scene.add(group);
    const lines = trails.map((t, i) => {
      const k = i / Math.max(1, trails.length - 1), pts = Array.from({ length: 9 }, (_, n) => { const u = n / 8; return new THREE.Vector3(-4 + u * 8, -2.4 + k * 4.6 + Math.sin(u * 5 + i * 1.7) * 0.9 + u * 0.8, Math.cos(u * 4 + i) * 1.6 - k); });
      const curve = new THREE.CatmullRomCurve3(pts), col = new THREE.Color(t.c);
      const mk = (r: number, op: number, add: boolean) => { const g = new THREE.TubeGeometry(curve, 120, r, 8, false), m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false }); const mesh = new THREE.Mesh(g, m); group.add(mesh); return { g, m, mesh, n: g.index!.count }; };
      return { id: t.id, core: mk(0.035, 1, false), glow: mk(0.16, 0.5, true), p: 0 };
    });
    const resize = () => { const w = el.clientWidth || 1, h = el.clientHeight || 1; renderer.setSize(w, h, false); cam.aspect = w / h; cam.position.z = w / h < 1 ? 9 : 7; cam.updateProjectionMatrix(); };
    resize(); const ro = new ResizeObserver(resize); ro.observe(el);
    let px = 0, py = 0; const move = (e: PointerEvent) => { px = (e.clientX / innerWidth - 0.5) * 2; py = (e.clientY / innerHeight - 0.5) * 2; }; addEventListener("pointermove", move, { passive: true });
    let raf = 0, t0 = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
      for (const l of lines) { const lit = onRef.current.includes(l.id); l.p = lit ? Math.min(1, l.p + dt * 1.4) : Math.max(0, l.p - dt * 2.5);
        const thread = !lit && l.p === 0; // apagado del todo: queda un hilo tenue y entero
        for (const part of [l.core, l.glow]) part.g.setDrawRange(0, thread ? part.n : Math.floor((l.p * part.n) / 3) * 3);
        l.core.m.opacity = thread ? 0.14 : 1; l.glow.m.opacity = thread ? 0 : 0.5; }
      group.rotation.y += ((px * 0.35) - group.rotation.y) * 0.05; group.rotation.x += ((py * 0.2) - group.rotation.x) * 0.05;
      group.rotation.z = Math.sin(now / 4000) * 0.05;
      renderer.render(scene, cam); raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener("pointermove", move); lines.forEach((l) => [l.core, l.glow].forEach((p) => { p.g.dispose(); p.m.dispose(); })); renderer.dispose(); renderer.domElement.remove(); };
  }, [trails]);
  return <div ref={host} aria-hidden style={{ position: "absolute", inset: 0 }} />;
}
