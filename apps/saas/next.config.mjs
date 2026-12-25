// En Cloudflare las páginas salen ya escritas (no gastan cálculo) y las rutas, que son los .ts, las atiende worker.ts. Ver docs/cloudflare.md. Dos extensiones: con una sola, Next 15 no encuentra las páginas.
const cf = process.env.NEXT_PUBLIC_ALOJAMIENTO === "Cloudflare";
export default { transpilePackages: ["@midia/core", "@midia/ui"], ...(cf && { output: "export", pageExtensions: ["tsx", "jsx"] }) };
