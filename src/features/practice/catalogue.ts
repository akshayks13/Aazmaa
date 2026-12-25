import type { SavedPractice } from '../../../shared/practice'

import { conversations } from './people'
export const catalogue: SavedPractice[] = [
  ...conversations,
  {
    id: 'delivery',
    field: 'Logistics',
    title: 'The last van',
    opening:
      'A museum needs six display cases by 4 pm. Our van can make one trip. A larger truck is available for an extra ₹900.',
    question: 'How many cases fit in the van with the protective wrapping?',
    alternatives: [
      {
        fact: 'All six wrapped cases fit in the van.',
        action: 'Send the van',
        ifMissed:
          'You spend an extra ₹900 for space you do not need. The van could carry the whole order.',
        consequence: 'One trip delivers all six and saves ₹900.',
      },
      {
        fact: 'Only four wrapped cases fit in the van.',
        action: 'Book the larger truck',
        ifMissed:
          'Two wrapped cases stay behind. With no second trip, the museum misses its 4 pm deadline.',
        consequence: 'Paying ₹900 avoids leaving two cases behind.',
      },
    ],
    lesson:
      'Check packed dimensions before choosing a vehicle. The item count alone tells you very little.',
  },
  {
    id: 'classroom',
    field: 'Teaching',
    title: 'The quiet classroom',
    opening:
      'A learner gets every written fraction question wrong. You have ten minutes before the next lesson.',
    question: 'Can the learner show one half with objects without reading the question?',
    alternatives: [
      {
        fact: 'The learner cannot split six counters into two equal groups.',
        action: 'Practise equal groups with counters',
        ifMissed:
          'Changing the wording leaves the learner unable to divide the counters into equal groups.',
        consequence: 'Working with counters addresses the missing concept directly.',
      },
      {
        fact: 'The learner divides the counters correctly but misreads the word “half”.',
        action: 'Connect the written words to the groups',
        ifMissed:
          'More practice with counters repeats a skill the learner has. The word “half” still trips them up.',
        consequence: 'The learner can now connect a familiar operation to the question on the page.',
      },
    ],
    lesson: 'Change how you ask before concluding what someone does or does not understand.',
  },
  {
    id: 'film',
    field: 'Photography',
    title: 'One take left',
    opening:
      'A dancer wants a full-length festival video and a vertical teaser. The stage lights go off in ten minutes. You have one camera.',
    question: 'Does the festival require an uncut recording of the entire performance?',
    alternatives: [
      {
        fact: 'A continuous wide shot is mandatory. A cropped teaser is acceptable.',
        action: 'Record a locked wide shot and crop the teaser',
        ifMissed: 'Cutting away for a separate close-up breaks the continuous shot required for entry.',
        consequence: 'The submission stays eligible and the dancer gets both files.',
      },
      {
        fact: 'There is no continuity requirement. The teaser must include a separate close-up.',
        action: 'Shoot a wide sequence and a separate close-up',
        ifMissed:
          'The wide shot leaves you without the separate close-up the dancer needs for the teaser.',
        consequence: 'The edited main video and dedicated teaser meet both requirements.',
      },
    ],
    lesson: 'Learn which deliverable can be adapted before spending your only take.',
  },
  {
    id: 'hotel',
    field: 'Hospitality',
    title: 'The early arrival',
    opening:
      'A guest arrives at 8 am after an overnight train. Their room is ready at noon. Only one paid day room is left.',
    question: 'Does the guest need a private room to sleep or just luggage storage?',
    alternatives: [
      {
        fact: 'They only need to leave two bags before a meeting.',
        action: 'Offer free luggage storage',
        ifMissed: 'The guest would pay for a room just to store bags, tying up the last day room.',
        consequence: 'The guest leaves on time and the day room stays available.',
      },
      {
        fact: 'They need a private place to sleep and accept the day rate.',
        action: 'Offer the paid day room',
        ifMissed:
          'The bags have a place to stay. The guest still has nowhere private to sleep until noon.',
        consequence: 'The guest gets four hours of rest at the agreed price.',
      },
    ],
    lesson: 'Ask what the guest needs to accomplish before selling an upgrade.',
  },
  {
    id: 'retail',
    field: 'Retail',
    title: 'Shelf space',
    opening:
      'You have ₹2,000 for a notebook restock. Buy 100 for ₹2,000 or 40 for ₹1,000. The print becomes obsolete this Friday.',
    question: 'How many notebooks have confirmed orders before Friday?',
    alternatives: [
      {
        fact: 'There are 95 confirmed orders and no later delivery is possible.',
        action: 'Buy 100 notebooks',
        ifMissed:
          'You can fill only 40 of 95 orders. The remaining 55 cannot be supplied before Friday.',
        consequence: 'The smaller lot would leave 55 orders unfilled.',
      },
      {
        fact: 'Only 35 are ordered. No walk-in sales are expected.',
        action: 'Buy 40 notebooks',
        ifMissed: 'You tie up an extra ₹1,000 and expect 65 unsold notebooks when the print expires.',
        consequence: 'Both lots meet demand. The smaller lot leaves ₹1,000 for other stock.',
      },
    ],
    lesson: 'A lower unit price can cost more overall. Check confirmed demand and expiry.',
  },
  {
    id: 'design',
    field: 'Design',
    title: 'The festival poster',
    opening:
      'A client wants 500 posters tomorrow. The printer closes in an hour and offers either one fixed print or a version with a blank date panel.',
    question: 'Has the event date been confirmed in writing?',
    alternatives: [
      {
        fact: 'The venue confirmed the date in writing. The client wants a finished print.',
        action: 'Print the complete dated poster',
        ifMissed: 'The client would have to add a confirmed date to 500 posters before using them.',
        consequence: 'The team avoids an extra finishing step.',
      },
      {
        fact: 'The venue may postpone. The client can add the date locally.',
        action: 'Leave the date panel blank',
        ifMissed: 'If the date moves, all 500 printed dates would need correcting or replacing.',
        consequence: 'All 500 copies can still be used after a date change.',
      },
    ],
    lesson: 'Separate stable details from uncertain ones before committing to a permanent format.',
  },
]
