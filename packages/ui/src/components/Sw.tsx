"use client";
import { useEffect } from "react";
export default function Sw() { useEffect(() => { if (window.isSecureContext && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {}); }, []); return null; }
