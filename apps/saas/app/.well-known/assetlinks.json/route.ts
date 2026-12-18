// Digital Asset Links para la app de Play Store (TWA). Sin TWA_PACKAGE/TWA_SHA256 devuelve [] (no hay secretos: la huella SHA-256 es pública).
export const dynamic = "force-dynamic";
export function GET() {
  const pkg = process.env.TWA_PACKAGE, fp = (process.env.TWA_SHA256 || "").split(",").map(s => s.trim()).filter(Boolean);
  const body = pkg && fp.length ? [{ relation: ["delegate_permission/common.handle_all_urls"], target: { namespace: "android_app", package_name: pkg, sha256_cert_fingerprints: fp } }] : [];
  return Response.json(body);
}
