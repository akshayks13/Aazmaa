# Developer guide

[Aazmaa](../README.md) · [Practice guide](guide.md) · [Voice setup](#voice-setup-and-verification) · [Project structure](#project-structure)

## Run locally

Use Node.js 22.13+ for development. From the project folder, run

```sh
npm ci
npm run dev
```

Open [Aazmaa on this computer](http://127.0.0.1:5173). For the compiled version, stop the development server and run `npm run build && npm start`. Both servers default to the same port.

The app starts in local practice mode without credentials. To enable Sarvam features, copy [the example environment file](../.env.example) to `.env`, set `SARVAM_API_KEY` and restart. Keep keys on the server. The status indicator checks configuration only. The live verification commands below use fictional examples and consume API credits.

## Tests

Run the standard checks from the project root. The browser suite starts its own keyless server on port 5218. Run the build first for the production access test. Set TEST_URL only to target a separate running server.

```sh
npm run check
npx playwright install chromium
npm run test:browser
```

Run `npm run build:sampler` after changing the offline template, bundled translations or built-in cases. CI checks the generated file against the source. Run `npm run check` for lint, types, UI coverage, numeric consistency, unit tests and the production build. The GitHub Actions workflow also exercises Chromium without an API key. Use `npm run format` to format source and tests.

## Shift simulator

- [Shared shift rules](../shared/shift.ts) validate orders, round up partial batches, lock prepaid work and enumerate feasible allocations. The browser rechecks submitted actions against the original order. A receipt is an editable practice file, with no identity or exam guarantees.
- [Sarvam extraction](../server/services/shift.ts) checks each proposed integer against a quoted passage from the source. This catches missing evidence and clipped digits. An author must still check the meaning and units. Enter numbers as digits. Typed, spoken and document inputs need permission and redaction.
- Run `npm run build:shift` after changes to the shift UI, rules, translations or artwork. Commit the generated [standalone page](Shift.html) with the source. The server reads that file for classroom downloads. Keep `docs/Shift.html` in the application directory when packaging. The file uses the same React exercise and scorer, with embedded assets and a policy blocking network connections.
- Run `npm run check:shift` to send fictional English and Hindi stories and one reasoning prompt to Sarvam. It consumes credits. The browser tests cover the exported exercise without a network, language changes, anonymous returns and duplicate handling.

## Eleven Sarvam integrations

| Service | Working feature | Verification command |
| --- | --- | --- |
| [Voice Agents (Samvaad)](https://docs.sarvam.ai/voice-agents/deploy/sdks/web) | Run a managed customer conversation using the current case brief | `npm run check:customer` |
| Saaras v4 | Stream microphone input, detect interruptions and transcribe speech | `npm run check:voice` |
| Bulbul v4 Flash | Stream the customer’s voice and read feedback aloud | `npm run check:voice -- --all` |
| Sarvam Translate v1 | Translate and verify numeric digits before playback | `npm run check:languages` |
| Sarvam 105B Conversations | Create cases, ask for missing details and interpret questions | `npm run check:sarvam` |
| Prism | Match free replies to named actions and apply a rule separately to two facts | `npm run check:sarvam` |
| [Document AI](https://docs.sarvam.ai/doc-ai/parse/response-format) | Read a single page, poll completion and recover ordered text blocks | `npm run check:studio` |
| [Dictate](https://docs.sarvam.ai/api/api-guides-tutorials/dictate/overview) | Review the cleaned wording beside the raw voice-note transcript | `npm run check:studio` |
| [Token Factory](https://docs.sarvam.ai/api/token-factory) · Gemma 4 | Critique a learner’s reasoning and pose a follow-up after the decision | `npm run check:studio` |
| Cowork via [Managed Agents](https://docs.sarvam.ai/managed-agents/quickstart) | Generate a three-role classroom discussion from a verified topic | `npm run check:mentor` |
| [Content Studio](https://docs.sarvam.ai/creative/api/dubbing/overview) | Dub the shift voice note once for Hindi and Kannada | `node --import tsx --test tests/lesson.test.js` checks the offline recordings and UI |

The optional `npm run check:decisions` runs 12 live checks for paraphrased actions and abstentions plus four checks of a timing rule with both action orders.

### Voice note production

The English message uses Bulbul v4 Flash with the Aditi preset. The [authoring script](../scripts/dub-lesson.mjs) sends only that fictional recording to Content Studio. It requests Ishita in Hindi and Kannada with cloning disabled, then downloads the audio and subtitles into a temporary review directory. Playback, builds and tests use the checked-in assets without spending credits.

To regenerate intentionally, run `node --env-file=.env scripts/dub-lesson.mjs --create` once. This uses dubbing credits. Use `--resume JOB_ID` instead to fetch an existing job. Review the exported subtitles against the spoken claim, update the Hindi and Kannada transcripts and convert approved tracks to mono 16 kHz PCM WAV in `public/lessons/rush`. Run `npm run build:shift` before testing.

### Classroom Mentor

Create a private agent with the [classroom definition](../server/agents/classroom.json) using Sarvam’s [agent setup](https://docs.sarvam.ai/managed-agents/features/agents-and-models). Save a version, deploy it and set `SARVAM_CLASSROOM_AGENT_ID` alongside the server’s existing `SARVAM_API_KEY`. Restart the backend. The classroom ID is separate from the Samvaad voice ID. The agent uses Sarvam 105B with external tools disabled.

The [mentor service](../server/services/mentor.ts) accepts only a supported trade, skill focus and language. For each of twelve topics it starts a fresh conversation on first use, parses the completed reply and caches the dialogue in memory. Sarvam Translate localises the fixed dialogue on demand. The brief and answer key work even if generation fails. Run `npm run check:mentor -- --all` to test the four trades and all interface languages. Live calls consume credits.

### Voice setup and verification

The built-in call needs only a server-side `SARVAM_API_KEY`. Use headphones and HTTPS or localhost. Microphone audio streams at 16 kHz through the Node server to Saaras. Sarvam 105B interprets the question and a short follow-up. The case supplies the answer. Prism can propose a decision, and Bulbul streams the reply. Mute stops sending audio. Leaving the page, hiding the tab or reaching three minutes ends a call. Aazmaa keeps recent lines in the open call and can save the accepted text in local attempt history. Sarvam processes audio and text under its service terms. Use fictional or consented data.

Run `npm run check:voice -- --all` to synthesize both voices in each language and check detection and transcription of one synthetic question per language. It uses API credits. The browser suite separately checks interruption, mic release, recovery and the confirmation step.

**Optional managed Samvaad agent.** The [Voice Agents web SDK](https://docs.sarvam.ai/voice-agents/deploy/sdks/web) appears as a third choice when the three IDs and both server keys in `.env.example` are present. Keep the model key in `SARVAM_API_KEY`. Set `SARVAM_AGENT_API_KEY` from [Voice Agents → Settings → API Key](https://docs.sarvam.ai/voice-agents/settings/api-key) in the same workspace as the committed agent. Only the backend signing request uses this credential. See the [committed agent instructions and sample test](samvaad-customer.md).

Restart the server after setting the IDs. The server signs a call only for the configured agent. Managed audio and the case brief go to Sarvam. Check recording and retention settings in Indus before use. Automated tests exercise the actual SDK with a simulated server, including signing, transcript handling, microphone release and unavailable-agent recovery. To verify a live call in your own workspace, run the browser conversation check below.

**Test a real browser conversation.** Start Aazmaa locally with the server credentials and install the test browser with `npx playwright install chromium`. Run `npm run check:customer` for the managed agent or `npm run check:customer -- --direct` for the built-in customer. Add `--malayalam` after the npm argument separator to run the same exercise in Malayalam, for example `npm run check:customer -- --malayalam`. Set `PORT` to match your local server if it differs from 5173. The managed check fails when the workspace is unconfigured and never silently switches voices. Both checks use a synthetic microphone, consume credits, and verify audio playback, the answer about van capacity, a proposed action, microphone release and explicit confirmation. Neither places a telephone call.

## Languages and data

On-demand translation and spoken playback support English, Hindi, Kannada, Tamil, Telugu, Malayalam, Marathi, Bengali, Gujarati, Punjabi and Odia. The language menu changes navigation, controls, built-in scenarios, assessment and creator screens. Ten bundled regional language packs load on demand. These machine-assisted translations need fluent-speaker review. User-created material, room messages and free-form coaching may retain their original wording. Use the translation button where available. The downloadable pack includes all 11 languages. Individual case downloads include English and the current interface language. Studio exports preserve the exact wording the creator approved.

Input language detection uses script and word cues and can miss code-switching, especially Hindi and Marathi. Review critical quantities and translations. Local practice supports typed questions, suggested questions and available device voices.

The browser stores solo attempts, cases, uploaded explanation clips and room access locally. Clear site data to erase local copies. Use consented, anonymised material.

Live microphone input, selected text, and documents or voice notes submitted for processing go to Sarvam. Use fictional examples or get permission. Aazmaa checks that translations preserve numeric digits, including local digits. On a mismatch it can retry once with marked quantities. A second mismatch blocks playback.

## Project structure

React 19 and Vite serve the browser app. The Node.js server hosts the API and Vite middleware during development and serves the compiled assets in production. TypeScript checks the shared rules, case definitions, review scheduler and backend services for coaching and document intake. The server uses pdf-lib for page counts and Zod for structured response validation. Existing React JSX and server JavaScript modules use ESLint and automated tests.

| Location | Responsibility |
| --- | --- |
| `src/app` | Application state, navigation, storytelling homepage and separate workshop catalogue |
| `src/features` | Authoring, practice, workshops, multiplayer rooms and journey |
| `src/i18n`, `src/features/voice` | Regional language packs, customer calls and transcript controls |
| `src/components` | Shared controls, speech, translation and replay |
| `src/hooks`, `src/lib` | Local persistence and browser API requests |
| `src/styles` | Theme, shell, feature styles and responsive rules |
| `shared` | Wedding feasibility, decision scoring and the case schema |
| `server/http`, `server/services` | API routing, request limits, model calls and response checks |
| `server/rooms.js` | In-memory roles, proposals and approved receipts |
| `scripts` | Opt-in live service checks |
| `tests` | Rules, mocked service checks and browser journeys |

The workshop catalogue uses one WebP per illustration in [public/art](../public/art). Built-in practice images use the case ID as their filename. Studio cases use the Aazmaa mark or the tailoring illustration. Use the same artwork for a trade in the catalogue, its workshop and Rule lab.

## Hosting considerations

### Public demo

Both hosts track the GitHub repository’s `main` branch. A push starts independent Vercel and Render builds, so one host may finish first. Check the short commit IDs in the [frontend version](https://aazmaa.vercel.app/version.json) and [backend health check](https://aazmaa-api.onrender.com/healthz) before sharing a release. CI checks run separately.

- Vercel builds the React app with `npm ci --include=dev` and `npm run build`, serving `dist`. Only the production project sets `VITE_API_ORIGIN` to the backend origin. Vite embeds this public URL into the build. App icons and the classroom template are served from the frontend.
- Render runs the Node service in Aazmaa → Production. Set `AAZMAA_PUBLIC_ORIGIN` on the backend to the exact HTTPS origin of the production frontend. This opts into anonymous, limited live access and takes precedence over private invites. All Sarvam credentials belong in the backend environment only. Never use a Vite prefix for credentials.
- Anonymous usage is limited to 60 AI requests including up to four voice starts per network per hour. All visitors combined have 300 requests including up to 20 starts per 24-hour window. Both direct and managed calls count. Network identification is best effort behind a proxy. An origin check restricts browser access but cannot authenticate a user. Counters reset on restart or redeployment and cannot enforce a monetary cap.
- The frontend retries startup for a sleeping server. Shared rooms need the backend. Classroom downloads, local decisions and replay work while it wakes.

### Single-server setup

[render.yaml](../render.yaml) runs the React build, Node API and [WebSockets](https://render.com/docs/websocket) on one service. Keep a single instance while rooms, invite sessions and quotas use memory. Free instances can sleep. A restart clears rooms, sessions and quotas. Browser progress stays on that device and origin.

**Public practice** works without credentials. On Render or when listening on a non-loopback host, live calls are disabled unless both the server key and valid invites are configured. Use the production build and HTTPS. Never expose a local development server through a public tunnel.

**Private live access** lets reviewers try the paid features. Set `SARVAM_API_KEY` and `AAZMAA_INVITES` in the server environment. Generate a unique random code per reviewer, for example with `openssl rand -hex 24`. Separate codes with commas. Each accepts 20–128 letters, digits, underscores or hyphens. Never reuse an API key as an invite. The optional managed voice agent requires its own settings above.

Choose **Unlock live features** on the home screen. The browser receives a one-hour HTTP-only session. Choose **End live access** in the footer on a shared device. A code has a shared allowance of 120 requests per hour across sign-ins and a burst limit of 60 per minute. AI requests, voice connections and managed call signing use that allowance. An invite can be reused until removed from configuration. Rotate codes after review.

The allowance measures app requests, not money or audio minutes. A single request may involve multiple provider calls. Use a separate demo key with provider limits and monitor consumption. For a larger deployment, move session, room and quota state into shared persistent storage.
