"use client";
import Progreso from "@midia/ui/screens/progreso";
import { TiempoRecuperado } from "../../components/ConBloqueo";
export default function Page() { return <Progreso extra={<TiempoRecuperado />} />; }
