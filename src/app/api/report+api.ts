import { report } from '@/server/report';

export const POST = (req: Request) => report(req);
