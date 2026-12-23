"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { BRAND } from "@midia/core";
import { refracta } from "@midia/ui/lib/refraccion";

export default function Barra() {
  const el = useRef<HTMLElement>(null);
  useEffect(() => refracta(el.current!), []);
  return <header ref={el} className="lp-b cristal"><b>{BRAND.name}</b><Link href="/acceso">Iniciar sesión</Link><Link className="b" href="/acceso?alta=1">Crear cuenta</Link></header>;
}
