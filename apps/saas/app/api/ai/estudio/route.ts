import { estudioPOST } from "@midia/ui/server/estudio";
import { guard } from "../../../../lib/guard";
export const runtime = "nodejs";
export const POST = (req: Request) => estudioPOST(req, guard);
