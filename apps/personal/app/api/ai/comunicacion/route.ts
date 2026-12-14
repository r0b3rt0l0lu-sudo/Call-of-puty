import { comunicacionPOST } from "@midia/ui/server/comunicacion";
export const runtime = "nodejs";
export const POST = (req: Request) => comunicacionPOST(req);
