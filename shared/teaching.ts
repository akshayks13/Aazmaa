import type { Side } from './practice'

export type Reading = Side | -1
// Options can be shuffled, but the answer key is always the index of the fact.
export function assessRule(choices: Reading[]) {
  if (choices.length !== 2 || !choices.every((x) => [-1, 0, 1].includes(x)))
    throw Error('Both situations need a valid response.')
  const matched = choices.filter((value, i) => value === i).length
  const unresolved = choices.filter((value) => value === -1).length
  const guidance = unresolved
    ? 'One or more instructions are unclear. Say what to do in each situation, or check the interpretation yourself.'
    : matched === 2
      ? 'Your rule changed the action at the right moment in both situations. Try applying the same idea in a different job.'
      : matched === 1
        ? 'The apprentice repeated the same action. Name the condition that should change the plan.'
        : 'Both actions went the other way. Check which instruction belongs to each fact.'
  return { matched, unresolved, guidance }
}
