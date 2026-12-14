import { coachPOST } from "@midia/ui/server/coach";
import { guard } from "../../../../lib/guard";
export const runtime = "nodejs";
export const POST = (req: Request) => coachPOST(req, guard);
