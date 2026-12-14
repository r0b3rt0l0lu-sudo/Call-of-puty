import { planPOST } from "@midia/ui/server/plan";
import { guard } from "../../../../lib/guard";
export const runtime = "nodejs";
export const POST = (req: Request) => planPOST(req, guard);
