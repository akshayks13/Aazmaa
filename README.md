<p align="center">
  <img src="public/mark.svg" width="72" height="72" alt="Aazmaa logo">
</p>
<h1 align="center">Aazmaa · आज़मा</h1>
<p align="center"><strong>Make the mistake here first.</strong></p>
<p align="center">
  <a href="https://github.com/akshayks13/Aazmaa/raw/refs/heads/main/docs/Aazmaa.html">Download offline practice</a> ·
  <a href="https://youtu.be/ZVH2C4Z4hbI">Watch the original demo</a> ·
  <a href="#run-locally">Run locally</a>
</p>

Aazmaa turns someone’s experience into a decision you can practise in your own language. Ask a question, make the call and see what it costs. Then change one fact and try again.

![Aazmaa workshops for interviewing a source, negotiating a start date and planning a museum delivery](docs/workshops.jpg)

## Would you spend ₹900 on a truck?

A museum needs six display cases by 4 pm. You have one van, one trip and the option of a larger truck for ₹900 extra. **What would you ask before you book it?**

Open **The last van** in the offline pack. Check how many cases fit *after wrapping*. Compare both choices, then change the fact. The same question can save ₹900 or prevent a missed delivery.

The pack runs in a browser without an account or API key. It includes **11 cases in 11 languages**.

## Explore the full app

- **Talk to a customer.** Ask a follow-up by voice, interrupt a reply and confirm the decision in your own words.
- **Teach an apprentice.** Explain when your answer should change. Rule lab tests your instruction on four new orders and scores it separately from your decisions.
- **Try the skill in a different job.** Four skill paths lead to field tests. A radio schedule can test the same reasoning as a delivery van. Return after 24 hours to try the opposite situation.
- **Run The Wedding Rush.** Cut fabric, price invitations and schedule an oven. Play solo or with up to three friends and share one budget.
- **Create a case.** Start with a story, document or voice note. Review both outcomes, then share a standalone exercise.

## Run locally

Use Node.js 22.13 or later from the project directory.

```sh
npm ci
npm run dev
```

Open [localhost on port 5173](http://127.0.0.1:5173). Local practice works without keys. For live voice, drafting and coaching, follow the [Sarvam setup guide](docs/development.md#run-locally). Live requests can use API credits.

## How Aazmaa uses Sarvam

Saaras, Bulbul and Samvaad power voice practice. Translate supports multilingual playback. Document AI, Dictate and Sarvam 105B help turn stories into cases. Prism interprets decisions and rules, and Gemma 4 on Token Factory challenges the learner’s reasoning. **The case and its rules determine the score.**

[Practice guide](docs/guide.md) · [Architecture and tests](docs/development.md) · [Nine Sarvam integrations](docs/development.md#nine-sarvam-integrations) · [Design brief](docs/design.md)

[Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon#tracks) · Track 04 · Learn a New Skill
