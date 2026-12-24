// Digital Asset Links: autoriza a la app de Android (apps/android) a abrir Ritmia sin barra de navegador y a recibir los widgets. La huella SHA-256 es pública, no es un secreto.
// TWA_SHA256 añade más huellas (varias, separadas por comas): hace falta la de Google Play cuando firme él la app.
export const dynamic = "force-dynamic";
const PROPIA = "54:F0:99:06:D8:CC:EC:4C:E6:9A:2E:36:52:50:07:CB:F6:DC:AE:9C:D2:7B:EF:BF:79:28:9D:8F:91:8A:68:91";
export function GET() {
  const fp = [PROPIA, ...(process.env.TWA_SHA256 || "").split(",").map(s => s.trim()).filter(Boolean)];
  return Response.json([{ relation: ["delegate_permission/common.handle_all_urls", "delegate_permission/common.use_as_origin"], target: { namespace: "android_app", package_name: process.env.TWA_PACKAGE || "app.ritmia.movil", sha256_cert_fingerprints: fp } }]);
}
