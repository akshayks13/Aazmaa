import type { SavedPractice } from '../../../shared/practice'

// Keep these out of the workshop catalogue so the learner can enter a new setting cold.
export const fieldCases: SavedPractice[] = [
  {
    id: 'radio',
    field: 'Community radio',
    title: 'Sixty seconds on air',
    opening:
      'The evening news break has one minute free. A volunteer asks you to broadcast all three festival announcements together. The next break is in an hour.',
    question: 'How long do the three announcements take when read aloud together?',
    alternatives: [
      {
        fact: 'The timed rehearsal takes 54 seconds, including pauses.',
        action: 'Broadcast all three now',
        consequence: 'The full message fits the break with six seconds left.',
      },
      {
        fact: 'The timed rehearsal takes 78 seconds. The last item can wait an hour.',
        action: 'Hold the last item for the next break',
        consequence: 'The two urgent items air now without cutting off the broadcast.',
      },
    ],
    lesson:
      'Check the real capacity after overhead. A list of items does not tell you how much time they need.',
  },
  {
    id: 'choir',
    field: 'Music rehearsal',
    title: 'The missed entrance',
    opening:
      'A choir member keeps missing the first beat after a long pause. You have a few minutes to help before the rest of the group returns.',
    question: 'Can they come in on time when rehearsing alone without the group?',
    alternatives: [
      {
        fact: 'Alone, they enter on time. In the group they cannot see the conductor.',
        action: 'Move them where they can see the conductor',
        consequence: 'A visible cue restores the timing they already know.',
      },
      {
        fact: 'Even alone with a clear cue they lose count during the pause.',
        action: 'Practise counting through the pause',
        consequence:
          'A counting exercise addresses the missed beats. A different seat would leave that difficulty intact.',
      },
    ],
    lesson: 'Isolate one variable before prescribing a fix.',
  },
  {
    id: 'exhibit',
    field: 'Exhibition design',
    title: 'The gallery label',
    opening:
      'A community artist has lent a sketch for the school exhibition. The printer needs the caption in ten minutes.',
    question: 'How would the artist like to be credited on the label?',
    alternatives: [
      {
        fact: 'The artist asks for their chosen name to be printed beside the work.',
        action: 'Print the chosen name',
        consequence: 'The label gives the maker the recognition they requested.',
      },
      {
        fact: 'The artist wants the work displayed anonymously.',
        action: 'Leave the artist unnamed',
        consequence: 'The exhibition can go ahead without exposing the maker’s identity.',
      },
    ],
    lesson: 'Ask how a person wants to be represented before speaking for them.',
  },
  {
    id: 'costume',
    field: 'Theatre',
    title: 'Opening night',
    opening:
      'A theatre needs the lead costume at the venue on Friday. The performer is away until Saturday. You can lend a finished standard costume or fit a custom one on Saturday.',
    question: 'Is the complete costume required on Friday, or can delivery move to Saturday?',
    alternatives: [
      {
        fact: 'Friday is the dress rehearsal. A standard costume in the correct size is acceptable.',
        action: 'Send the standard costume on Friday',
        consequence: 'The rehearsal can proceed at the fixed time.',
      },
      {
        fact: 'Friday is a planning meeting only. A custom fit on Saturday is preferred.',
        action: 'Schedule the custom fitting for Saturday',
        consequence: 'The performer gets a better fit without missing the performance.',
      },
    ],
    lesson: 'Confirm which constraint really is fixed before giving up a better option.',
  },
]
