import { mondayOf, type WGoal } from "@midia/core";
import { loadCol, patchDoc } from "@midia/ui/lib/store";
/** Pone el objetivo principal entre los disruptivos de la semana, si cabe y no está ya. */
export async function aDisruptivos(text: string, hoy: string) {
  const mon = mondayOf(hoy), big: WGoal[] = (await loadCol("weeks"))[mon]?.big ?? [];
  if (big.length < 5 && !big.some((g) => g.text === text)) await patchDoc("weeks", mon, ["big"], [...big, { text, done: false }]);
}
