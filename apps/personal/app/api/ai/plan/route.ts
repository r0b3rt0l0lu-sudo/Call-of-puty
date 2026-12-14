import { planPOST } from "@midia/ui/server/plan";
export const runtime = "nodejs";
export const POST = (req: Request) => planPOST(req);
