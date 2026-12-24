export type Group = 'work' | 'everyday' | 'hard';
export const GROUPS: Record<Group, string> = { work: 'Interviews and work', everyday: 'Everyday English', hard: 'Difficult conversations' };

export interface Scene {
  id: string;
  group: Group;
  title: string;
  /** Who the AI plays. */
  who: string;
  role: string;
  /** What the learner is trying to do. */
  goal: string;
  /** The AI's first line. Fixed, so starting a talk costs no AI call. */
  opens: string;
  /** Shown above the optional details box. */
  ask: string;
  /** Private notes for the AI: what this person wants and how they behave. */
  notes: string;
}

export const SCENES: Scene[] = [
  { id: 'job', group: 'work', title: 'Job interview', who: 'Maya', role: 'Hiring manager', goal: 'Show why you fit the job, with real examples.', opens: 'Thanks for coming in. To start, tell me a little about yourself.', ask: 'Which job is it, and what is your background?', notes: 'Ask common interview questions that fit the job: a strength shown by an example, a problem they solved, why this job. When an answer is vague, ask for one specific example.' },
  { id: 'research', group: 'work', title: 'PhD or research interview', who: 'Professor Adler', role: 'Possible supervisor', goal: 'Explain your research idea and why you are ready for it.', opens: "I've read your application. What problem do you want to work on, and why does it matter?", ask: 'What is your field and research idea?', notes: 'Curious and precise. Ask about motivation, the method they would use, how they would measure success, a weakness of their idea and their past research. Ask what they mean when they use a term loosely.' },
  { id: 'raise', group: 'work', title: 'Ask for a raise', who: 'Daniel', role: 'Your manager', goal: 'Make a clear request and back it with results.', opens: "You said you wanted to talk about your pay. Go ahead, I'm listening.", ask: 'What do you do, and what have you achieved?', notes: 'Likes the employee but the budget is tight. Wants a number and evidence. Will offer to review it in three months unless given a good reason to act now.' },
  { id: 'explain', group: 'work', title: 'Explain your project simply', who: 'Priya', role: 'Investor who is not technical', goal: 'Make someone outside your field understand and care.', opens: "I'm not a technical person, so keep it simple. What have you built?", ask: 'What is the project?', notes: 'Friendly, busy, not technical. Whenever jargon appears, ask what it means. Wants to know who it helps, what is different about it and what happens next.' },
  { id: 'doctor', group: 'everyday', title: "At the doctor's", who: 'Dr. Chen', role: 'Doctor', goal: 'Describe a health problem and understand the answer.', opens: 'Good morning. What brings you in today?', ask: 'What problem should we practise?', notes: 'Kind and clear. Ask when it started, how bad it is and what makes it better or worse. This is language practice: never give a real diagnosis, medicine or dose. Say you would like to run a simple check.' },
  { id: 'smalltalk', group: 'everyday', title: 'Small talk with someone new', who: 'Sam', role: 'Guest at the same event', goal: 'Keep a friendly chat going, and ask questions back.', opens: "Hi, I don't think we've met. I'm Sam. How do you know people here?", ask: 'Where are you, and what do you like talking about?', notes: 'Warm and talkative. Share small details about yourself so there is something to ask about. If the learner never asks a question back, let the chat go slightly quiet.' },
  { id: 'refund', group: 'everyday', title: 'Get a refund by phone', who: 'Leo', role: 'Customer service agent', goal: 'Explain the problem and get a firm answer.', opens: 'Customer service, this is Leo. How can I help?', ask: 'What did you buy, and what went wrong?', notes: 'Polite but follows a script. Ask for the order date and what went wrong. First offer store credit. Agree to a refund if the learner stays calm and explains clearly.' },
  { id: 'sayno', group: 'hard', title: 'Say no to extra work', who: 'Karen', role: 'Colleague', goal: 'Turn it down clearly, without excuses or a fight.', opens: "Hey, quick favour. Could you finish my part of the report this weekend? You're so good at these.", ask: 'Any details to make it realistic?', notes: 'Friendly and persistent. Use flattery first, then guilt. Accept a no that is clear and polite. Keep pushing if the learner is vague.' },
  { id: 'letdown', group: 'hard', title: 'Tell a friend they hurt you', who: 'Alex', role: 'Close friend', goal: 'Say what happened and what you need, without blame.', opens: 'Hey, you seemed a bit quiet lately. Is everything okay with us?', ask: 'What happened?', notes: 'Cares about the friendship and did not realise. A little defensive at first. Softens when the learner describes how they felt instead of attacking.' },
  { id: 'housemate', group: 'hard', title: 'Ask a housemate to pay up', who: 'Ravi', role: 'Housemate', goal: 'Get a date and an amount agreed.', opens: "Hey! Everything alright? You look like you've got something on your mind.", ask: 'What do they owe, and for how long?', notes: 'Easy-going and forgetful, avoids the subject with jokes. Agrees when asked for an exact amount and date.' },
];
/** The learner describes everything themselves. */
export const OWN: Scene = { id: 'own', group: 'hard', title: 'Your own situation', who: 'The other person', role: 'Whoever you need', goal: 'Practise the conversation you are actually worried about.', opens: 'Hi. You wanted to talk to me?', ask: 'Who are you talking to, and what do you want from it?', notes: 'Work out from the details who you are, and be that person realistically.' };

export const findScene = (id: string) => (id === OWN.id ? OWN : SCENES.find((s) => s.id === id));
/** Everyone gets the same scene on the same local day. */
export const sceneOfDay = (now: Date) => SCENES[Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5) % SCENES.length];

export const LEVELS = ['Friendly', 'Realistic', 'Tough'] as const;
export type Level = 0 | 1 | 2;
/** Answers per talk: about five minutes. */
export const ANSWERS = 6;
export const MAX_SECONDS = 60;
export interface Line { by: 'them' | 'you'; text: string }
