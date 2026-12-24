# Sayberry

Practise a conversation out loud before it happens. You talk to an AI that plays an interviewer, a doctor, a colleague or a person you describe yourself. After up to six answers you get a score, the sentences worth changing, your speaking pace and your filler words.

It also has a practice IELTS Speaking test: all three parts with an AI examiner, an estimated band for each official criterion, and what to change to reach the next band.

One Expo codebase for Android, iPhone and web, with its own small server.

**Try it: https://sayberry.vercel.app**

![Home screen on a computer, with Berry the strawberry and the row of characters](docs/screenshots/web-berry.png)

## Screenshots

### On a phone

| Home | A talk | Score | IELTS practice | Estimated band |
|:-:|:-:|:-:|:-:|:-:|
| <img src="docs/screenshots/phone-home.png" alt="Home on a phone" width="170"> | <img src="docs/screenshots/phone-talk.png" alt="A talk on a phone" width="170"> | <img src="docs/screenshots/phone-score.png" alt="Score on a phone" width="170"> | <img src="docs/screenshots/phone-ielts.png" alt="IELTS practice on a phone" width="170"> | <img src="docs/screenshots/phone-ielts-result.png" alt="Estimated band on a phone" width="170"> |

### On a computer

| Home | A talk | Estimated IELTS band |
|:-:|:-:|:-:|
| <img src="docs/screenshots/web-home.png" alt="Home on a computer" width="290"> | <img src="docs/screenshots/web-talk.png" alt="A talk on a computer" width="290"> | <img src="docs/screenshots/web-ielts-result.png" alt="Estimated IELTS band on a computer" width="290"> |

## Run it

1. `npm ci`
2. Copy `.env.example` to `.env.local` and add a free [Gemini key](https://aistudio.google.com/apikey). It stays on the server.
3. `npm run web` for the browser, or `npm start` and scan the code with Expo Go.

## Put it online

It runs at https://sayberry.vercel.app on [Vercel](https://vercel.com): `vercel.json` builds the site and `api/index.js` answers every page and AI route.

1. Once: `vercel env add GEMINI_API_KEY --environment production`, and paste the key when it asks.
2. `npm run deploy`, also after every change to the code or the key.

`npm test`, `npm run typecheck` and `npm run lint` check the code.

## How it works

- **Speech in:** the app records up to 60 seconds. One Gemini call writes down the exact words, "um" included, and answers in character.
- **Speech out:** the voice built into the phone or browser.
- **Feedback:** Gemini scores four things from 1 to 5 and suggests better sentences. The server drops any quote the speaker did not actually say.
- **Measured in code:** words a minute and filler words (`src/practice/speech.ts`).
- **IELTS practice:** see below.
- **Points:** a talk earns its score, 20 for each mission and 30 for the scene of the day. Missions are checked in code (`src/practice/missions.ts`), ranks are in `src/practice/record.ts`.
- **Characters:** Berry and eleven others are drawn in code (`src/ui/cast.ts`) and moved in `src/ui/Mascot.tsx`: they wave, talk, listen, think and celebrate. To add a scene, add a look and a mood (`src/ui/theme.ts`). The line figure behind them is decoration, not an analysis of the voice.
- **Home screen:** people can add the site to their phone like an app. `public/manifest.json` holds its name, icons and pictures, `src/web/install.ts` picks the right steps for each browser, and the button is `src/ui/GetApp.tsx`. It still needs the internet.
- **Storage:** conversations and scores stay on the device. The server stores nothing.

| Folder | What is in it |
|---|---|
| `src/app` | Screens and the API routes |
| `src/practice` | Scenes, IELTS questions, missions, measurements and saved progress |
| `src/server` | Prompts, marking, the Gemini connection and usage limits |
| `src/web` | Adding the site to the home screen |
| `src/voice` | Microphone and spoken voice |
| `src/ui` | Characters, colours of each scene and shared parts |

## IELTS Speaking practice

| Part | In the app | Official format |
|---|---|---|
| 1 | 9 questions on 3 topics | 4 to 5 minutes on familiar topics |
| 2 | Task card, 1 minute to prepare, up to 2 minutes of talk, 1 more question | 3 to 4 minutes, one or two more questions |
| 3 | 3 questions linked to the card, each with a follow-up that reacts to the answer | 4 to 5 minutes, more general and abstract |

- **Sources:** the [test format](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-speaking), [band descriptors](https://ielts.org/cdn/ielts-downloadable-assets/ielts-guidance-and-support/ielts-guides/ielts-speaking-band-descriptors.pdf), [assessment criteria](https://ielts.org/cdn/ielts-downloadable-assets/ielts-guidance-and-support/ielts-guides/ielts-speaking-key-assessment-criteria.pdf) and [scoring](https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail) from ielts.org. The bands are shortened in our own words in `src/server/examiner.ts`.
- **Questions:** IELTS does not publish its live questions. Ours are original, on themes that test takers report (`src/practice/ielts.ts`). Recent topics are not repeated while others are left.
- **Marking:** each recording is written down and its pronunciation judged by ear. At the end the transcript, pace, fillers and measured pauses are marked for the other three criteria. Pronunciation is the average over the recordings, weighted by length.
- **Silence:** given a silent recording and the question, the AI often invented a fitting answer. So the app does not send silence, and the AI writes speech down without seeing the question. Keep it that way, and test again after changing the model.
- **Band:** the four criteria count equally. IELTS does not publish how the Speaking average is rounded, so the app rounds down to a half band.
- **Not checked yet:** the bands have not been compared with real examiners' scores. Do that with recordings that have an official score before promising accuracy to anyone.
- **Cost:** a full test is up to 21 AI calls.

## Before a public launch

- IELTS is a trademark of its owners. Keep it out of the app's name and icon, and keep the "not connected with IELTS" note.
- Check the name Sayberry in a trademark register. On 24 December 2026 no app or company with that name showed up in the App Store, Play Store or a web search, but sayberry.com is taken. The name is in `src/brand.ts` and `app.json`.
- Move to a paid Gemini plan. The free tier is for testing and is not allowed for users in the EEA, UK or Switzerland.
- Move the usage limits in `src/server/limits.ts` to shared storage. They are only kept in memory now, and Vercel can run several copies at once, each with its own count.
- Send reports of AI answers somewhere lasting (`src/server/report.ts`). Vercel's free plan keeps its log for one hour.
- The installed app finds the server through `origin` in `app.json`. Change it there if the address changes.
