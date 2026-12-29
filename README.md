<p align="center">
  <img src="public/mark.svg" width="72" height="72" alt="Aazmaa logo">
</p>
<h1 align="center">Aazmaa · आज़मा</h1>
<p align="center"><strong>Make the mistake here first.</strong></p>
<p align="center">
  A multilingual, voice-first apprenticeship simulator for practising real-world decisions.
</p>
<p align="center">
  <a href="https://aazmaa.vercel.app"><strong>Try the live app</strong></a> ·
  <a href="https://youtu.be/mKQEg47sOFo"><strong>Watch the full demo</strong></a> ·
  <a href="#run-locally">Run locally</a>
</p>
<p align="center">
  <a href="https://youtu.be/mKQEg47sOFo"><img src="docs/final-demo.jpg" width="780" alt="Aazmaa full product walkthrough, five minutes and sixteen seconds"></a>
</p>

**11 languages + code-mixed input · 15 decision cases · 3 interactive workshops · Custom shifts · 11 Sarvam integrations**

Built for the Sarvam Year-End Hackathon 2026, Track 04 (Learn a New Skill).

## Why Aazmaa?

Learning the steps of a job is different from learning which question to ask before making a promise. A printer can forget earlier bookings, a tailor can cut away a customer's keepsake, and a dispatcher can pay for a truck they never needed. The consequences become clear only after a decision has been made.

Aazmaa gives vocational learners, beginners and instructors a safe place to develop that judgement. A learner interviews a customer in a familiar language, makes a decision, sees the actual consequence and tries a different situation. A practitioner can also turn a reviewed story into a reusable exercise.

Access to practical experience is uneven. A [2024 tracer study of ITI graduates in Karnataka](https://www.dgt.gov.in/sites/default/files/2024-05/Tracer%20Study%20of%20ITI%20Graduates%20in%20the%20state%20of%20Karnataka.pdf#page=63), hosted by the Directorate General of Training, found that 905 of 4,905 respondents had undertaken an apprenticeship. Aazmaa explores a supplementary way to rehearse workplace decisions. The exercises are fictional and still need practitioner validation.

## Try the main exercise

Open the [print shop shift](https://aazmaa.vercel.app/#shift/printing). No account or API key is required.

A customer needs **750 posters**, eight print runs. Nine slots remain, but two are already booked. A partner charges ₹200 per run and your budget is ₹400.

1. **Make a promise.** Check earlier bookings, reserve one partner batch and commit your plan.
2. **Recover from a disruption.** A paper jam removes one slot. A rush booking costs ₹400, so buying the extra batch would take your total to ₹600. Ask for new terms.
3. **Replay the decision.** Reserve two partner batches in advance, commit and recover. The same order now fits the budget.
4. **Test your understanding.** Choose **Try two new orders** to apply the same principle in a different trade. After both answers, Cowork can coach the decision.

The simulator checks every permitted allocation and keeps the original receipt, replay and transfer-test score separate.

> Live AI features use a free Render backend that may take a moment to wake up. Local practice remains available while it starts. Public live AI usage is limited.

## The learning experience

Aazmaa follows a repeatable learning loop across workplace settings.

The home page introduces Aazmaa with animated workplace storytelling and an interactive preview of the concert poster shift. Open [Workshops](https://aazmaa.vercel.app/#workshops) to access the exercise catalogue, skill paths, shift simulator and Rule Lab.

| Step | What happens |
| --- | --- |
| Ask | Interview a simulated customer by voice or text to find missing constraints. |
| Decide | Commit a cut, quote, delivery plan, negotiation or other action. |
| Inspect | See the resulting financial, material or scheduling consequence. |
| Replay | Change one fact or revisit the decision with a better plan. |
| Teach and transfer | Explain the rule to an AI apprentice and test it on unfamiliar cases. |

![Aazmaa workshop catalogue](docs/workshops.jpg)

### Features

| Area | What you can do |
| --- | --- |
| **Shift simulator** | Run batch-based jobs in printing, baking, delivery or tailoring. Plan capacity, handle disruptions, see spending against the budget, compare replay outcomes and renegotiate impossible promises. |
| **Customer practice** | Speak with a simulated customer through streaming speech-to-text (STT) and text-to-speech (TTS), or managed Samvaad calls. Review the interpreted action before committing. |
| **Rule Lab** | Teach a rule, answer four orders independently and see how Prism applies the instruction. Revise the rule on the same orders or test a fresh set. |
| **Skill paths** | Practise across logistics, retail, leadership, teaching and other settings. Four field tests distinguish guided answers, independent solves and unaided recall after 24 hours. |
| **Creator Studio** | Turn an interview, story, redacted PDF or voice note into a reviewed decision case or shift. Inspect extracted facts, edit alternatives and export the approved exercise. |
| **Multiplayer** | Connect three businesses to one family budget. Play solo or join a shared room with up to four participants, negotiate, approve and reopen orders. Completed receipts remain in My Journey. |
| **Offline classroom** | Download a standalone HTML exercise with no network dependency. Teachers can recheck returned decisions, reject duplicate files, export aggregate CSV reports and download focused teaching briefs. |
| **Personal coaching** | Use Cowork for targeted solo or classroom discussions and Gemma via Token Factory for reasoning feedback. Content Studio produced the Hindi and Kannada voice-note lessons bundled for offline use. |

### Interactive workshops

The Wedding Rush is one connected simulation within the broader vocational practice catalogue.

| Workshop | Learning challenge |
| --- | --- |
| **Katra — Tailoring** | Position two bag panels while preserving a continuous strip of original gold trim. |
| **Sauda — Pricing** | Negotiate who provides envelopes and quote a price covering the full order cost. |
| **Do Taraf — Scheduling** | Schedule 120 cupcakes around an existing oven booking, cooling time and guest arrival deadlines. |

The three roles share a budget in multiplayer. Revising a quote or accepting substitute material changes the final wedding bill. Earlier rounds retain their original terms.

### Teach a rule and see whether it generalises

![Rule Lab compares a learner and apprentice across four orders](docs/rule-lab.jpg)

In a recorded Rule Lab run, the learner answered all four cases correctly. Their instruction, "Always accept the order", scored **2/4**. A revised instruction that checked remaining capacity scored **4/4** on the same four orders. The learner's results and the apprentice's interpretation are evaluated separately.

This is an example of behaviour inside the simulator, with no claim of measured learning gains in real workers.

## How Aazmaa uses Sarvam

| Product | Role in Aazmaa |
| --- | --- |
| **Sarvam Speech-to-Text (STT) · Saaras v4** | Streaming speech recognition, interruption detection and short voice inputs. |
| **Sarvam Text-to-Speech (TTS)** | Spoken customer responses, multilingual read-aloud, feedback and demo narration using `bulbul:v4-flash` through the REST and streaming speech APIs. |
| **Voice Agents · Samvaad** | Managed web calls with the approved scenario brief. |
| **Sarvam 105B Conversations** | Interprets questions, drafts cases and extracts order quantities with supporting quotes. |
| **Mayura / Sarvam Translate** | Localises new dialogue and checks that numeric values survive translation. |
| **Document AI** | Extracts text from a redacted one-page PDF or image for human review. |
| **Dictate** | Provides cleaned voice-note text alongside the raw transcript for correction. |
| **Prism** | Matches spoken or typed proposals to supported actions and evaluates learner-taught rules. |
| **Token Factory · Gemma 4** | Challenges explanations and asks a follow-up question without changing the result. |
| **Cowork** | Deployed Classroom Mentor generates targeted practice discussions for individuals and classes. |
| **Content Studio** | Hindi and Kannada dubbing of a fictional teammate's audio lesson, bundled with the offline exercise. |

The interface supports English, Hindi, Kannada, Tamil, Telugu, Malayalam, Marathi, Bengali, Gujarati, Punjabi and Odia. Learners can switch languages during an exercise without losing their decisions.

**Code-mixed practice.** Learners can speak or type naturally in combinations such as Manglish (Malayalam + English), Tanglish (Tamil + English), Hinglish and Kannada–English. Saaras supports code-mixed transcription, and the AI interprets the intended question. Live checks matched both `protective wrapping kazhinju vanil ethra cases fit aavum?` and `protective wrapping pannina apram van-la ethana cases fit aagum?` to the same delivery question.

## Architecture

```mermaid
flowchart LR
    A["React / Vite frontend"] -->|HTTP + WebSocket| B["Node.js backend"]
    A --> C["Local learning history"]
    A --> D["Shared deterministic rules"]
    B --> D
    B --> E["Multiplayer rooms"]
    B -->|Server-side credentials| F["Sarvam services"]
    A -->|Managed web call| F
```

- **Frontend** — React 19, Vite and responsive CSS.
- **Backend** — Node.js, TypeScript and WebSockets.
- **Shared logic** — validated case schemas, Zod and deterministic scoring in both the browser and server.
- **Storage** — browser-local attempts and approved cases, with in-memory multiplayer rooms.
- **Deployment** — Vercel frontend and Render backend, automatically deployed from GitHub.

Sarvam interprets language, generates drafts and coaches learners. Approved facts and shared decision rules determine the consequences and scores. Credentials remain on the backend.

## Run locally

Prerequisite: Node.js 22.13 or later.

```sh
git clone https://github.com/akshayks13/Aazmaa.git
cd Aazmaa
npm ci
npm run dev
```

Open `http://localhost:5173`. Local practice works immediately without credentials.

To enable the live Sarvam features, copy `.env.example` to `.env`, set `SARVAM_API_KEY` on the server and restart. The separate managed Voice Agents and Cowork configuration is covered in the developer guide. Keep API credentials out of the frontend and repository. Microphone access requires localhost or HTTPS.

### Testing

```sh
npm run check
npx playwright install chromium
npm run test:browser
```

The automated checks cover linting, TypeScript, regional-language coverage, offline packs, scoring, production builds and browser flows. The latest release passed **53 unit tests and 55 browser tests**. Live service tests are available separately and consume Sarvam credits.

## Documentation and demos

| Resource | Purpose |
| --- | --- |
| [Practice guide](docs/guide.md) | Step-by-step learner and teacher workflows, shared rooms and offline exercises. |
| [Developer guide](docs/development.md) | Project structure, API configuration, deployment and opt-in verification of all eleven integrations. |
| [Illustrated guide](docs/Aazmaa-Guide.docx) | Detailed, illustrated walkthrough of the application. |
| [Quick demo (1:31)](https://youtu.be/AmdFEg4CVzg) | The print-shop simulation in a short walkthrough. |
| [GitHub Actions](https://github.com/akshayks13/Aazmaa/actions) | Automated build and test results. |

## Scope and limitations

- Built-in situations are fictional. Practitioners have yet to validate the scenarios, and educational effectiveness requires actual learner evaluation.
- Regional translations need fluent-speaker review. Local word matching and hints count as guided practice, with independent and recall scores tracked separately.
- Public live calls and AI requests have server-side limits. Shared rooms expire after eight idle hours or a server restart, while completed receipts remain on participating devices that saved them.
- Offline practice does not require an API key. Live authoring, translation, coaching and calls require Sarvam access.

<p align="center"><strong>Aazmaa — practise the decision, understand the consequence, teach the skill.</strong></p>
