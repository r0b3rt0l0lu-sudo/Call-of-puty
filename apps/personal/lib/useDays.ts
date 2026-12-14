"use client";
import { useEffect, useState } from "react";
import type { Days } from "@midia/core";
import { loadDays } from "./store";
export function useDays() {
  const [days, setDays] = useState<Days>({}); const [ready, setReady] = useState(false);
  useEffect(() => { loadDays().then(setDays).finally(() => setReady(true)); }, []);
  return { days, ready, setDays };
}
