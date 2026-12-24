import { TurnInput } from '@/server/coach';
import { handle } from '@/server/handle';

export const POST = (req: Request) => handle(req, TurnInput, (coach, input) => coach.turn(input));
