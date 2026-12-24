import { z } from 'zod';

/* Format, timing and criteria: https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-speaking
 * The real questions are not published. These are our own, on themes that test takers commonly report. */

export type Part = 1 | 2 | 3;
export type Mode = 'full' | '1' | '2' | '3';
export const PREP_SECONDS = 60;
/** Longest answer in each part. Only the two minutes in Part 2 is an official limit. */
export const LONGEST: Record<Part, number> = { 1: 45, 2: 120, 3: 90 };
export const MODES: { id: Mode; title: string; time: string; brief: string; what: string }[] = [
  { id: 'full', title: 'Full test', time: '14 min', brief: 'All three parts', what: 'All three parts in order, like test day.' },
  { id: '1', title: 'Interview', time: '5 min', brief: 'About you', what: 'Short questions about you and everyday topics.' },
  { id: '2', title: 'Long talk', time: '4 min', brief: 'One topic', what: 'A task card, one minute to prepare, then talk for up to two minutes.' },
  { id: '3', title: 'Discussion', time: '5 min', brief: 'Big ideas', what: 'Bigger, more abstract questions linked to a Part 2 topic.' },
];
export const isMode = (m: unknown): m is Mode => MODES.some((x) => x.id === m);

interface Topic { id: string; intro: string; ask: string[] }
export interface Card { task: string; points: string[]; last: string }
interface LongTurn extends Card { id: string; /** Follows "We've been talking about". */ about: string; after: string; discuss: string[] }

/** Part 1 opens with one of these. */
export const OPENERS: Topic[] = [
  { id: 'work', intro: "First, let's talk about what you do.", ask: ['Do you work, or are you a student?', 'What do you enjoy most about it?', 'Is there anything about it you would like to change?', 'What would you like to be doing in five years?'] },
  { id: 'home', intro: "First, let's talk about where you live.", ask: ['Do you live in a house or a flat?', 'Which room do you spend the most time in, and why?', 'What would you change about your home if you could?', 'Do you plan to stay there for a long time?'] },
  { id: 'hometown', intro: "First, let's talk about your hometown.", ask: ['Where is your hometown, and what is it like?', 'What do people there usually do for fun?', 'How has it changed since you were a child?', 'Would you recommend it to a visitor?'] },
];
export const TOPICS: Topic[] = [
  { id: 'cooking', intro: "Now let's talk about cooking.", ask: ['How often do you cook at home?', 'Who taught you to cook, or would you like to learn?', 'Do you prefer home-made food or eating out?', 'Is there a dish you would like to learn to make?'] },
  { id: 'weather', intro: "Let's move on to the weather.", ask: ['What kind of weather do you like best?', 'Does the weather affect your mood?', 'Do you usually check the forecast before you go out?', 'Would you like to live somewhere much colder or hotter?'] },
  { id: 'music', intro: "Let's talk about music.", ask: ['What kind of music do you listen to these days?', 'When do you usually listen to it?', 'Did you learn an instrument as a child?', 'Has your taste in music changed over the years?'] },
  { id: 'reading', intro: "Now let's talk about reading.", ask: ['Do you enjoy reading?', 'Do you prefer paper books or reading on a screen?', 'What did you like to read when you were younger?', 'Do you think you will read more in the future?'] },
  { id: 'shopping', intro: "Let's talk about shopping.", ask: ['Do you like going shopping?', 'Do you buy more things online or in shops?', 'What was the last thing you bought for yourself?', 'Do you compare prices before you buy something?'] },
  { id: 'sleep', intro: "Let's move on to sleep.", ask: ['How many hours do you usually sleep?', 'Do you ever take a nap during the day?', 'What do you do if you cannot fall asleep?', 'Did you go to bed early as a child?'] },
  { id: 'phones', intro: "Now let's talk about mobile phones.", ask: ['What do you use your phone for most?', 'When did you get your first phone?', 'Do you ever switch it off on purpose?', 'Could you manage for a week without it?'] },
  { id: 'transport', intro: "Let's talk about getting around.", ask: ['How do you usually travel around your area?', 'What do you do while you are travelling?', 'Is public transport good where you live?', 'Would you like to cycle more often?'] },
  { id: 'weekends', intro: "Let's talk about weekends.", ask: ['What do you usually do at the weekend?', 'Do you prefer busy weekends or quiet ones?', 'Were your weekends different when you were at school?', 'What are you planning for next weekend?'] },
  { id: 'exercise', intro: "Now let's talk about sport and exercise.", ask: ['What do you do to stay active?', 'Which sports did you play at school?', 'Do you like watching sport?', 'Is there a sport you would like to try?'] },
  { id: 'photos', intro: "Let's move on to photographs.", ask: ['Do you take a lot of photos?', 'What do you like taking photos of?', 'Do you ever print your pictures?', 'Do you like being in photos yourself?'] },
  { id: 'neighbours', intro: "Let's talk about neighbours.", ask: ['How well do you know your neighbours?', 'What makes someone a good neighbour?', 'Have you ever asked a neighbour for help?', 'Do you think people knew their neighbours better in the past?'] },
  { id: 'clothes', intro: "Now let's talk about clothes.", ask: ['What do you like to wear on a normal day?', 'Do you dress differently for special occasions?', 'Did you wear a uniform at school?', 'Do you prefer to follow fashion or to be comfortable?'] },
  { id: 'nature', intro: "Let's talk about parks and nature.", ask: ['Is there a park or green space near you?', 'How often do you spend time outdoors?', 'Did you play outside a lot as a child?', 'Would you rather live near the sea or near mountains?'] },
  { id: 'tidy', intro: "Let's move on to keeping things tidy.", ask: ['Are you a tidy person?', 'Who does the cleaning in your home?', 'Did you have to help with housework as a child?', 'Do you find it hard to throw things away?'] },
  { id: 'recycling', intro: "Now let's talk about rubbish and recycling.", ask: ['Do you recycle at home?', 'What do you do with things you no longer need?', 'Did you learn about recycling at school?', 'What would help people in your area to waste less?'] },
  { id: 'mornings', intro: "Let's talk about mornings.", ask: ['What is the first thing you do in the morning?', 'Do you like getting up early?', 'Do you eat breakfast every day?', 'Would you like to change your morning routine?'] },
  { id: 'languages', intro: "Let's talk about languages.", ask: ['How many languages do you use in a normal week?', 'What do you find difficult about learning a language?', 'How do you like to practise English?', 'Is there another language you would like to learn?'] },
];
const EXPLAIN = 'and explain ';
export const CARDS: LongTurn[] = [
  { id: 'teacher', about: 'someone who taught you something useful', task: 'Describe a person who taught you something useful.', points: ['who this person is', 'what they taught you', 'how they taught it'], last: `${EXPLAIN}why it has been useful to you.`, after: 'Are you still in touch with this person?', discuss: ['What makes some people better teachers than others?', 'Do you think practical skills get enough attention in schools?', 'How is learning online different from learning face to face?', 'Will people still need teachers in fifty years?'] },
  { id: 'older', about: 'an older person you admire', task: 'Describe an older person you admire.', points: ['who this person is', 'how you know them', 'what they have done in their life'], last: `${EXPLAIN}why you admire them.`, after: 'Do your friends admire this person too?', discuss: ['What can young people learn from older people?', 'How has the role of grandparents changed in your country?', 'Whose job is it to look after people when they grow old?', 'Should people be allowed to work for as long as they want?'] },
  { id: 'leader', about: 'someone who leads others well', task: 'Describe someone you know who is good at leading other people.', points: ['who this person is', 'what group they lead', 'what they do when there is a problem'], last: `${EXPLAIN}why people are willing to follow them.`, after: 'Would you like to do what this person does?', discuss: ['Are good leaders born or made?', 'How is leading a company different from leading a family?', 'Why do some people avoid positions of responsibility?', 'How might technology change the way people are managed?'] },
  { id: 'quiet', about: 'a quiet place you like', task: 'Describe a quiet place you like to go to.', points: ['where it is', 'how you found it', 'what you do there'], last: `${EXPLAIN}why you like it.`, after: 'Do you usually go there alone?', discuss: ['Why are many modern cities so noisy?', 'What can governments do to reduce noise?', 'Do young and old people feel differently about silence?', 'Is it becoming harder for people to find time for themselves?'] },
  { id: 'building', about: 'an interesting building', task: 'Describe a building that you find interesting.', points: ['where it is', 'what it looks like', 'what it is used for'], last: `${EXPLAIN}why you find it interesting.`, after: 'Have you ever been inside it?', discuss: ['Why do people want to protect old buildings?', 'Is it right to spend public money on historic places?', 'How have homes changed in your country over the last few decades?', 'What might cities look like in the future?'] },
  { id: 'visit', about: 'a place you would like to visit', task: 'Describe a city or country you would like to visit one day.', points: ['where it is', 'how you learned about it', 'what you would do there'], last: `${EXPLAIN}why you want to go there.`, after: 'Who would you like to go with?', discuss: ['What are the benefits of travelling abroad when you are young?', 'What problems can large numbers of tourists cause?', 'Has the internet changed the way people travel?', 'Should people travel less to protect the environment?'] },
  { id: 'gadget', about: 'a piece of technology you use often', task: 'Describe a piece of technology that you use often, other than a phone.', points: ['what it is', 'when you started using it', 'what you use it for'], last: `${EXPLAIN}how it has made a difference to your life.`, after: 'Was it easy to learn how to use it?', discuss: ['Do you think people depend on technology too much?', 'Why do some older people find new technology difficult?', 'Which jobs are most likely to be changed by machines?', 'Should children learn to write computer programs at school?'] },
  { id: 'gift', about: 'a gift that meant a lot', task: 'Describe a gift you gave or received that meant a lot.', points: ['what the gift was', 'who gave it, and who it was for', 'what the occasion was'], last: `${EXPLAIN}why it meant so much.`, after: 'Do you enjoy choosing gifts for people?', discuss: ['When do people usually give gifts in your country?', 'Is an expensive gift better than a simple one?', 'Why do companies give gifts to their customers?', 'Do you think advertising makes people buy things they do not need?'] },
  { id: 'kept', about: 'something you have kept for a long time', task: 'Describe something you have kept for a long time.', points: ['what it is', 'where it came from', 'where you keep it'], last: `${EXPLAIN}why you have not thrown it away.`, after: 'Would you ever give it to someone else?', discuss: ['Why do people become attached to objects?', 'Do people today own too many things?', 'What can museums teach us that books cannot?', 'Do people repair things as often as they used to?'] },
  { id: 'decision', about: 'a difficult decision', task: 'Describe a difficult decision you had to make.', points: ['what the decision was', 'when you had to make it', 'who you talked to about it'], last: `${EXPLAIN}why it was difficult.`, after: 'Would you make the same decision today?', discuss: ['What kinds of decisions do young people have to make today?', 'Is it better to decide quickly or to take your time?', 'Should parents make important decisions for their children?', 'Can computers make better decisions than people?'] },
  { id: 'wrong', about: 'a plan that went wrong', task: 'Describe a plan that did not go the way you expected.', points: ['what the plan was', 'who was involved', 'what went wrong'], last: `${EXPLAIN}what you learned from it.`, after: 'Do you usually plan things in advance?', discuss: ['Why do some people enjoy planning more than others?', 'What can people learn from failure?', 'Are people today more afraid of making mistakes than in the past?', 'How should companies deal with mistakes made by their staff?'] },
  { id: 'helped', about: 'a time you helped someone', task: 'Describe a time when you helped someone you did not know well.', points: ['who the person was', 'what help they needed', 'what you did'], last: `${EXPLAIN}how you felt afterwards.`, after: 'Do you think they would have helped you?', discuss: ['Are people less willing to help strangers than they used to be?', 'What makes people volunteer their time?', 'Should schools ask students to do community work?', 'Who should help people in need, charities or the government?'] },
  { id: 'proud', about: 'an achievement you are proud of', task: 'Describe something you achieved that you are proud of.', points: ['what you achieved', 'how long it took', 'what was difficult about it'], last: `${EXPLAIN}why you are proud of it.`, after: 'Did you celebrate it?', discuss: ['How do people in your country measure success?', 'Does competition help children or harm them?', 'Is talent more important than hard work?', 'Does earning a lot of money mean that someone is successful?'] },
  { id: 'event', about: 'a celebration you enjoyed', task: 'Describe a festival or celebration you enjoyed.', points: ['what was being celebrated', 'where it took place', 'what people did'], last: `${EXPLAIN}why you enjoyed it.`, after: 'Would you go again?', discuss: ['Why are traditional festivals important?', 'Have celebrations in your country become too commercial?', 'How are family celebrations different from public ones?', 'Will today\u2019s traditions survive in the future?'] },
  { id: 'healthy', about: 'a healthy habit', task: 'Describe something you do, or would like to do, to stay healthy.', points: ['what it is', 'when and where you do it', 'how you first heard about it'], last: `${EXPLAIN}how it helps you.`, after: 'Is it popular among your friends?', discuss: ['Why do many people find it hard to stay healthy?', 'Should governments tax unhealthy food?', 'Do people today live more healthily than their grandparents did?', 'How can employers help their staff to stay well?'] },
  { id: 'film', about: 'a film or series you remember well', task: 'Describe a film or series that you remember well.', points: ['what it is about', 'when you watched it', 'who you watched it with'], last: `${EXPLAIN}why you still remember it.`, after: 'Would you watch it again?', discuss: ['Why do people enjoy watching stories?', 'How do films from other countries influence people?', 'Will cinemas survive now that people watch so much at home?', 'Should there be limits on what children are allowed to watch?'] },
  { id: 'news', about: 'a piece of news that interested you', task: 'Describe a piece of news that interested you.', points: ['what the news was', 'where you heard about it', 'who you discussed it with'], last: `${EXPLAIN}why it interested you.`, after: 'Do you follow the news every day?', discuss: ['How do people of different ages get their news?', 'Why does false news spread so quickly?', 'Does the media report too much bad news?', 'Should schools teach children how to judge what they read online?'] },
  { id: 'skill', about: 'a skill you want to learn', task: 'Describe a skill you would like to learn.', points: ['what the skill is', 'how you would learn it', 'how difficult it would be'], last: `${EXPLAIN}why you would like to learn it.`, after: 'When do you think you will start?', discuss: ['Which skills are most valuable in the job market today?', 'Is it harder to learn new things as you get older?', 'Should employers pay for their staff to be trained?', 'Which skills might disappear in the future?'] },
];

export interface Step {
  part: Part;
  /** The question itself, as shown and scored. */
  q: string;
  /** What the examiner says, with the lead-in. */
  say: string;
  card?: Card;
  /** The examiner may react to this answer with one more question. */
  follow?: boolean;
}
export interface Plan { steps: Step[]; /** Topic ids, so the next test can avoid them. */ used: string[] }

const cardText = (c: Card) => `${c.task} You should say: ${c.points.join('; ')}; ${c.last}`;

/** Builds one test. Topics from recent tests are left out while there are enough others. */
export function makePlan(mode: Mode, recent: string[] = [], random: () => number = Math.random): Plan {
  const pick = <T extends { id: string }>(from: T[], n: number): T[] => {
    const seen = (x: T) => recent.indexOf(x.id); // recent is newest first, so -1 is unused and a higher number is older
    const order = from.map((x) => ({ x, age: seen(x) === -1 ? Infinity : seen(x), r: random() }));
    return order.sort((a, b) => (a.age === b.age ? a.r - b.r : a.age > b.age ? -1 : 1)).slice(0, n).map((o) => o.x);
  };
  /** Some of the questions, still in their order. */
  const some = (ask: string[], n: number, first: boolean) => {
    const rest = ask.map((_, i) => i).filter((i) => !first || i > 0).sort(() => random() - 0.5).slice(0, first ? n - 1 : n);
    return (first ? [0, ...rest] : rest).sort((a, b) => a - b).map((i) => ask[i]);
  };
  const steps: Step[] = [], used: string[] = [];
  if (mode === 'full' || mode === '1') {
    for (const [n, t] of [...pick(OPENERS, 1), ...pick(TOPICS, 2)].entries()) {
      used.push(t.id);
      some(t.ask, 3, true).forEach((q, i) => steps.push({ part: 1, q, say: i ? q : `${n ? '' : "Hello, I'm your examiner today. In this first part, I'd like to ask you some questions about yourself. "}${t.intro} ${q}` }));
    }
  }
  if (mode === '1') return { steps, used };
  const [turn] = pick(CARDS, 1);
  used.push(turn.id);
  if (mode !== '3') {
    const { task, points, last } = turn;
    steps.push({ part: 2, q: cardText(turn), card: { task, points, last }, say: "Now I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. You have one minute to prepare first, and you can make notes. Here is your card." });
    steps.push({ part: 2, q: turn.after, say: `Thank you. ${turn.after}` });
  }
  if (mode !== '2') {
    const lead = mode === '3' ? `Imagine you have just talked about ${turn.about}. I'd like to discuss some more general questions about this. ` : `We've been talking about ${turn.about}, and I'd like to discuss some more general questions about this. `;
    some(turn.discuss, 3, false).forEach((q, i) => steps.push({ part: 3, q, say: i ? q : lead + q, follow: true }));
  }
  return { steps, used };
}

export const CRITERIA = {
  fluency: 'Fluency and coherence',
  vocabulary: 'Lexical resource',
  grammar: 'Grammatical range and accuracy',
  pronunciation: 'Pronunciation',
} as const;
/** Everyday words for the same four, where space is short. */
export const SHORT = { fluency: 'Fluency', vocabulary: 'Vocabulary', grammar: 'Grammar', pronunciation: 'Pronunciation' };
export type Criterion = keyof typeof CRITERIA;
export const CRITERION_IDS = Object.keys(CRITERIA) as Criterion[];

const band = z.number().int().min(1).max(9);
export const Marked = z.object({ band, why: z.string(), up: z.string() });
export const BandReport = z.object({
  marks: z.object({ fluency: Marked, vocabulary: Marked, grammar: Marked, pronunciation: Marked }),
  summary: z.string(),
  fixes: z.array(z.object({ said: z.string(), better: z.string(), why: z.string() })),
  plan: z.array(z.string()),
});
export type BandReport = z.infer<typeof BandReport>;
/** The four criteria count equally. IELTS does not publish how a Speaking average is rounded, so this rounds down to a half band rather than promise too much. */
export const overall = (r: BandReport) => Math.floor((CRITERION_IDS.reduce((sum, c) => sum + r.marks[c].band, 0) / 4) * 2) / 2;
export const showBand = (b: number) => b.toFixed(1);

export const Said = z.object({ part: z.union([z.literal(1), z.literal(2), z.literal(3)]), q: z.string(), text: z.string(), seconds: z.number(), pauses: z.number().nullable() });
export type Said = z.infer<typeof Said>;
export const IeltsTest = z.object({ id: z.string(), at: z.number(), mode: z.enum(['full', '1', '2', '3']), complete: z.boolean(), used: z.array(z.string()), said: z.array(Said), report: BandReport });
export type IeltsTest = z.infer<typeof IeltsTest>;

/** Below this there is too little speech for any band to mean much. */
export const ENOUGH_WORDS = 120;
