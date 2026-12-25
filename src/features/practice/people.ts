import type { SavedPractice } from '../../../shared/practice'

export const conversations: SavedPractice[] = [
  {
    id: 'leadership',
    field: 'Leadership',
    title: 'The silent teammate',
    opening:
      'A colleague was interrupted twice in a meeting. Afterwards they say, “I didn’t get to finish. You’re leading the next session.”',
    question: 'Would you like to present the idea yourself or have me share a written note?',
    alternatives: [
      {
        fact: '“I’d like to finish it myself if you can give me uninterrupted time.”',
        action: 'I’ll reserve the first five minutes for you and hold questions until you finish.',
        ifMissed: 'Reading the note for your colleague takes away the speaking turn they asked for.',
        consequence:
          'A protected turn gives your colleague the floor. Speaking on their behalf would take it away again.',
      },
      {
        fact: '“I don’t want the spotlight. Could you share this note without my name?”',
        action:
          'I’ll read the note anonymously and leave you out of the discussion unless you join in.',
        ifMissed: 'Calling on your colleague puts them in the spotlight and links them to the idea.',
        consequence:
          'The team hears the idea while the colleague controls their involvement. A surprise invitation would put them on the spot.',
      },
    ],
    lesson: 'Make room for a person’s own preference before acting as their advocate.',
  },
  {
    id: 'family',
    field: 'Family',
    title: 'A call from home',
    opening:
      '“I had a miserable day. They rejected my application again.” Your sister pauses and waits for you to respond.',
    question: 'Would it help if I listened, or would you like to work through the next step together?',
    alternatives: [
      {
        fact: '“Just listen for a while. I’ve already decided what to do.”',
        action: 'I’m here. What was the hardest part of today?',
        ifMissed:
          'Opening the application shifts the conversation to a task she has already decided how to handle.',
        consequence:
          'You give her space to be heard. Planning a fix would ignore the kind of support she asked for.',
      },
      {
        fact: '“Can we work on my next application together right now?”',
        action: 'Let’s open it together. Which section would you like to start with?',
        ifMissed:
          'Talking about the rejection leaves her waiting for the practical help she requested.',
        consequence: 'You offer the practical help she requested while letting her set the agenda.',
      },
    ],
    lesson: 'Ask what kind of support is wanted before offering advice.',
  },
  {
    id: 'stage',
    field: 'Public speaking',
    title: 'A question from the back',
    opening:
      'Halfway through a presentation, a listener interrupts. “I don’t follow that number. Can we go back?” You have a minute to respond.',
    question: 'Is the definition unclear, or are you questioning the source of the number?',
    alternatives: [
      {
        fact: '“What exactly counts as an active participant?”',
        action: 'I’ll define the term and walk through one example.',
        ifMissed:
          'The source tells the listener where the number came from. They still cannot tell who counts.',
        consequence:
          'A worked example clarifies the measure. A source list alone would leave the definition unclear.',
      },
      {
        fact: '“I understand the term. Where did this figure come from?”',
        action: 'Let me show you the source and when the survey was conducted.',
        ifMissed:
          'Another definition uses the minute without giving the listener a way to check the survey.',
        consequence:
          'The audience can check the origin of the figure. Repeating the definition would miss the question.',
      },
    ],
    lesson: 'Clarify the objection before defending a claim.',
  },
  {
    id: 'reporting',
    field: 'Journalism',
    title: 'Before the interview',
    opening:
      'An organiser offers a first-hand account for your local paper. “I can tell you what happened at the meeting.”',
    question: 'May I quote you by name or is this for background only?',
    alternatives: [
      {
        fact: '“You may quote me by name. Please check my spelling.”',
        action: 'I’ll confirm your name and mark these comments as attributable.',
        ifMissed:
          'You pass up an on-record account that the organiser offered and still need another source.',
        consequence: 'Both parties now understand how the interview will be used.',
      },
      {
        fact: '“Background only. Please don’t quote or identify me.”',
        action: 'I won’t quote or identify you. I’ll look for an independent source.',
        ifMissed:
          'Attributing the comments would identify someone who explicitly asked to stay off the record.',
        consequence: 'You preserve the agreed ground rules while pursuing verification.',
      },
    ],
    lesson: 'Set explicit expectations about attribution before taking a statement.',
  },
  {
    id: 'negotiation',
    field: 'Negotiation',
    title: 'The first offer',
    opening:
      'A recruiter calls. “We’d like you to join our team. Can you start on Monday?” Starting later or working remotely for the first week would both work for you.',
    question: 'Is Monday a fixed training date, or is the start date flexible?',
    alternatives: [
      {
        fact: '“The whole cohort trains online on Monday. You may travel after that.”',
        action: 'Can I join online on Monday and relocate after training?',
        ifMissed: 'Starting a week later means missing the group training on Monday.',
        consequence: 'The proposal preserves the mandatory group session.',
      },
      {
        fact: '“The first day must be in person, but you can start a week later.”',
        action: 'Could we set my in-person start for the following Monday?',
        ifMissed: 'A remote start conflicts with the requirement to be there in person on day one.',
        consequence: 'The later date respects the in-person requirement and leaves time for travel.',
      },
    ],
    lesson: 'Separate the fixed term from the flexible term before making a counteroffer.',
  },
]
