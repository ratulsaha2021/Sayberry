import { FeedbackInput } from '@/server/coach';
import { handle } from '@/server/handle';

export const POST = (req: Request) => handle(req, FeedbackInput, (coach, input) => coach.feedback(input));
