import { redirect } from "next/navigation";
// Dirección antigua: la siguen usando los avisos ya enviados y los marcadores.
export default function Page() { redirect("/calendario?p=revision"); }
