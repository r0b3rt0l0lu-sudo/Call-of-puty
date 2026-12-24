"use client";
import { enLight } from "@midia/core";
import Progreso from "@midia/ui/screens/progreso";
import ProgresoLight from "@midia/ui/screens/progresoLight";
export default function Page() { return enLight() ? <ProgresoLight /> : <Progreso />; }
