import { comunicacionPOST } from "@midia/ui/server/comunicacion";
import { guard } from "../../../../lib/guard";
export const runtime = "nodejs";
export const POST = (req: Request) => comunicacionPOST(req, guard);
