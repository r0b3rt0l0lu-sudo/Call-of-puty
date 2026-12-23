import MasList from "@midia/ui/components/MasList";
const L = [["/revision", "calendario", "Revisión semanal"], ["/rachas", "llama", "Rachas"], ["/historia", "reloj", "Historia"], ["/examenes", "lapiz", "Exámenes"], ["/aleman", "bocadillo", "Alemán"], ["/resumen", "libro", "Resumen de hoy"], ["/comunicacion", "telefono", "Comunicación semanal"], ["/cuadrante", "diana", "Cuadrante de tareas"], ["/foco", "crono", "Foco"], ["/personaje", "estrella", "Personaje"], ["/ajustes", "paleta", "Ajustes"]];
export default function Mas() {
  return <MasList links={L} />;
}
