import { estudioPOST } from "@midia/ui/server/estudio";
export const runtime = "nodejs";
export const POST = (req: Request) => estudioPOST(req);
