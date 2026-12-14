import { tutorPOST } from "@midia/ui/server/tutor";
import { guard } from "../../../../lib/guard";
export const runtime = "nodejs";
export const POST = (req: Request) => tutorPOST(req, guard);
