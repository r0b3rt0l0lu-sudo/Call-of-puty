# Estrategia: mercado, diseño 3D, monetización y presupuesto

> Cifras de mercado = estimaciones de terceros (muy dispares). Presupuestos = estimación mía, sin cotizaciones. Verifica precios actuales antes de decidir.

## 1. Mercado y competencia
- Mercado de «habit trackers»: informes de 1.200 M a 15.000 M USD en 2026 según cómo definan la categoría (ver fuentes en el chat). Lectura útil: crece, es grande y está fragmentado.
- Competidores directos y lo que cobran (aprox., USD, a verificar en EUR):
  | Producto | Enfoque | Precio |
  |---|---|---|
  | Finch | mascota + autocuidado (gamificación suave) | Plus 40–70 $/año; ~1 M$/mes estimado |
  | Habitica | RPG, comunidad | freemium + suscripción |
  | Streaks / HabitNow | hábitos minimalistas | pago único |
  | Habitify | hábitos multiplataforma | suscripción / vitalicio |
  | TickTick | tareas + hábitos + pomodoro | ~50 $/año |
  | Todoist | tareas | ~60 $/año |
  | Notion (plantillas) | todo personalizable | gratis / de pago |
  | Daylio / Reflectly | ánimo y diario | freemium |
- Hueco que ocupa «Mi día»/Ritmia (ninguno lo junta): **nota diaria 0–10 + rutinas mañana/noche + exámenes/estudio + tentaciones/virtudes + IA coach en español**. Los grandes son o minimalistas (solo casillas) o de gamificación infantil. Nadie en español combina disciplina personal + estudio + IA.
- Debilidades nuestras: sin app en tiendas (PWA), sin marca ni comunidad, producto denso (curva de aprendizaje), IA aún sin validar con clave real.

## 2. Qué te sirve para el diseño 3D / figuras en movimiento
Ya conectados/disponibles aquí:
- **AnimatedWebs** (instalado): fondos de vídeo cinemáticos, degradados WebGL animados, componentes animados y plantillas completas. Es lo más rápido para el hero de la landing. Gasta créditos: te enseño antes y espero tu OK.
- **Webflow** (instalado): para montar la landing visual. Falta que crees un sitio vacío.
- **Canva**: imágenes, mockups, capturas con marco de móvil, redes sociales.
- **Meshy (skill meshy-3d-agent)**: genera modelos 3D (.glb) de mascota/objetos para mostrar en la web. 
- **ElevenLabs / vidIQ**: vídeo corto de demo para TikTok/Reels/Shorts, voz en off.
- Para la app (no landing): `three` + `@react-three/fiber` / `drei` (3D en React), **Rive** o **Lottie** (figuras animadas ligeras), **Spline** (escenas 3D sin código), `framer-motion`/GSAP. Todo con `prefers-reduced-motion` y carga diferida; en Android gama media, mejor Rive/Lottie que WebGL pesado.
Recomendación: landing con AnimatedWebs/Webflow (3D y vídeo, aquí sí vale la pena) y dentro de la app solo animaciones ligeras (Rive: personaje/planta/hucha vivos).

## 3. Paso a paso (orden recomendado)
1. **Validar antes de gastar**: enseñar la app personal a 10–20 personas objetivo (estudiantes/opositores/gente de hábitos) y ver si repiten 7 días.
2. Nombre y dominio: comprobar disponibilidad (.app/.es/.com), marca en OEPM, perfiles sociales.
3. Supabase real (migraciones 0001–0004), SMTP, RLS verificada con 2 usuarios.
4. IA con clave real: ajustar prompts, coste por usuario, límites.
5. Stripe test → webhook → `BILLING_ENABLED=true`; luego live, IVA/OSS, factura.
6. Legal: revisar `/legal` con abogado, responsable, cookies, DPA con proveedores.
7. Landing (Webflow + AnimatedWebs) con lista de espera + email.
8. Beta cerrada 30–50 usuarios (gratis a cambio de feedback); medir retención D1/D7/D30.
9. Lanzamiento: Product Hunt, Reddit (r/getdisciplined, r/productivity, r/opositores), TikTok/Reels, comunidades de estudio.
10. PWA instalable → si hay tracción, envolver en Play Store (TWA/Capacitor), luego iOS.

## 4. Monetización
- **Freemium con IA como palanca**: gratis = hábitos, rutinas, notas, exámenes, 10–20 usos de IA/mes. **Pro 3,99–5,99 €/mes o 29–39 €/año** = IA ampliada, tutor, resumen, temas, exportación avanzada, sincronización de calendario.
- Plan **Estudiante** con descuento (verificación .edu) y plan **vitalicio** limitado en el lanzamiento (caja inicial).
- Extras: packs de plantillas de rutinas (opositor, deportista, universitario), versión para academias/coaches (B2B2C, panel de seguimiento), afiliación con academias.
- Conversión realista freemium: 2–5 % de activos pasan a pago (estimación habitual del sector, no medida aquí).
- Ejemplo: 5.000 usuarios activos × 3 % × 35 €/año ≈ 5.250 €/año; 50.000 × 3 % ≈ 52.000 €/año. Coste IA por usuario de pago debe quedar <20 % del precio.

## 5. Probabilidad de éxito (honesta)
- Mercado saturado: la mayoría de apps de hábitos no pasa de cientos de usuarios. Éxito realista = **nicho** (estudiantes/opositores hispanohablantes, perfil «disciplina») más que competir con Finch.
- A favor: producto ya funcional y usado por ti, diferenciador claro (nota + estudio + IA), coste de arranque muy bajo, PWA sin comisión de tiendas.
- En contra: retención de hábitos es baja por naturaleza, adquisición cuesta, el producto es denso, un solo desarrollador.
- Lo que más sube la probabilidad: (1) elegir un nicho y hablarle directamente («tu día de opositor, con nota»); (2) onboarding de 2 minutos con plantillas por perfil; (3) contenido (vídeos de «mi nota del día») en TikTok/Reels; (4) retención: recordatorios por notificación push (PWA), rachas, resumen semanal por correo; (5) comunidad/accountability (retos de 30 días, compartir nota); (6) medir retención y eliminar lo que nadie usa; (7) precios con prueba de 14 días del Pro.

## 6. Presupuesto de lanzamiento (estimación, EUR)
| Concepto | Mínimo | Cómodo |
|---|---|---|
| Dominio + email | 15–30/año | 30–60 |
| Supabase (Pro cuando haya usuarios) | 0 → 25/mes | 25/mes |
| Vercel (Pro al comercializar) | 0 → 20/mes | 20/mes |
| IA (Claude) en beta | 20–50/mes | 100–300/mes |
| Webflow (plan sitio) | 15–25/mes | 25–40/mes |
| AnimatedWebs / Canva / vídeo | 0–50 | 100–300 |
| Stripe | 1,5 % + 0,25 €/cobro | igual |
| Legal (revisión textos, marca OEPM ~150) | 300–600 | 800–1.500 |
| Autónomo/alta (cuota inicial reducida) | ~80/mes | ~80/mes |
| Marketing (anuncios de prueba, micro-creadores) | 0–300 | 500–2.000 |
| Play Store (pago único 25 $) | 25 | 25 |
| **Total primeros 3 meses** | **~600–1.200** | **~2.500–5.500** |
Punto de equilibrio mensual aproximado en el escenario mínimo: ~100–150 €/mes de costes fijos ⇒ ~30–45 suscriptores de 4 €/mes.
