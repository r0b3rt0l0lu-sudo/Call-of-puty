import { tutorPOST } from "@midia/ui/server/tutor";
export const runtime = "nodejs";
export const POST = (req: Request) => tutorPOST(req);
