/** Los datos guardados (áreas, rangos, tentaciones) llevan emojis delante o detrás; la interfaz enseña solo el texto. */
export const sinEmoji = (s: string) => s.replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\u200D\uFE0F]/gu, "").replace(/\s+/g, " ").trim() || s;
/** Valoración de un tema: el color guardado en los datos, el texto que se lee y su tono (cuanto más sabes, más azul). */
export const VALORA: Record<string, [string, string]> = { verde: ["Lo sé", "#005F94"], amarillo: ["Casi", "#2A9BDB"], naranja: ["Flojo", "#8FD6FF"], rojo: ["No", "#C3E0F4"] };
