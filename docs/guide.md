# Practice guide

[Aazmaa](../README.md) · [Illustrated teaching guide (Word)](Aazmaa-Guide.docx) · [Local setup](development.md) · [Voice setup](development.md#voice-setup-and-verification)

**Watch a walkthrough** — [Full product demo (5:16)](https://youtu.be/mKQEg47sOFo) · [Rule Lab](https://youtube.com/shorts/eMK4uyfJtCQ) · [Offline classroom](https://youtu.be/1BxrLm1scTY) · [From PDF to practice case](https://youtube.com/shorts/TSZp4qQr4SA) · [Talk live](https://youtube.com/shorts/BErLeIAxjwk) · [Katra](https://youtube.com/shorts/RFRpr5b87PU)

Open [Home](https://aazmaa.vercel.app/) for the animated introduction, then choose **Start practising** or [Workshops](https://aazmaa.vercel.app/#workshops) to begin a lesson. The preview on Home demonstrates the learning loop without creating a saved attempt.

**Try it without setup.** Download [Aazmaa.html](https://github.com/akshayks13/Aazmaa/raw/refs/heads/main/docs/Aazmaa.html) and open the saved file in a browser. Choose **Ask the key question**, decide, then **Change one fact**. The pack contains 11 text cases in 11 languages. Change languages at any point, even after revealing a fact or making a choice. The same facts, choices and scores stay in place. Everything runs in one file without a network connection or API credits. The complete app adds speech, teaching, case creation and shared workshops.

## Run a shift

Open [Run a shift → Print shop](https://aazmaa.vercel.app/#shift/printing), or download the [standalone exercise](https://github.com/akshayks13/Aazmaa/raw/refs/heads/main/docs/Shift.html) and open the saved file. No account or key is needed. One batch or trip uses one slot, including a partial batch.

1. Check earlier bookings. The 750 posters need eight runs. Only seven of the nine slots are free.
2. Book one partner batch. The quote is ₹200. Commit the plan.
3. A paper jam removes one slot. Move the partner slider to two. A second batch now costs ₹400 at the rush rate, making ₹600 in total. The budget is ₹400 and no late pickup is allowed.
4. Choose **Request new terms**. The receipt checks every allowed allocation. With the first booking locked, none can keep the original promise.
5. Choose **Replay**, check bookings and reserve two partner batches in advance. The same paper jam now leaves a viable plan. Submit it. Six in-house runs and two partner runs cost ₹400 in partner fees.

Move **Slots lost** to explore different disruptions without altering your saved result. Try **Delivery van** to compare several valid recovery plans. The full app saves a work in progress per shift and keeps the last 30 receipts under **My journey** in this browser.

### Try the skill in a different trade

On any shift receipt, choose **Try two new orders**. Each order loses one slot. Everything except the number of earlier bookings stays the same. Choose the lowest-cost advance booking for each, or request new terms if no plan fits. Commit both answers together. The worked solutions show the in-house, later and partner batches and the lowest possible cost, even for an order that is over budget.

The full app keeps this two-question score with the receipt in **My journey**. A replay creates a new receipt and can generate a different pair. For an offline class, choose **Save both results** after the check. The teacher sees how many completed both orders correctly. Skipped checks are excluded. This exercise describes performance on these two questions. It cannot establish long-term retention on its own.

[Shift walkthrough video in the repository](Aazmaa-Shift.mp4) · [English captions](Aazmaa-Shift.srt)

## Build a shift

In **Creator studio → Build a shift**, select a sample or choose **Any experience** in the workshop menu. This simulator models jobs that can be divided into batches or trips with one deadline and a limited later pickup. It supports up to 24 batches. A disruption always costs one slot, and extra partner bookings cost double. It cannot model arbitrary physical processes.

With a server key, type a story, record a reply or start from a redacted document. Try **Use sample story → Extract with Sarvam**. The seven fields describe quantity, batch size, total slots, existing bookings, permitted later batches, partner fee and budget. Use digits. If a value is missing, listen to the next question, append an answer and extract again. Check the source excerpts and correct the fields. You can also enter everything manually.

Approve the order and choose **Save and play**. Only the title, workshop type and approved quantities go into the exercise. Keep names and confidential material out of those fields. **Export shift** creates an editable JSON order for another creator to import and review.

## Listen before promising

Before committing a shift, open **Spot the mistake · Voice note**. Play the message or read the transcript. Decide what the teammate assumes about the price. The feedback compares an advance booking with the rush price for the current job. This warm-up leaves the plan untouched.

Hindi and Kannada use dubbed recordings with matching transcripts. Other interface languages use the English audio with translated text. The offline shift file contains all three tracks.

After **Check both orders**, a missed booking shows what you would pay in advance and what extra work would cost at the rush rate. Check the total against the cheapest plan. A refusal incurs no simulated booking charge.

Choose **Coach me on this decision** when live services are available. Aazmaa chooses a topic from your answers on this device. Cowork receives a fictional situation based on the trade and learning goal, without the receipt. Compare the apprentice’s suggestion with the worked answers. Your original score stays unchanged.

## Classroom review

1. Open **Classroom review** below a shift. Choose **Download offline case**. Share the HTML file with learners. It includes the exercise, rules, artwork and 11 interface languages.
2. Each learner opens the saved file in a browser, finishes a shift and chooses **Download decisions** on the receipt or **Save both results** after the new orders. Save this file before closing the page. A learner can return it through a channel agreed with the instructor.
3. On the same order in the full app, open **Classroom review → Open returned decisions**. Select up to 100 JSON files per import. Aazmaa recomputes outcomes from the plans, filters duplicate attempt IDs and skips unrelated or invalid files. A matching follow-up can fill a missing pair once without counting another attempt.
4. Once a completed pair arrives, look under **What to practise next**. The comparison counts only attempts that kept the first promise or correctly asked for new terms and also completed the pair. For example, 2 / 5 means two of those five attempts missed one or both follow-up orders. Skipped pairs do not count as mistakes.
5. Choose **Try two new orders** for a group discussion. Across all completed pairs, Aazmaa counts each wrong decision once. If the most common mistake was booking the wrong quantity, both new orders fit the budget. If the group struggled with when to renegotiate, one order exceeds the budget even at the lowest cost. A tie favours the budget exercise. When everyone answered correctly, ask the class to explain the rule to an apprentice. This practice round leaves the imported results unchanged.

**Start class discussion** asks the deployed Cowork agent for a customer question, a deliberately flawed apprentice response and a teacher’s prompt. Select the speaker beside any line to hear it. Aazmaa sends only the trade, focus and language to the server. It uses a fixed scenario, without sending any returns or case text to the agent. Discuss the draft and check the reasoning against the simulator. To try this without files, open **Classroom review → Try a sample lesson** while live access is available. The sample stays separate from imported attempts.

**Download teaching brief** saves a text file in the selected language with the two mistake counts, the generated exercise and its answer key. It works independently of the live discussion. The file excludes the original case, attempt IDs and individual responses.

**Download classroom report** saves aggregate counts in a spreadsheet-compatible CSV, including first promises, completed follow-up pairs and the two kinds of mistakes. Keep it to compare class sessions without storing individual decisions or learner identifiers.

![Two attempts at the same print order, one renegotiated and one delivered within budget](classroom.jpg)

The example shows two attempts in a scripted walkthrough. Counts represent attempts, not distinct people. The files contain the approved order, a random attempt ID and decisions. They omit learner names, recordings, written explanations and scores. Files can be edited, so use them for discussion. Imported results disappear when you leave the shift.

## One changed fact, a different decision

Can you spot when your usual advice stops working? In **The last van**, a museum needs six cases delivered. One trip is possible. Find out how many cases fit **after wrapping** before paying for a larger truck. Change one fact and play again. In **The quiet classroom**, the same wrong answer calls for a different teaching approach depending on what the learner can do with physical counters.

## What would the other choice have cost?

Each of the 15 built-in cases has two facts and two actions. Aazmaa shows the consequence of the action you actually took. For example, if only four cases fit in the van and you send it anyway, two stay behind. Compare the truck under the same conditions, then choose **Change one fact** to see when the extra ₹900 becomes unnecessary. Opening a comparison leaves your score and history unchanged. The offline pack includes this comparison for its 11 cases. Creators can review or add an optional consequence for the other choice in each situation.

## Pick up where you left off

Workshop cards show your latest result in this browser. Open **All skills → Review needed** to revisit unsuccessful attempts, or **From your studio** to find your own cases. These filters appear when there are matching cases. A guided solve clears a case from review. Skill paths still tracks unaided work separately.

## Talk to the customer

Open **Live customer practice** with a configured server. Choose Simran or Shubh for the built-in customer, or Samvaad for the managed agent. Press **Talk live** and ask “How many will fit after wrapping?” You can interrupt, ask for the order again, or propose a plan aloud. Check the transcript and confirm the proposed action. If the app hears only part of a question, repeat it or edit the text before continuing.

![A live call using synthetic microphone input. Four wrapped cases fit, and the learner checks a proposal to book a larger truck.](talk-live.png)

[See the Hindi interface on a phone](hindi-mobile.png) · [Open the delivery exercise](https://aazmaa.vercel.app/#practice/delivery)

The built-in customer works across the 15 decision cases, reviewed studio cases and three workshops. The case author controls the available facts. The workshops answer questions about orders and use their own interactive tools for committing a quote, a schedule or a cut. After a confident field-test miss, Skill paths offers another setting to practise the same skill before retrying.

## Teach an apprentice

A museum needs six display cases delivered. A larger truck costs ₹900 extra. “Always send the van” sounds economical until two of the wrapped cases have to stay behind.

**Try it with Sarvam.** Start the app with a server key using the [developer guide](development.md). Open **Teach an apprentice** and choose **Try a flawed rule → Test my rule**. Check what fails, choose **Revise my rule** and dictate an instruction in Hindi.

> अगर सभी छह डिब्बे वैन में आ जाएँ तो वैन भेजो, नहीं तो बड़ा ट्रक बुक करो।

The instruction says to send the van if all six fit and book the larger truck otherwise. Each run sends [Sarvam Prism](https://docs.sarvam.ai/api/token-factory/models/sarvam-prism) two separate requests. Each contains the instruction, a single observed fact and the same shuffled actions. Neither includes the correct index or the author’s explanation. The browser compares the interpreted actions with the reviewed outcomes. Ambiguous choices and top probabilities below 0.8 stay unresolved. This threshold is a product choice. The outcome describes the model’s interpretation and can be wrong.

Compare the previous rule and try the same skill in a different setting. Every two-variant case, including a reviewed studio case, offers this exercise after a decision. **My journey** keeps the last 60 rule attempts locally and distinguishes Prism from manual checks. These attempts do not count as independent solves.

<details>
<summary>See a real Hindi rule tested against both delivery conditions</summary>

![A Hindi rule matches both delivery cases after a one-match first attempt](apprentice.png)

</details>

## Rule lab

Open **Rule lab** in the full app. Choose **Try a flawed rule**, then **Reveal four orders**. Decide whether a delivery van, a radio station, a bakery and a print shop can each take another order. One order fits exactly. Another misses by one unit.

**Compare with my apprentice** sends Sarvam Prism four separate requests. Each contains your instruction, one job's quantities and two possible actions in randomized order. Your choices and the answer key stay on your device. The app scores both sets of decisions using the remaining capacity. A low-confidence reading appears as unclear.

In this recorded run, the learner got all four right. “Always accept the order” got two. **Revise my rule** keeps the same quantities and choices. Try “Accept the order if the new order is less than or equal to available capacity. Otherwise request more capacity.” Then try **New orders** or take the community radio field test.

![After revision, the same four orders show a match in all four jobs, including an exact fit in the van and a one-tray shortfall at the bakery.](rule-lab.jpg)

Rule lab keeps the last 20 score summaries in the current browser. It saves neither the rule text nor the audio in those summaries. Without Prism you can still check your decisions locally. The offline HTML pack is a smaller set of exercises.

## Skill paths and field tests

Open **Skill paths** and choose **The last van** under **Check capacity**. Ask whether all six wrapped cases fit. After a successful local attempt or an unaided live solve, follow **Field test in community radio**. The broadcast has a different constraint. Find the missing fact and explain your choice before you commit.

In local mode, select **Reveal actions · Guided** and choose a plan. A successful guided field test moves the recommendation to another path. Guided attempts stay in your history and do not earn unaided or recall credit. You can also open any field test directly from its path.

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

![A learner explains why a 78-second rehearsal will overrun a one-minute slot. The coach asks which timing would reverse their choice.](field-test.png)

</details>

## The Wedding Rush

**Play the wedding.** Open **Workshops → Enter the wedding → Play solo**. Try the default cuts, accept substitute trim, send the ₹3,400 quote and promise the proposed pickups. The bill reaches ₹3,900. Adjust the quote, ask about envelopes, select the family as supplier and quote ₹3,000. The new bill shows the ₹400 saving and the printer’s changed margin. Alternatively, revisit the cut and start at 0 and 40 cm to keep the original trim.

**Test the learning claim.** Play [Do Taraf](https://aazmaa.vercel.app/#work/2) and then choose **Try a new order**. The new customer may need everyone served at once. Ask without hints. Check **My journey** for the question and outcome. The suggested questions and rule-based matching make this a useful pilot, with no claim of measured learning gains.

**Play together.** Host a room as the organiser and open the join link on another device or browser profile. Players exchange messages, submit offers, approve terms and reopen orders. The organiser can cover empty seats. Completed rounds keep their original terms and receipts, and appear in **My journey** on each participating device that receives them. Rooms live in server memory and expire after eight idle hours or a restart. Receipts already saved in the browser remain available. The public demo uses shared live AI request limits. Microphone use requires HTTPS or localhost.

## Turn an order or a voice note into a case

In **Creator studio → Any experience → Start from a document or voice note**, choose **Use sample print order** and **Read with Document AI**. Compare the extracted text with the [fictional PDF](../public/practice-order.pdf). Edit the wording and add it to the story. You can also add a short voice note, compare the cleaned wording with the transcript and correct any changed names or quantities. Choose **Draft with Sarvam**, review both outcomes and save. Drafts can reveal an answer or get a detail wrong. Check that the opening works for both situations.

The server accepts one PDF page, a JPEG or PNG, or a supported audio clip up to 30 seconds. Files are limited to 3 MB. Selecting a file does not upload it. The read or transcribe button sends it to Sarvam. Use redacted material with permission. The app does not save original files or raw transcripts with the case. Text you approve for case fields can be included in exports. Service processing and retention apply.

## Demo from a story

1. In **Creator studio**, describe a colleague who was interrupted in a meeting. Explain the question you asked, what they wanted and how the meeting changed. Use a fictional example or material you have permission to use.
2. Choose **Draft with Sarvam**. Answer follow-up questions if prompted. Check the alternative situation, action and outcome. Open the preview to hear the case. Confirm the review and save.
3. In the new case, switch the dialogue language. Use the translation icon beside a field and play the translated version. Ask a question in your language, then give your own response and confirm the matched action.
4. Open **What the author did**. Change one fact, try again and compare both decisions. The built-in leadership case links to a similar skill in another setting. **My journey** distinguishes unaided attempts from hinted ones.

## Sharing a case

Choose **Play offline** to download a standalone HTML challenge or export the reviewed fields as JSON for another creator. Both formats contain the answer key. Use them for practice. Neither includes raw story input, recordings or attempts. Local matching uses keywords and can misread questions. Live matching checks the learner’s question against the author’s question. Authors set the answers and should review every generated alternative.

*Aazmaa* comes from [आज़माना](https://www.rekhtadictionary.com/meaning-of-aazmaanaa?lang=hi), to try or put something to the test.
