import MasList from "@midia/ui/components/MasList";
const L = [["/calendario?p=revision", "Revisión semanal"], ["/progreso", "Progreso"], ["/examenes", "Exámenes"], ["/aleman", "Alemán"], ["/resumen", "Resumen de hoy"], ["/comunicacion", "Comunicación semanal"], ["/cuadrante", "Cuadrante de tareas"], ["/foco", "Cronómetro"], ["/personaje", "Personaje"], ["/ajustes", "Ajustes"]];
export default function Mas() {
  return <MasList links={L} />;
}
