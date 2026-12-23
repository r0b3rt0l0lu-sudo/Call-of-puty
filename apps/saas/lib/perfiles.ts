/** Objeto 3D de cada perfil de partida. */
export const OBJ: Record<string, string> = { estudiante: "libro", opositor: "lapiz", deportista: "pesa", profesional: "portatil", bienestar: "hoja", familia: "corazon", libre: "estrella" };
/** Perfil que alguien ha tocado en la portada: al crear la cuenta sale el primero, para no buscarlo otra vez. */
const K = "perfil";
export const recuerdaPerfil = (id: string) => { try { localStorage.setItem(K, id); } catch { /* sin almacenamiento: solo se pierde el orden */ } };
export const perfilVisto = () => { try { return localStorage.getItem(K) ?? ""; } catch { return ""; } };
export const olvidaPerfil = () => { try { localStorage.removeItem(K); } catch { /* nada que borrar */ } };
