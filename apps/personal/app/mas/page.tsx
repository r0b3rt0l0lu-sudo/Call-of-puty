import MasList from "@midia/ui/components/MasList";
const L = [["/revision", "semana", "Revisión semanal"], ["/rachas", "rachas", "Rachas"], ["/historia", "historia", "Historia"], ["/examenes", "examenes", "Exámenes"], ["/aleman", "tutor", "Alemán"], ["/resumen", "resumen", "Resumen de hoy"], ["/comunicacion", "coach", "Comunicación semanal"], ["/cuadrante", "semana", "Cuadrante de tareas"], ["/foco", "foco", "Foco (temporizador)"], ["/personaje", "hoy", "Personaje"], ["/ajustes", "ajustes", "Ajustes"]];
export default function Mas() {
  return <MasList links={L} profile="Ajustes, datos y copia de seguridad" />;
}
