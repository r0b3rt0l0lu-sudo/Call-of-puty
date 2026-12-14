import { coachPOST } from "@midia/ui/server/coach";
export const runtime = "nodejs";
export const POST = (req: Request) => coachPOST(req);
