import MasList from "@midia/ui/components/MasList";
const L = [["/calendario?p=revision", "Revisión semanal"], ["/rachas", "Rachas"], ["/historia", "Historia"], ["/examenes", "Exámenes"], ["/aleman", "Alemán"], ["/resumen", "Resumen de hoy"], ["/comunicacion", "Comunicación semanal"], ["/cuadrante", "Cuadrante de tareas"], ["/foco", "Foco"], ["/personaje", "Personaje"], ["/ajustes", "Ajustes"]];
export default function Mas() {
  return <MasList links={L} />;
}
