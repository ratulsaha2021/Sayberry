import { AnswerInput } from '@/server/examiner';
import { handle } from '@/server/handle';

export const POST = (req: Request) => handle(req, AnswerInput, (ai, input) => ai.listen(input));
