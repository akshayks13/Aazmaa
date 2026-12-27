# Aazmaa · आज़मा

**Make the mistake here first.**

[Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon#tracks) · Track 04 · Learn a New Skill

[Download the offline practice pack](https://github.com/akshayks13/Aazmaa/raw/refs/heads/main/docs/Aazmaa.html) · [Watch the original demo](https://youtu.be/ZVH2C4Z4hbI) · 27 December 2026

Aazmaa turns a practitioner’s story into a challenge you can play in your own language. You get the information they had, make the call yourself, then hear what they noticed. Rewind one decision and see what changes.

| Try it | What changes |
| --- | --- |
| A colleague was interrupted twice. What do you say? | They may want a protected turn to speak, or they may want an anonymous note read out. |
| A shop has a limited budget for stock. Which lot should it buy? | Confirmed orders determine whether the bulk discount is worth it. |
| One wedding links a tailor, printer, baker and organiser. Can everyone keep their promises? | Two perfect bags can leave different amounts of usable border and change the family’s bill. |

The creator studio supports workplace and everyday experiences. A contributor can speak in Kannada, check the learner’s choices and explain what happened. A learner can ask in Hindi and hear the answer in Hindi. General cases use two author-approved outcomes. The three hands-on workshops also calculate material, pricing and scheduling constraints.

*Aazmaa* comes from [आज़माना](https://www.rekhtadictionary.com/meaning-of-aazmaanaa?lang=hi), to try or put something to the test.

## Can you get four decisions right and teach two wrong?

Open **Rule lab** in the full app. Choose **Try a flawed rule**, then **Reveal four orders**. Decide whether a delivery van, a radio station, a bakery and a print shop can each take another order. One order fits exactly. Another misses by one unit.

**Compare with my apprentice** sends Sarvam Prism four separate requests. Each contains your instruction, one job's quantities and two possible actions in randomized order. Your choices and the answer key stay on your device. The app scores both sets of decisions using the remaining capacity. A low-confidence reading appears as unclear.

In this recorded run, the learner got all four right. “Always accept the order” got two. **Revise my rule** keeps the same quantities and choices. Try “Accept the order if the new order is less than or equal to available capacity. Otherwise request more capacity.” Then try **New orders** or take the community radio field test.

![After revision, the same four orders show a match in all four jobs, including an exact fit in the van and a one-tray shortfall at the bakery.](docs/rule-lab.jpg)

Rule lab keeps the last 20 score summaries in the current browser. It saves neither the rule text nor the audio in those summaries. Without Prism you can still check your decisions locally. The offline HTML pack is a smaller set of exercises.

## Talk to the customer

Open **Live customer practice** with a configured server. Choose Simran or Shubh for the built-in customer, or Samvaad for the managed agent. Press **Talk live** and ask “How many will fit after wrapping?” You can interrupt, ask for the order again, or propose a plan aloud. Check the transcript and confirm the proposed action. If the app hears only part of a question, repeat it or edit the text before continuing.

![A live call using synthetic microphone input. Four wrapped cases fit, and the learner checks a proposal to book a larger truck.](docs/talk-live.png)

[See the Hindi interface on a phone](docs/hindi-mobile.png) · [Open the delivery exercise on a local server](http://127.0.0.1:5173/#practice/delivery)

The built-in customer works across the 15 decision cases, reviewed studio cases and three workshops. The case author controls the available facts. The workshops answer questions about orders and use their own interactive tools for committing a quote, a schedule or a cut. After a confident field-test miss, Skill paths offers another setting to practise the same skill before retrying.

## What would the other choice have cost?

Each of the 15 built-in cases has two facts and two actions. Aazmaa shows the consequence of the action you actually took. For example, if only four cases fit in the van and you send it anyway, two stay behind. Compare the truck under the same conditions, then choose **Change one fact** to see when the extra ₹900 becomes unnecessary. Opening a comparison leaves your score and history unchanged. The offline pack includes this comparison for its 11 cases. Creators can review or add an optional consequence for the other choice in each situation.

## Can you teach an apprentice when to change the plan?

A museum needs six display cases delivered. A larger truck costs ₹900 extra. “Always send the van” sounds economical until two of the wrapped cases have to stay behind.

**Try it without setup.** Download [Aazmaa.html](https://github.com/akshayks13/Aazmaa/raw/refs/heads/main/docs/Aazmaa.html) and open the saved file in a browser. Choose **Ask the key question**, decide, then **Change one fact**. The pack contains 11 text cases in 11 languages. Change languages at any point, even after revealing a fact or making a choice. The same facts, choices and scores stay in place. Everything runs in one file without a network connection or API credits. The complete app adds speech, teaching, case creation and shared workshops.

**Try it with Sarvam.** Start the app with a server key as described below. Open **Teach an apprentice** and choose **Try a flawed rule → Test my rule**. Check what fails, choose **Revise my rule** and dictate an instruction in Hindi.

> अगर सभी छह डिब्बे वैन में आ जाएँ तो वैन भेजो, नहीं तो बड़ा ट्रक बुक करो।

The instruction says to send the van if all six fit and book the larger truck otherwise. Each run sends [Sarvam Prism](https://docs.sarvam.ai/api/token-factory/models/sarvam-prism) two separate requests. Each contains the instruction, a single observed fact and the same shuffled actions. Neither includes the correct index or the author’s explanation. The browser compares the interpreted actions with the reviewed outcomes. Ambiguous choices and top probabilities below 0.8 stay unresolved. This threshold is a product choice. The outcome describes the model’s interpretation and can be wrong.

Compare the previous rule and try the same skill in a different setting. Every two-variant case, including a reviewed studio case, offers this exercise after a decision. **My journey** keeps the last 60 rule attempts locally and distinguishes Prism from manual checks. These attempts do not count as independent solves.

<details>
<summary>See a real Hindi rule tested against both delivery conditions</summary>

![A Hindi rule matches both delivery cases after a one-match first attempt](docs/apprentice.png)

</details>

## Can the learner use the skill in a different job?

Open **Skill paths** and select **Check capacity**. In the delivery exercise, check whether the wrapped items fit. After an unaided solve, follow **Field test in community radio**. The broadcast has a different constraint. Find the missing fact and explain your choice before you commit.

| Skill | Starting situations | New setting |
| --- | --- | --- |
| Check capacity | Logistics, retail and photography | Fit announcements into a one-minute radio break |
| Find the cause | Teaching, public speaking and hospitality | Help a choir member who misses an entrance |
| Ask for permission | Leadership, family and journalism | Credit an artist on a gallery label |
| Negotiate constraints | Job offers and print deadlines | Meet a theatre costume deadline |

In live mode, the field test hides the options until you respond. You can speak or type, check the matched action, explain why and mark your confidence. Using a hint, showing the actions or falling back to local word matching makes it a guided attempt. **Challenge my reasoning** asks a separate model to critique your explanation and ask a follow-up. It cannot change the result. Try **Change one fact** to test your answer.

Choose **Answer with a rule** under the coach’s question. Your decision, explanation and the question stay in view as you write a rule for both situations. Prism receives the rule, one fact and both actions for each check. You can revisit the linked rule in **My journey**. Your original attempt keeps its score.

An unaided solve schedules a review in the app after 24 hours. Returning to a field test opens the opposite situation from the last attempt. Recall requires independent solves of opposite variants at least 24 hours apart. This measures performance on the included exercises only. **My journey** keeps reasoning and feedback in the current browser. **Print progress** in Skill paths creates a summary without raw stories, typed answers or recordings.

<details>
<summary>See a live field test and coaching response</summary>

![A learner explains why a 78-second rehearsal will overrun a one-minute slot. The coach asks which timing would reverse their choice.](docs/field-test.png)

</details>

## Turn an order or a voice note into a case

In **Creator studio → Any experience → Start from a document or voice note**, choose **Use sample print order** and **Read with Document AI**. Compare the extracted text with the [fictional PDF](public/practice-order.pdf). Edit the wording and add it to the story. You can also add a short voice note, compare the cleaned wording with the transcript and correct any changed names or quantities. Choose **Draft with Sarvam**, review both outcomes and save. Drafts can reveal an answer or get a detail wrong. Check that the opening works for both situations.

The server accepts one PDF page, a JPEG or PNG, or a supported audio clip up to 30 seconds. Files are limited to 3 MB. Selecting a file does not upload it. The read or transcribe button sends it to Sarvam. Use redacted material with permission. The app does not save original files or raw transcripts with the case. Text you approve for case fields can be included in exports. Service processing and retention apply.

## Nine Sarvam integrations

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

The optional `npm run check:decisions` runs 12 live checks for paraphrased actions and abstentions plus four checks of a timing rule with both action orders. All live checks send fictional inputs and consume API credits. The ordinary test suite uses no Sarvam credits. The downloadable offline pack contains the 11 starting cases. The full app also includes four field tests, three hands-on workshops and custom cases.

### Voice setup and verification

The built-in call needs only a server-side `SARVAM_API_KEY`. Use headphones and HTTPS or localhost. Microphone audio streams at 16 kHz through the Node server to Saaras. Sarvam 105B interprets the question and a short follow-up. The case supplies the answer. Prism can propose a decision, and Bulbul streams the reply. Mute stops sending audio. Leaving the page, hiding the tab or reaching three minutes ends a call. Aazmaa keeps recent lines in the open call and can save the accepted text in local attempt history. Sarvam processes audio and text under its service terms. Use fictional or consented data.

Run `npm run check:voice -- --all` to synthesize both voices in each language and check detection and transcription of one synthetic question per language. It uses API credits. The browser suite separately checks interruption, mic release, recovery and the confirmation step.

**Optional managed Samvaad agent.** The [Voice Agents web SDK](https://docs.sarvam.ai/voice-agents/deploy/sdks/web) appears as a third choice when the three IDs and both server keys in `.env.example` are present. Keep the model key in `SARVAM_API_KEY`. Set `SARVAM_AGENT_API_KEY` from [Voice Agents → Settings → API Key](https://docs.sarvam.ai/voice-agents/settings/api-key) in the same workspace as the committed agent. Only the backend signing request uses this credential. See the [committed agent instructions and sample test](docs/samvaad-customer.md).

Restart the server after setting the IDs. The server signs a call only for the configured agent. Managed audio and the case brief go to Sarvam. Check recording and retention settings in Indus before use. Automated tests exercise the actual SDK with a simulated server, including signing, transcript handling, microphone release and unavailable-agent recovery. To verify a live call in your own workspace, run the browser conversation check below.

**Test a real browser conversation.** Start Aazmaa locally with the server credentials and install the test browser with `npx playwright install chromium`. Run `npm run check:customer` for the managed agent or `npm run check:customer -- --direct` for the built-in customer. Add `--malayalam` after the npm argument separator to run the same exercise in Malayalam, for example `npm run check:customer -- --malayalam`. Set `PORT` to match your local server if it differs from 5173. The managed check fails when the workspace is unconfigured and never silently switches voices. Both checks use a synthetic microphone, consume credits, and verify audio playback, the answer about van capacity, a proposed action, microphone release and explicit confirmation. Neither places a telephone call.

## One changed fact, a different decision

Can you spot when your usual advice stops working? In **The last van**, a museum needs six cases delivered. One trip is possible. Find out how many cases fit **after wrapping** before paying for a larger truck. Change one fact and play again. In **The quiet classroom**, the same wrong answer calls for a different teaching approach depending on what the learner can do with physical counters.

Eleven short cases cover leadership, family conversations, public speaking, journalism, negotiation, logistics, teaching, photography, hospitality, retail and design. The wedding adds three hands-on workshops with shared resources. In **Creator studio → Any experience**, write or dictate a story, check both versions and save a private case. Choose **Play offline** to download a standalone HTML challenge or export the reviewed fields as JSON for another creator. Both formats contain the answer key. Use them for practice. Neither includes raw story input, recordings or attempts. Local matching uses keywords and can misread questions. Live matching checks the learner’s question against the author’s question. Authors set the answers and should review every generated alternative.

## Run the prototype

Use Node.js 22.13+ for development. From the project folder, run

```sh
npm ci
npm run dev
```

Open [Aazmaa on this computer](http://127.0.0.1:5173). For the compiled version, stop the development server and run `npm run build && npm start`. Both servers default to the same port.

**Optional Render setup.** [render.yaml](render.yaml) describes one Node web service with [WebSocket support](https://render.com/docs/websocket). It starts in keyless practice mode. Protect paid endpoints with authentication and per-user quotas before enabling live keys on a public host. [Free services](https://render.com/docs/free) can sleep and lose in-memory rooms. This configuration does not create a deployment.

**Play the wedding.** Select **Enter the wedding → Play solo**. Try the default cuts, accept substitute trim, send the ₹3,400 quote and promise the proposed pickups. The bill reaches ₹3,900. Adjust the quote, ask about envelopes, select the family as supplier and quote ₹3,000. The new bill shows the ₹400 saving and the printer’s changed margin. Alternatively, revisit the cut and start at 0 and 40 cm to keep the original trim.

**Test the learning claim.** Play [Do Taraf](http://127.0.0.1:5173/#work/2) and then choose **Try a new order**. The new customer may need everyone served at once. Ask without hints. Check **My journey** for the question and outcome. The suggested questions and rule-based matching make this a useful pilot, with no claim of measured learning gains.

**Play together.** Host a room as the organiser and open the join link in a different browser profile on the same computer. Players exchange messages, submit offers, approve terms and reopen orders. The organiser can cover empty seats. Rooms live in server memory and expire after eight idle hours or a restart. Phones need a reachable server address. Microphone use requires HTTPS or localhost. The local server limits AI requests per address. It has no production accounts or per-user credit quotas. Keep it on a trusted development setup.

**Language and data.** On-demand translation and spoken playback support English, Hindi, Kannada, Tamil, Telugu, Malayalam, Marathi, Bengali, Gujarati, Punjabi and Odia. The language menu changes navigation, controls, built-in scenarios, assessment and creator screens. Ten bundled regional language packs load on demand. These machine-assisted translations need fluent-speaker review. User-created material, room messages and free-form coaching may retain their original wording. Use the translation button where available. The downloadable pack includes all 11 languages. Individual case downloads include English and the current interface language. Studio exports preserve the exact wording the creator approved. Input language detection uses script and word cues and can miss code-switching, especially Hindi and Marathi. Review critical quantities and translations. Local practice supports typed questions, suggested questions and available device voices. The browser stores solo attempts, cases, uploaded explanation clips and room access locally. Clear site data to erase local copies. Use consented, anonymised material.

For optional live features, copy `.env.example` to `.env`, set `SARVAM_API_KEY` on the server and restart. The browser sends microphone recordings to the server for [Saaras transcription](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) and selected text for [Bulbul speech](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/rest-api) or [Sarvam 105B](https://docs.sarvam.ai/api/token-factory/chat-completions) question matching and case drafting. [Sarvam Translate](https://docs.sarvam.ai/api/api-guides-tutorials/models/sarvam-translate) translates selected lines before playback. Aazmaa checks that numeric digits are preserved. The comparison accepts local digits. A mismatch triggers at most one extra translation request with marked quantities. Playback stays blocked if the checks still fail. These requests go to Sarvam and may incur usage charges. The app checks that a key is configured. Run `npm run check:sarvam` to test live speech synthesis, transcription, translation, matching, drafting, action selection and Prism with fictional inputs. Run `npm run check:languages` to test translation and audio generation with one short example for each language. Both opt-in commands consume credits. The default tests use mocked responses. Customer replies come from the case and the rules determine feasibility.

## Demo from a story

1. In **Creator studio**, describe a colleague who was interrupted in a meeting. Explain the question you asked, what they wanted and how the meeting changed. Use a fictional example or material you have permission to use.
2. Choose **Draft with Sarvam**. Answer follow-up questions if prompted. Check the alternative situation, action and outcome. Open the preview to hear the case. Confirm the review and save.
3. In the new case, switch the dialogue language. Use the translation icon beside a field and play the translated version. Ask a question in your language, then give your own response and confirm the matched action.
4. Open **What the author did**. Change one fact, try again and compare both decisions. The built-in leadership case links to a similar skill in another setting. **My journey** distinguishes unaided attempts from hinted ones.

## Development

React 19 and Vite serve the browser app. The Node.js server hosts the API and Vite middleware during development and serves the compiled assets in production. TypeScript checks the shared rules, case definitions, review scheduler and backend services for coaching and document intake. The server uses pdf-lib for page counts and Zod for structured response validation. Existing React JSX and server JavaScript modules use ESLint and automated tests.

| Location | Responsibility |
| --- | --- |
| `src/app` | Application state, navigation and workshop catalogue |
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

Run `npm run build:sampler` after changing the offline template, bundled translations or built-in cases. CI checks the generated file against the source. Run `npm run check` for lint, types, UI coverage, numeric consistency, unit tests and the production build. The GitHub Actions workflow also exercises Chromium without an API key. Use `npm run format` to format source and tests.

**Verify changes.** Run `npm test` for the simulator, room state, multilingual scripts and mocked Sarvam calls. For browser tests, install Chromium with `npx playwright install chromium` and run `npm run test:browser` to reuse the default server or start one automatically. Alternatively set `CHROME_PATH` to an existing compatible browser executable.

## Scope of the design brief

The sections below describe the intended product. The prototype includes four skill paths and field tests, document and voice-note intake, the apprentice rule test, offline HTML export, eleven decision cases, three hands-on workshops, shared orders, solo decision replay, a new bakery customer and a private creator studio with a cross-profession decision template and a specialised two-panel tailoring template. The cases are fictional. Interviews with real practitioners, fluent-speaker review, live calls between players, audience voting, full branching across all roles and multi-day apprenticeships remain future work.

<details>
<summary>Product vision, examples and future work</summary>

## Problem statement

Apprentices can learn the steps of a job and still miss the question an experienced worker asks before making a promise. Does the customer need the original border on both sides? Does the price include delivery? Must the entire order be ready at once? A learner may discover why the answer matters only after cutting the cloth, quoting the price or missing the deadline.

**How can a practitioner explain a hard-earned lesson in their own language and let someone else practise that decision, see the consequences and apply the lesson to a different job without risking materials, money or a customer’s trust?**

## The first apprenticeship

### One wedding, three promises

One family is preparing for a wedding. Play the tailor, the printer and the baker. Each gets an incomplete request. The same skill runs through all three jobs. **Find out what must stay true before you commit something you cannot easily get back.**

| Job | What the customer says | What the learner controls | What proves the decision worked |
| --- | --- | --- | --- |
| **Katra · Tailoring** | “Make a bag from my mother’s sari. Keep the gold border.” | Ask about the design, position the panels and cut | Both faces meet the agreed design using the actual remaining cloth |
| **Sauda · Pricing** | “Can you do 200 invitations for ₹3,000?” | Inspect costs, negotiate scope and issue a quote | The family accepts the terms and the price covers every agreed cost |
| **Do Taraf · Negotiation** | “I need 120 cupcakes by five.” | Discover the serving plan and negotiate pickup times | Both parties agree to a schedule that protects an earlier booking |

Each job is playable alone. In the shared wedding, a fourth player represents the family and coordinates all three orders. A solo learner can take any role while simulated characters play the others. These are illustrative orders that need review by practising vendors before they can carry an expert’s name.

### 1 · Katra — the first cut

The customer says, “ये माँ की साड़ी है। बैग बना दीजिए, बस सुनहरा बॉर्डर बचना चाहिए।” The apprentice can answer in Hindi, Kannada or English, use a familiar mix of languages, or type. Asking “दोनों तरफ़? और जोड़ चलेगा?” reveals the actual constraint. Both faces need one continuous piece of the original border. No joins.

On the worktable, drag two paper patterns across a **100 × 80 cm** sari remnant. Only the lower 100 cm edge has gold trim. Each panel is **40 × 35 cm** including allowances, with its 40 cm edge along the trim. Handles and lining come from separate stock. Chalk marks are free to move. Tapping **Cut** commits the placement.

~~~text
Original gold edge, viewed from above

Cut in the middle     |--- 30 cm ----|--- panel 1 · 40 --|--- 30 cm ----|
                      Longest piece left = 30 cm. Panel 2 needs 40.

Cut at the edge       |--- panel 1 · 40 --|----------- 60 cm ------------|
                      Panel 2 fits. 20 cm of trim will remain.
~~~

**The reveal** — Both cuts leave 82.5% of the cloth. Only the edge cut in this comparison leaves room for the second bordered panel. Moving the centre cut just 10 cm to either side would also work. At whole-centimetre offsets from the left, every start at 0–20 cm or 40–60 cm works. Accept all of them.

Give the learner three ways forward.

- **Rewind** to the last moment both panels still fit. Move only the first cut. Lay the two outcomes over each other.
- **Rescue** the current job without undoing the cut. Ask whether plain fabric on the back would be acceptable. If the customer declines, own the mistake. A changed design needs explicit consent and a separate result.
- **Switch one condition.** A second customer wants trim on the front alone. The exact same centre cut now works. Ask the learner to explain why before showing the answer.

### 2 · Sauda — the quote

The family wants 200 invitations. The printer can inspect a sample invoice and ask about envelopes and delivery. The customer’s private brief allows either a complete order with a ₹3,500 ceiling or a ₹3,000 order if the family supplies the envelopes. Delivery is required in both cases.

| Commitment | Revenue | Costs in this exercise | Amount left |
| --- | ---: | ---: | ---: |
| Quote before checking the extras, printing alone | ₹3,000 | 200 × ₹11 | +₹800 apparent |
| Keep ₹3,000 and include everything | ₹3,000 | ₹2,200 print + ₹800 envelopes + ₹300 delivery | −₹300 |
| Agree on ₹3,400 for everything | ₹3,400 | ₹3,300 | +₹100 |
| Family supplies envelopes | ₹3,000 | ₹2,200 print + ₹300 delivery | +₹500 |

Only the listed costs count here. The first row is an incomplete estimate. Show what the learner knew when they quoted and what the full order later cost. On replay, keep the customer’s budget fixed. A revised price only counts once the customer accepts it.

### 3 · Do Taraf — the hidden deadline

Two people join on separate phones, or one learner plays against a simulated customer. Each sees a private brief. They can negotiate in different languages.

| Baker knows | Wedding organiser knows |
| --- | --- |
| One oven, 30 cupcakes per 40-minute batch, 20 minutes to cool outside the oven. The 2:40–3:20 pm batch is already booked. Work begins at 2 pm. | 90 guests eat at 5 pm. The remaining 30 arrive at 6 pm. A relative can collect a second batch. |

At 5 pm, only 90 new cupcakes can be ready. The next batch can be collected at 5:40 pm. The breakthrough question is **“When will people eat them?”** A deal succeeds when both agree to a workable plan. Neither side sees the other’s brief until the debrief.

On a fresh order, make all 120 due together at 5 pm. Reward an honest refusal when no permitted schedule works. This catches a learner who simply memorised “split the delivery”.

## The shared wedding

### The last 20 centimetres

The family would love a strip of the **same sari** on a keepsake invitation. The printer needs 20 continuous centimetres. Only the organiser knows the wish at the start. Only the printer knows the required length. Only the tailor knows how the fabric will be cut. The baker knows the oven schedule. Each has a reason to call someone else.

From the first call, a shared board shows the orders, owners, deadlines and promises people have made. A player can hold a piece of material, offer a price or propose a pickup. A hold is visible to the other roles. Both sides must confirm a deal. Private instructions stay on the player’s phone. A shared screen shows the wedding taking shape.

| Where the tailor places the two 40 cm panels | What remains of the gold border | Result for the family |
| --- | --- | --- |
| 10–50 cm and 50–90 cm | 10 cm at either end | Bag complete. The keepsake needs another solution. |
| 0–40 cm and 40–80 cm | One strip of 20 cm | Bag and keepsake both possible. |

**Both bags are perfect. Both cuts use the same amount of cloth.** With a first cut at 10–50 cm, there is no way to save a full 20 cm strip while still making the second panel. The replay can take the whole team back to that first cut. Show the missed opportunity separately from what the tailor could reasonably have known.

### What the cut costs

The organiser has ₹3,700 left for printing, trim and extra transport. The bag and baking fees have already been paid. In this round, the relative who could collect the second batch is unavailable. A second pickup costs ₹300. The printer can buy substitute trim for ₹200 if the family explicitly agrees. The family also has a box of suitable envelopes, discoverable by asking.

| Joint plan | Print | Trim | Second pickup | Total | Decision |
| --- | ---: | ---: | ---: | ---: | --- |
| Reserve the heirloom strip and split pickup | ₹3,400 | ₹0 | ₹300 | ₹3,700 | Keeps every promise |
| Cut first, buy substitute trim and split pickup | ₹3,400 | ₹200 | ₹300 | ₹3,900 | ₹200 over budget |
| Keep the cuts, supply family envelopes and approve substitute trim | ₹3,000 | ₹200 | ₹300 | ₹3,500 | Within budget, with a recorded change to the design |

**Rescue or rewind?** First, let the team salvage the real situation without undoing anything. Then replay the original call with one new question. Give the group two receipts showing exactly what changed, who absorbed the cost and which promises survived. If the original strip was mandatory, the substitute is never counted as success.

### Rules for a fair multiplayer session

- A QR code opens a private role card. Support a live call, short voice notes or text. A player can listen to the original, inspect the translation and correct it before agreeing. A disconnected player can rejoin their seat.
- A negotiated term becomes a shared, bilingual order line. Each affected participant confirms the same quantity, unit, price and time. If two people try to reserve the last strip, the first confirmed reservation stands and the other person gets a chance to renegotiate.
- Save every attempt. A rewind creates a separate branch. Preserve the earlier facts and offers, invalidate later actions that depend on a changed resource, and let participants renegotiate. Never invent another player’s consent.
- Rotate roles in the second round. Give the former tailor the organiser’s phone. Change a single fact, such as the length of the trim, and see whether the team now checks feasibility before making promises.
- Spectators predict the outcome anonymously before the reveal. The material, ledger and calendar decide what is possible. Audience votes tell the instructor where people were surprised.

## How a practitioner creates a lesson

1. **Tell one story.** Start with a voice note or a guided call. “Tell me about a job you wish you had handled differently.” Ask permission separately to store the recording and to share any excerpt. Offer a transcript-only option.
2. **Stop before the outcome.** Ask what the practitioner knew, what they could have asked, what alternatives existed and what a beginner might miss. Separate facts available at the time from hindsight. An optional redacted invoice, sketch or order slip can supply measurements and costs.
3. **Find the exception.** Ask “What would have changed your mind?” Vary one condition at a time. For the tailor, try one bordered face, two bordered faces and permission to join scraps. The practitioner can reject invented assumptions or say “it depends”.
4. **Play it back for approval.** Show or read aloud the public request, private customer facts, rules, valid alternatives and two sample outcomes. Each important detail links to its recording timestamp, document region or explicit scenario assumption. Let the contributor correct a value by voice. Recheck both outcomes after an edit.
5. **Publish a reviewed challenge.** Save the approved version and the practitioner's chosen explanation. Keep their original decision hidden until the learner acts. A simulation variant is labelled as hypothetical. A contributor can withdraw their clip.

If the story needs rules the workshop cannot verify, keep it as a draft. New stories can reuse a workshop. Adding a new kind of physical process requires a new way to check it.

### Let the practitioner change the world by speaking

Give the contributor a working preview and ask them to challenge it. A tailor says in Kannada that the invitation needs **25 cm**, not 20. Before publishing, show the source phrase, the proposed edit and every affected outcome. Two 40 cm panels and a 25 cm strip require 105 cm of border. No rearrangement can make that fit on 100 cm. Offer a challenge in which the right move is to renegotiate before cutting. Restore the 20 cm requirement and show a working layout again.

For each reviewed case, save three versions together.

| Version | Purpose |
| --- | --- |
| Original incident | Reconstruct what the expert knew and the outcome they actually reported. Keep the ending sealed until the learner commits. |
| One changed fact | Make the original advice fail or become unnecessary. Explain which assumption changed. |
| New profession | Let a second practitioner review a different job that requires the same judgement. Test it with fresh learners. |

Two practitioners can disagree. Play their reasoning side by side, in their original voices when permitted. Ask each what would change their view. Keep two valid approaches when their assumptions differ. Flag factual disputes for review before publication.

## What the learner experiences

**Listen → Ask → Commit → Inspect → Hear the expert → Retry → Try a new job**

| Screen | Key interaction |
| --- | --- |
| **Job board** | Choose a language and a job by the decision it teaches. Resume an unfinished order or bring a difficult customer request of your own for private practice. |
| **Call and worktable** | Speak, type or replay slowly while the order stays visible. Show confirmed terms, open questions and the material, cost sheet or schedule. Read back interpreted amounts and dates before committing. |
| **Decision replay** | Scrub through each commitment. Highlight the first action that eliminated every valid completion, if the rules can prove it. Otherwise show the observed consequence and leave responsibility open. |
| **Meet the practitioner** | After committing, explain your reasoning. Hear the approved original clip with translated captions or choose clearly labelled translated narration. Compare reasoning, including valid choices the practitioner did not make. |
| **Next job** | Remove hints and change the customer, numbers or trade. Show which question the learner now asks independently and which promise they can keep. |

**A useful disagreement becomes a new lesson.** If a learner finds a valid solution the author missed, save the replay privately. With permission, send the proposed alternative to the practitioner for review. An accepted solution becomes another route through the next version of that challenge.

## Beyond the wedding

### A workshop that remembers

Let a learner keep a shop open over several simulated weeks. Customers remember agreed changes, suppliers remember payment terms, and materials left over today are available tomorrow. Move forward to the next meaningful event. The player can compare two runs with the same demand, prices and disruptions. Every balance change links back to an order. All amounts and events are scenario assumptions.

| Workshop | What the learner can do | What can be checked |
| --- | --- | --- |
| **Katra · Garment studio** | Measure a mock customer, choose allowances, mark paired pieces, match a one-way print and recover a miscut as a smaller item. Preview how the panels meet on a garment. | A layout checker tests overlap, grain direction, alignment, seam allowances and remaining usable shapes. A preview alone cannot certify fit. |
| **Sauda · Kirana** | Start with an anonymised stock sheet, negotiate a festival discount, give credit, manage expiry and replay a week with different supplier terms. | Track stock by lot, cash on hand, receivables, waste and missed sales separately. Reveal when an apparently profitable order left too little cash for replenishment. |
| **Do Taraf · Supplier and retailer** | Agree to buy 100 units with space for only 40 at a time. Discover whether a 40/40/20 delivery plan works for both parties. | Check warehouse space on each delivery date, sales between deliveries, deposit, settlement and the supplier’s deadline. Each player signs off on their own terms. |
| **Classroom** | A teacher recounts a difficult group discussion. Replay it as facilitator, then as the learner who was interrupted. | Check observable actions such as offering a turn and asking permission. Compare perspectives with a teacher. Leave subjective outcomes open to discussion. |

### From a screen to the workbench

After the digital round, print a scaled practice sheet or draw a 20 × 16 cm paper rectangle. Mark a 20 cm border, two 8 × 7 cm panels and a 4 cm keepsake strip. Ask a partner to change the requirement without revealing the solution. The learner marks a layout, explains it aloud and submits a photo or enters measurements. A partner checks it against a ruler. Keep physical practice results separate from virtual scores.

### A library that grows through use

Practitioners can publish a challenge privately to an apprentice, share a code with a training class or release a reviewed public edition. Browse by **decision** as well as profession, so “protect a scarce resource” connects the tailor, baker and shopkeeper. Keep customer records private by default. Publish only approved excerpts and substituted details. Display the contributor’s chosen credit, language, review date and case version.

For each learner, build a private portfolio of evidence. Include one failed attempt, the recovery, a short explanation in the learner’s language and an unfamiliar task completed without hints. An instructor can inspect the actual work and leave a voice response. A later challenge checks whether the habit lasted.

## What makes the simulation trustworthy

For every attempt, preserve the original brief, what each person knows, confirmed terms, remaining resources and an ordered record of decisions. Give the customer only their role and approved facts. Keep the solution and the expert recording separate. A promise made in one turn persists on the next.

| Responsibility | Implementation |
| --- | --- |
| Hear the expert and the learner | **Saaras** transcribes their speech. Let either person correct a transcript. Treat recognition failures as input errors and allow retries. |
| Interview and draft | **Sarvam 105B** asks follow-ups, maps a story to a supported exercise, and proposes actions such as asking a question, offering terms or reserving a slot. Missing values stay unknown. |
| Carry meaning across languages | **Sarvam Translate** translates requests and explanations. Keep quantities, dates and units in structured fields, verify them after translation and ask for clarification if they differ. |
| Voice the scene | **Bulbul** speaks customer lines and optional narration. Keep a contributor’s original audio clearly identifiable. No voice cloning is needed. |
| Bring in evidence | **Document AI** extracts candidate values from a redacted order or invoice. Show the source for review before accepting a value. |
| Collect stories by phone | **Sarvam Voice Agents** can run a requested interview with a consenting contributor who prefers an ordinary phone call. Send the draft back for spoken correction before release. |
| Review explanations | **Sarvam Prism** can flag whether a learner’s explanation mentions continuity, cost or timing. Test against human labels and send uncertain cases to an instructor. Never use this signal to overrule a valid layout or agreement. |
| Check the decision | **Application code** checks placements, costs, agreed terms and time slots. Only validated actions change state. Save a snapshot before each commitment so a replay can change one choice while all other starting facts stay fixed. |

Use [Sarvam’s model catalogue](https://docs.sarvam.ai/api/getting-started/models) to check supported language combinations. Start with a Kannada interview and Hindi practice, with English captions for observers. Have speakers review prompts and numbers before the demo. The core experience can use standard Bulbul voices.

## How to demonstrate it in 60 seconds

| Time | On screen |
| --- | --- |
| 0–10 s | Play a short, consented Kannada clip about the family sari. Show the two blank panels and the strip of gold. Keep the customer’s full requirements hidden. |
| 10–22 s | The customer makes the request in Hindi. Ask whether both faces need trim. The answer changes the requirements on the worktable. |
| 22–35 s | Ask the judge to pick between two marked layouts. One starts at 0 cm, the other at 10 cm. Both make a perfect bag. Finish both side by side. |
| 35–47 s | Play the printer’s request for 20 cm. Highlight the intact strip on one worktable and the two 10 cm scraps on the other. Play the tailor’s explanation. |
| 47–60 s | Show the two family receipts at the same ₹3,400 print quote. One is exactly on budget, the other ₹200 over. Ask the judge who they would call to save the wedding. |

Until an approved recording exists, use a labelled fictional walkthrough. Never present a scripted line as a real practitioner’s testimony.

**If the judges keep playing**, give one the organiser’s phone and another the printer’s. Let them find the family envelopes, approve the changed design and see the receipt fall to ₹3,500. Then have the expert change the strip requirement by voice and let the room predict whether the original plan still works.

## How to know it teaches something

Give beginners an unaided order, a coached attempt with replay and a different unaided order of comparable difficulty. Swap the two test orders for half the group. Ask a practitioner to check the outcomes. Use another trade as a separate test of whether the habit travels.

**Primary measure** — the share of independent attempts in which the learner checks the decisive condition before committing and reaches a feasible agreement, or correctly declines an impossible job. Record the question, action and resulting state. Report counts before and after practice, hints used, false refusals and speech errors separately.

For the first pilot, recruit one practitioner per trade and six learners. Ask each practitioner to challenge the simulator with an unusual but valid solution. Report what failed. A small pilot can expose usability problems and missed alternatives. Longer-term learning needs a later test.

## Delivery plan and acceptance tests

1. **Playable apprenticeship.** Record a tailor, review the extracted case, play it across languages and hear the explanation. Accept every legal placement. For two panels and a continuous 20 cm strip, only first offsets 0, 20, 40 and 60 cm permit a solution. For 25 cm, none do.
2. **Connected wedding.** One to four participants can finish, rescue, fork and resume an order. Test all three budget outcomes. Check that a translated change requires new approval, a conflicting reservation fails and an earlier branch stays intact.
3. **Practitioner studio.** A second contributor creates a new playable case by voice using the same workshop. They can change a rule, inspect its effect, correct the translation and withdraw their audio. A learner can finish the new case without hearing the answer first.
4. **Longer apprenticeships.** Carry commitments between days. Verify identical results when replaying identical decisions and events. Try a new trade with an independent reviewer, then test retention and a physical task.

## Where this fits

[ShadowBox](https://www.shadowboxtraining.com/) teaches judgement through expert scenarios, [Skillwell](https://www.skillwell.com/platform/skillwell-simulate) generates branching training simulations and [PatternNest](https://madegrain.com/patternnest/) plans fabric layouts. The contribution to demonstrate is the connection between them. A practitioner can change a spoken requirement in Kannada, a learner can discover it in Hindi, and the same cut can pass or fail for a reason both can inspect.

</details>
