/** Va en el <head>: Chrome entrega el puerto una sola vez, a menudo antes de que React arranque. */
export const PUENTE_BOOT = `addEventListener("message",function(e){if(!e.source&&e.ports[0]){window.__puente=e.ports[0];dispatchEvent(new Event("puente"))}})`;
