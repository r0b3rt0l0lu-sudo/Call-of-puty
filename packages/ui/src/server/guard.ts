export type Guard = (req: Request, kind: string, fn: () => Promise<Response>) => Promise<Response>;
