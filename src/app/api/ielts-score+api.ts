import { ScoreInput } from '@/server/examiner';
import { handle } from '@/server/handle';

export const POST = (req: Request) => handle(req, ScoreInput, (ai, input) => ai.mark(input));
