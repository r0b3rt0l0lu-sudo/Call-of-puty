import { getToken } from "./store";
/** fetch a nuestras rutas /api: en la SaaS añade el token de sesión (las rutas de IA lo exigen); en personal no hay sesión y no añade nada. */
export async function apiFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const t = await getToken(); const h = new Headers(init.headers); if (t) h.set("authorization", "Bearer " + t);
  return fetch(url, { ...init, headers: h });
}
