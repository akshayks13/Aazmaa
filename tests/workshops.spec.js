import { readFileSync } from 'node:fs'
const labels = (lang) => JSON.parse(readFileSync('src/i18n/messages/' + lang + '.json'))
import { test, expect } from '@playwright/test'
test.beforeEach(async ({ page }) => {
  await page.route('**/api/status', (route) => route.fulfill({ json: { live: false } }))
  await page.route('**/api/ai/**', (route) => route.abort())
})
test('home and tailoring render at both sizes', async ({ page }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  for (const [width, height] of [
    [1360, 960],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Make the mistake here first.' })).toBeVisible()
    await expect(page.locator('.grid .card')).toHaveCount(0)
    await page.evaluate(() => document.fonts.ready)
    if (process.env.SNAP)
      await page.screenshot({ path: '/private/tmp/azhome' + width + '.png', fullPage: true })
    await page.getByRole('link', { name: 'Start practising', exact: true }).click()
    await expect(page.getByText('Choose a workshop')).toBeVisible()
    await page.locator('.card').first().click()
    await expect(page.getByText('Place two bag panels')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    if (process.env.SNAP)
      await page.screenshot({ path: '/private/tmp/azcloth' + width + '.png', fullPage: true })
  }
  expect(errors).toEqual([])
})

test('the homepage explains the learning loop with pausable, accurate previews', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  const preview = page.locator('.introPreview')
  const stage = preview.locator('.introStage')
  const select = (name) => preview.getByRole('button', { name, exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Make the mistake here first.' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await page.getByRole('button', { name: 'See how it works' }).click()
  await preview.scrollIntoViewIfNeeded()
  await expect(stage).toContainText('Already booked 2')
  await expect(preview.locator('.progressing')).toHaveCount(1)
  await page.clock.fastForward(5300)
  await expect(stage).toContainText('₹200 / ₹400')
  await select('Pause preview')
  await page.clock.fastForward(6000)
  await expect(stage).toContainText('₹200 / ₹400')
  await select('Inspect')
  await expect(stage.locator('.warning')).toContainText('₹600 / ₹400')
  await select('Replay')
  await expect(stage.locator('.success')).toContainText('₹400 / ₹400')
  await select('Teach')
  await expect(stage).toContainText('Delivery van')
  expect(await page.evaluate(() => localStorage.getItem('az:shiftRuns'))).toBeNull()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await expect(preview.getByRole('button', { name: 'Play preview' })).toBeVisible()
  await page.clock.fastForward(6000)
  await expect(stage).toContainText('Already booked 2')
  await page.getByRole('link', { name: 'Try this shift', exact: true }).click()
  await expect(page).toHaveURL(/#shift\/printing$/)
  await expect(page.getByRole('heading', { name: 'The concert posters' })).toBeVisible()
  await page.getByRole('link', { name: 'All workshops', exact: true }).click()
  await expect(page).toHaveURL(/#workshops$/)
  await expect(page.locator('.grid .card')).toHaveCount(14)
  await expect(page.getByRole('link', { name: 'Workshops', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  )
})

test('solo wedding overspend and repair', async ({ page }) => {
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await page.goto('/#workshops')
  await click('Enter the wedding')
  await click('Play solo')
  await click('Anything else to save?')
  await expect(page.getByText(/printer needs/)).toBeVisible()
  await click('Cut panel 1')
  await click('Cut panel 2')
  await click('Finish bag')
  await expect(page.getByText(/at risk/)).toBeVisible()
  await click('Accept substitute')
  await click('Send quote')
  await click('Next workshop')
  await click('Promise pickup')
  await expect(page.getByText('₹3,900')).toBeVisible()
  await click('Adjust quote')
  await page.locator('.desk select').selectOption('true')
  await page.getByLabel('Your quote').fill('3000')
  await click('Send quote')
  await click('Next workshop')
  await click('Promise pickup')
  await expect(page.getByText('₹3,500')).toBeVisible()
  await expect(page.getByText(/₹400 saved/)).toBeVisible()
  await click('Finish wedding')
  await expect(page.getByText('Wedding on budget')).toBeVisible()
})
test('create a case, switch language, discover an impossible job', async ({ page }) => {
  await page.goto('/#studio/tailoring')
  await page.getByLabel('Title').fill('A longer border')
  await page.getByLabel(/Customer’s opening/).fill('I need a special bag.')
  await page.getByLabel('Explanation after the decision').fill('Check available material first.')
  await page.getByLabel(/Extra strip/).fill('25')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Save & play' }).click()
  await page.locator('.lang').click()
  await page.getByText('हिन्दी').click()
  await page.locator('.suggest button').nth(1).click()
  await expect(page.locator('.messages')).toContainText('25')
  await page.getByText(labels('hi')['Decline order']).click()
  await expect(page.getByText(labels('hi')['Good catch before cutting'])).toBeVisible()
})
test('room players complete and revise a wedding without changing saved receipts', async ({
  browser,
  page,
}) => {
  test.setTimeout(45000)
  await page.goto('/#workshops')
  await page.getByText('Enter the wedding').click()
  await page.getByText('Host a room').click()
  await page.getByRole('button', { name: 'Organiser' }).click()
  await page.waitForURL('**/#room/*')
  const other = await browser.newPage()
  await other.goto(page.url().replace('#room/', '#join/'))
  await other.getByText('Find room').click()
  await other.getByRole('button', { name: 'Tailor' }).click()
  await other.getByText('Cut panel 1').click()
  await other.getByText('Cut panel 2').click()
  await other.getByText('Propose').click()
  await page.getByText('Accept substitute').click()
  await expect(other.getByText('Approved')).toBeVisible()
  const printer = page.locator('.offer').nth(1)
  const bakery = page.locator('.offer').nth(2)
  await printer.getByText('Cover this job').click()
  await page.getByRole('button', { name: 'Propose' }).click()
  // Deliberately slow the approval to exercise the production race.
  await page.route(
    '**/api/room/approve',
    async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 700))
      await route.continue()
    },
    { times: 1 },
  )
  await printer.getByRole('button', { name: 'Approve', exact: true }).click()
  await expect(bakery.getByText('Cover this job')).toBeDisabled()
  await bakery.getByText('Cover this job').click()
  await page.getByRole('button', { name: 'Propose' }).click()
  await bakery.getByRole('button', { name: 'Approve', exact: true }).click()
  await expect(page.getByText('Revise the plan', { exact: true })).toBeVisible()
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('az:roomRuns')).length))
    .toBe(1)
  await expect(other.getByText('Revise the plan', { exact: true })).toBeVisible()
  await printer.getByRole('button', { name: 'Reopen' }).click()
  await printer.getByText('Cover this job').click()
  await page.locator('.desk select').selectOption('true')
  await page.getByLabel('Your quote').fill('3000')
  await page.getByRole('button', { name: 'Propose' }).click()
  await printer.getByRole('button', { name: 'Approve', exact: true }).click()
  await expect(page.getByText('Wedding ready!', { exact: true })).toBeVisible()
  const earlier = page.locator('details').filter({ hasText: 'Earlier round' })
  await earlier.locator('summary').click()
  await expect(earlier.locator('.receipt')).toContainText('₹3,900')
  await expect
    .poll(() => other.evaluate(() => JSON.parse(localStorage.getItem('az:roomRuns')).length))
    .toBe(2)
  await page.getByRole('link', { name: 'My journey', exact: true }).first().click()
  const saved = page.locator('.teachingLog').filter({ hasText: 'Shared wedding receipts' })
  await expect(saved.locator('summary')).toHaveCount(2)
  await saved.locator('summary').last().click()
  await expect(saved.locator('details').last().locator('.receipt')).toContainText('₹3,900')
  await page.reload()
  await expect(saved.locator('summary')).toHaveCount(2)
  await other.close()
})

test('replay rewinds only the cut that lost the keepsake', async ({ page }) => {
  await page.goto('/#work/0')
  const offset = page.getByLabel('Panel offset')
  await offset.fill('0')
  await page.getByText('Cut panel 1').click()
  await page.getByText('Anything else to save?').click()
  await offset.fill('50')
  await page.getByText('Cut panel 2').click()
  await page.getByText('Finish bag').click()
  await expect(page.getByText(/after cutting/)).toBeVisible()
  await expect(page.getByText(/Cut 2 was the first/)).toBeVisible()
  await page.getByText('Rewind').click()
  await expect(page.getByText('1 of 2 cut')).toBeVisible()
  await offset.fill('40')
  await page.getByText('Cut panel 2').click()
  await page.getByText('Finish bag').click()
  await expect(page.getByText('Both promises kept')).toBeVisible()
})
test('a new customer has a persistent deadline and optional hints', async ({ page }) => {
  await page.goto('/#work/2')
  await page.getByText('Promise pickup').click()
  await page.getByText('Try a new order').click()
  await expect(page.getByText('Show question hints')).toBeVisible()
  await page.getByLabel('Question', { exact: true }).fill('When will guests eat?')
  await page.getByLabel('Send question').click()
  const reply = page.locator('.messages .bubble').last()
  await expect(reply).toContainText(/90 at five|all 120 together/)
  const before = await reply.innerText()
  await page.reload()
  await expect(reply).toHaveText(before)
  await page.getByText(before.includes('all 120') ? 'Decline order' : 'Promise pickup').click()
  await expect(page.getByText('Promise kept')).toBeVisible()
  await expect(page.getByText(/Own question/)).toBeVisible()
})

test('discover a logistics constraint, replay with a different fact, inspect history', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#workshops')
  await page.getByLabel('Filter workshops').selectOption('Logistics')
  await page.getByText('The last van').click()
  for (let round = 0; round < 2; round++) {
    await page.getByLabel('Ask a question').fill('How many cases fit in the van?')
    await page.getByRole('button', { name: 'Ask', exact: true }).click()
    await expect(page.locator('.panel').first()).toContainText(/All six wrapped|Only four wrapped/)
    const six = await page.getByText(/All six wrapped/).isVisible()
    await page.getByLabel(six ? 'Choose Send the van' : 'Choose Book the larger truck').click()
    await expect(page.getByText('Guided attempt')).toBeVisible()
    if (!round) await page.getByText('Change one fact').click()
  }
  await expect(page.getByText('What changed')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await page.getByRole('link', { name: 'My journey' }).click()
  await expect(page.getByText(/2 attempts · 2 successful/)).toBeVisible()
})
test('author and export an apprenticeship outside the wedding', async ({ page }) => {
  await page.goto('/#studio')
  await page.getByLabel('Case title').fill('Delivering the report')
  await page.getByLabel('Profession').fill('Research')
  await page.getByLabel('Opening request').fill('Send the findings.')
  await page.getByLabel('The question').first().fill('Does the reader need an editable file?')
  for (const [i, answer] of ['Editable', 'Read-only'].entries()) {
    await page.getByLabel('Answer to the question').nth(i).fill(answer)
    await page
      .getByLabel('Best action')
      .nth(i)
      .fill(i ? 'Export PDF' : 'Send the document')
    await page
      .getByLabel('Why this works')
      .nth(i)
      .fill('The reader needs a ' + answer + ' report.')
  }
  await page.getByLabel('What should the learner remember').fill('Check format.')
  await page.getByRole('checkbox').check()
  await page.getByText('Save & play').click()
  await page.getByRole('button', { name: 'Reveal a hint', exact: true }).click()
  await page.getByText('Ask this question').click()
  await page.getByRole('link', { name: 'Creator studio' }).click()
  const file = page.waitForEvent('download')
  await page.getByLabel('Export case').click()
  const path = await (await file).path()
  await page.getByLabel('Import an Aazmaa case').setInputFiles(path)
  await expect(page.getByLabel('Case title')).toHaveValue('Delivering the report')
})

test('simulated live roleplay distinguishes the learner reply from the matched action', async ({
  page,
}) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  await page.route('**/api/ai/match', (r) => r.fulfill({ json: { matches: true } }))
  await page.route('**/api/ai/decision', (r) => r.fulfill({ json: { choice: 0 } }))
  await page.goto('/#practice/leadership')
  await page.getByLabel('Ask a question').fill('Would you like to present this?')
  await page.getByRole('button', { name: 'Ask', exact: true }).click()
  await expect(page.getByText(/I’d like to finish|I don’t want the spotlight/)).toBeVisible()
  await page.getByLabel('Your response').fill('I will give you five minutes to speak.')
  await page.getByLabel('Check response').click()
  await expect(page.getByText('Is this what you meant?')).toBeVisible()
  await expect(page.getByText(/Matched action/)).toHaveCount(0)
  await page.getByText('Confirm response').click()
  await expect(page.getByText(/You said “I will give you five minutes/)).toBeVisible()
  await expect(page.getByText(/Matched action/)).toBeVisible()
  await page.getByRole('link', { name: /Try the skill in/ }).click()
  await expect(page).toHaveURL(/#practice\/(family|reporting)/)
})

test('an interview follow-up is included in the draft and still requires author review', async ({
  page,
}) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  const { catalogue } = await import('../src/features/practice/catalogue.ts')
  let story = ''
  await page.route('**/api/ai/practice', (r) => {
    story = r.request().postDataJSON().text
    return r.fulfill({
      json: story.includes('interruptions')
        ? { draft: catalogue[0] }
        : { clarification: 'What happened next?' },
    })
  })
  await page.goto('/#studio')
  await page.getByLabel('What happened?', { exact: true }).fill('There was a meeting.')
  await page.getByText('Draft with Sarvam').click()
  await page.getByLabel('Your answer').fill('We stopped interruptions.')
  await page.getByText('Continue interview').click()
  await expect(page.getByText('Preview what a learner will hear')).toBeVisible()
  expect(story).toContain('What happened next?')
  await expect(page.getByText('Save & play')).toBeDisabled()
  await page.getByRole('checkbox').check()
  await expect(page.getByText('Save & play')).toBeEnabled()
  await page.getByLabel('Case title').fill('A modified case')
  await expect(page.getByText('Save & play')).toBeDisabled()
})

test('unverified tailoring length requires an explicit choice and fresh review', async ({ page }) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  await page.route('**/api/ai/draft', (r) =>
    r.fulfill({
      json: { title: 'Bag', opening: 'A bag, please.', lesson: 'Measure first.', trim: 5 },
    }),
  )
  await page.goto('/#studio/tailoring')
  await page
    .getByPlaceholder('Describe a job in your own language…')
    .fill('Save 25 cm from this cloth.')
  const consent = page.getByRole('checkbox')
  await consent.check()
  await page.getByText('Draft with Sarvam').click()
  await expect(page.getByText(/couldn’t verify the strip/)).toBeVisible()
  await expect(consent).not.toBeChecked()
  await expect(consent).toBeDisabled()
  const save = page.getByRole('button', { name: 'Save & play' })
  await expect(save).toBeDisabled()
  await page.getByLabel(/Extra strip/).fill('25')
  await expect(page.getByText(/job needs 105 cm/)).toBeVisible()
  await consent.check()
  await expect(save).toBeEnabled()
  await page.getByLabel(/Extra strip/).fill('5')
  await expect(save).toBeDisabled()
})

test('rule testing separates a shortcut from a conditional instruction and keeps the first attempt', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  const inputs = []
  await page.route('**/api/ai/apprentice', (r) => {
    const input = r.request().postDataJSON()
    inputs.push(input)
    const truck = input.rule.includes('otherwise') && input.fact.includes('four')
    return r.fulfill({
      json: { choice: input.actions.indexOf(truck ? 'Book the larger truck' : 'Send the van') },
    })
  })
  await page.goto('/#workshops')
  await page.getByText('Teach an apprentice', { exact: true }).click()
  await page.getByText('Try a flawed rule').click()
  await page.getByRole('button', { name: 'Test my rule' }).click()
  await expect(page.getByText('1 of 2 matched', { exact: true })).toBeVisible()
  expect(inputs).toHaveLength(2)
  expect(inputs[0].fact).not.toBe(inputs[1].fact)
  expect(Object.keys(inputs[0]).sort()).toEqual(['actions', 'fact', 'rule'])
  await page.getByText('Revise my rule').click()
  await page.getByLabel('Your rule').fill('Send the van if all six fit, otherwise get the truck.')
  await page.getByRole('button', { name: 'Test my rule' }).click()
  await expect(page.getByText('2 of 2 matched', { exact: true })).toBeVisible()
  await expect(page.getByText('Previous rule · 1 of 2 matched')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await page.getByRole('link', { name: 'My journey' }).click()
  await page.reload()
  await expect(page.locator('.teachingLog details')).toHaveCount(2)
  await expect(page.getByText('Your first decision awaits')).toHaveCount(0)
})
test('Prism outage offers manual review and never awards a model result', async ({ page }) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  await page.goto('/#teach/delivery')
  await expect(page.getByText('Map actions myself')).toBeVisible()
  await page.getByText('Try a flawed rule').click()
  await page.getByRole('button', { name: 'Test my rule' }).click()
  await expect(page.getByText(/Prism is unavailable/)).toBeVisible()
  for (const i of [1, 2]) await page.getByLabel('Action for situation ' + i).selectOption('0')
  await page.getByRole('button', { name: 'Test my rule' }).click()
  await expect(page.locator('.ruleReport')).toContainText('Self-check')
  await expect(page.locator('.ruleReport')).toContainText('1 of 2 matched')
})
test('translated playback uses the selected voice and reuses the displayed translation', async ({
  page,
}) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  let count = 0
  const text = 'மாலை 4 மணிக்கு ஒரு பெரிய வண்டி வேண்டும். கட்டணம் ₹900.'
  const { catalogue } = await import('../src/features/practice/catalogue.ts')
  const sample = {
    ...catalogue.find((c) => c.id === 'delivery'),
    id: 'private',
    opening: 'I want a big van for ₹900 at 4 pm.',
  }
  await page.addInitScript((c) => localStorage.setItem('az:practices', JSON.stringify([c])), sample)
  await page.route('**/api/ai/translate', (r) => {
    count++
    return r.fulfill({ json: { text } })
  })
  await page.route('**/api/ai/speech', (r) => r.fulfill({ json: { audio: 'empty' } }))
  await page.goto('/#practice/private')
  await page.locator('.lang').click()
  await page.getByText('தமிழ்', { exact: true }).click()
  await page.getByTitle(labels('ta')['Translate']).first().click()
  await expect(page.getByText(text, { exact: true })).toBeVisible()
  const req = page.waitForRequest('**/api/ai/speech')
  await page.locator('.panel p > button.icon').first().click()
  expect((await req).postDataJSON()).toEqual({ text, lang: 'ta' })
  expect(count).toBe(1)
  await page.goto('/#work/0')
  await expect(page.locator('.messages .bubble').first()).toBeVisible()
  await expect(page.locator('.bubble').first()).toContainText(
    labels('ta')['Please turn my mother’s sari into a wedding bag. Keep the gold border.'],
  )
})

test('downloaded case and all eleven sample cases work with the network off', async ({
  page,
  context,
}) => {
  const { readFile } = await import('node:fs/promises')
  await page.goto('/#practice/delivery')
  const downloading = page.waitForEvent('download')
  await page.getByText('Download offline case').click()
  const path = await (await downloading).path()
  const one = await readFile(path, 'utf8')
  const all = await readFile('docs/Aazmaa.html', 'utf8')
  const offline = await context.newPage()
  await context.setOffline(true)
  for (const [html, count] of [
    [one, 1],
    [all, 11],
  ]) {
    await offline.goto('about:blank')
    await offline.setContent(html)
    await expect(offline.locator('#catalogue option')).toHaveCount(count)
    await expect(offline.getByRole('heading', { name: 'The last van' })).toBeVisible()
    for (let i = 0; i < 2; i++) {
      await offline.getByText('Ask the key question').click()
      const fits = await offline.getByText('All six wrapped cases fit in the van.').isVisible()
      await offline
        .getByRole('button', { name: fits ? 'Send the van' : 'Book the larger truck' })
        .click()
      await offline.getByText('What if I chose the other action?').click()
      await expect(offline.locator('details')).toContainText(
        fits ? 'You spend an extra' : 'Two wrapped cases stay behind',
      )
      if (!i) await offline.getByText(/Change one fact/).click()
    }
    await expect(offline.getByText('2 of 2 checked and solved')).toBeVisible()
    if (count > 1) {
      for (let i = 0; i < count; i++) {
        await offline.locator('#catalogue').selectOption(String(i))
        await expect(offline.getByText('Ask the key question')).toBeVisible()
      }
    }
  }
})

test('a field test hides options, saves the learner explanation and challenges it without changing the result', async ({
  page,
}) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  await page.route('**/api/ai/match', (r) => r.fulfill({ json: { matches: true } }))
  await page.route('**/api/ai/decision', (r) =>
    r.fulfill({ json: { choice: r.request().postDataJSON().text.includes('three') ? 0 : 1 } }),
  )
  await page.route('**/api/ai/coach', (r) =>
    r.fulfill({
      json: { observation: 'You timed the rehearsal.', challenge: 'What would reverse your choice?' },
    }),
  )
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#workshops')
  await page.getByRole('link', { name: 'Skill paths' }).click()
  await expect(page.locator('.pathGrid article')).toHaveCount(4)
  await page.getByText('Try field test').first().click()
  await expect(page.locator('.decision')).toHaveCount(0)
  await page.getByLabel('Ask a question').fill('How long is the recording?')
  await page.getByRole('button', { name: 'Ask', exact: true }).click()
  await expect(page.getByText(/54 seconds|78 seconds/)).toBeVisible()
  const fits = await page.getByText(/54 seconds/).isVisible()
  await page.getByLabel('Your response').fill(fits ? 'Broadcast all three' : 'Hold the last item')
  await page.getByLabel('Check response').click()
  await expect(page.getByText('Confirm response')).toBeDisabled()
  await page.getByLabel('Why this decision?').fill('I timed the whole rehearsal.')
  await page.getByText('Sure', { exact: true }).click()
  await page.getByText('Confirm response').click()
  await page.getByText('Challenge my reasoning').click()
  await expect(page.getByText('You timed the rehearsal.')).toBeVisible()
  await expect(page.getByText('Independent decision')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await page.getByText('Review skill paths').click()
  await page.reload()
  await expect(page.getByText(/1 of 4 field tests solved unaided/)).toBeVisible()
  await page.emulateMedia({ media: 'print' })
  await expect(page.getByText('Aazmaa · Practice report')).toBeVisible()
  await expect(page.getByText(/Latest · Solved unaided/)).toBeVisible()
  await expect(page.locator('.studyBanner')).toBeHidden()
  await page.emulateMedia({ media: 'screen' })
  await page.getByText('Retry field test').click()
  await page.getByRole('button', { name: 'Reveal a hint', exact: true }).click()
  await page.getByText('Ask this question').click()
  await expect(page.getByText(fits ? /78 seconds/ : /54 seconds/)).toBeVisible()
  await page.getByText(/Reveal actions/).click()
  await page.getByLabel('Why this decision?').fill('The time changed.')
  await page.getByText('Unsure', { exact: true }).click()
  await page.getByLabel(fits ? 'Choose Hold the last item' : 'Choose Broadcast all three').click()
  await expect(page.getByText('Guided attempt')).toBeVisible()
  await page.getByRole('link', { name: 'My journey' }).click()
  await page.locator('.attempt button').last().click()
  await expect(page.getByText(/Coach · You timed/)).toBeVisible()
})

test('studio requires explicit upload and review before adding an order or voice note', async ({
  page,
}) => {
  let scans = 0
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  await page.route('**/api/ai/scan', (r) => {
    scans++
    return r.fulfill({ json: { text: 'Print 500 posters' } })
  })
  await page.route('**/api/ai/dictate', (r) =>
    r.fulfill({ json: { raw: 'Uh, leave it blank.', text: 'Leave it blank.' } }),
  )
  await page.goto('/#studio')
  await page.locator('.sourceNote summary').first().click()
  await page.getByText('Use sample print order').click()
  await expect(page.getByText('practice-order.pdf')).toBeVisible()
  expect(scans).toBe(0)
  await page.getByText('Read with Document AI').click()
  const story = page.getByLabel('What happened?', { exact: true })
  await expect(page.getByLabel('Review the source')).toHaveValue('Print 500 posters')
  await expect(story).toHaveValue('')
  await page.getByLabel('Review the source').fill('Print 501 posters')
  await page.getByText('Add to story').click()
  await page
    .getByLabel('One page or a voice note')
    .setInputFiles({ name: 'note.wav', mimeType: 'audio/wav', buffer: Buffer.from('audio') })
  await page.getByText('Transcribe with Dictate').click()
  await page.getByText('Raw transcript').click()
  await expect(page.getByText('Uh, leave it blank.')).toBeVisible()
  await page.getByText('Add to story').click()
  await expect(story).toHaveValue('Print 501 posters\nLeave it blank.')
  expect(scans).toBe(1)
})

test('a second numeric mismatch blocks speech instead of playing a changed amount', async ({
  page,
}) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  const { catalogue } = await import('../src/features/practice/catalogue.ts')
  const sample = {
    ...catalogue.find((c) => c.id === 'delivery'),
    id: 'private',
    opening: 'I want a big van for ₹900 at 4 pm.',
  }
  await page.addInitScript((c) => localStorage.setItem('az:practices', JSON.stringify([c])), sample)
  let speech = 0
  const queries = []
  await page.route('**/api/ai/translate', (r) => {
    queries.push(r.request().postDataJSON().text)
    return r.fulfill({
      status: 400,
      json: { error: 'Numbers changed in translation. Review the original text.' },
    })
  })
  await page.route('**/api/ai/speech', (r) => {
    speech++
    return r.abort()
  })
  await page.goto('/#practice/private')
  await page.locator('.lang').click()
  await page.getByText('മലയാളം', { exact: true }).click()
  await page.getByLabel(labels('ml')['Read aloud'], { exact: true }).first().click()
  await expect(
    page.getByText(labels('ml')['Numbers changed in translation. Review the original text.']),
  ).toBeVisible()
  expect(queries).toHaveLength(2)
  expect(queries[1]).toContain('₹[900]')
  expect(speech).toBe(0)
})

test('read aloud can be stopped and switching lines ends the previous playback', async ({ page }) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  await page.route('**/api/ai/speech', (r) => r.fulfill({ json: { audio: 'AA==' } }))
  await page.addInitScript(() => {
    window.played = 0
    window.paused = 0
    window.Audio = class {
      play() {
        window.played++
        return Promise.resolve()
      }
      pause() {
        window.paused++
      }
    }
  })
  await page.goto('/#practice/delivery')
  await page.getByRole('button', { name: 'Reveal a hint' }).click()
  const start = page.getByRole('button', { name: 'Read aloud', exact: true })
  const stop = page.getByRole('button', { name: 'Stop playback', exact: true })
  await start.first().click()
  await expect.poll(() => page.evaluate(() => window.played)).toBe(1)
  await start.first().click()
  await expect.poll(() => page.evaluate(() => window.played)).toBe(2)
  await expect.poll(() => page.evaluate(() => window.paused)).toBe(1)
  await expect(stop).toHaveCount(1)
  await stop.click()
  await expect(stop).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => window.paused)).toBe(2)
})

test('compare choices without changing the fact, score or saved attempts', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#practice/delivery')
  const ask = async () => {
    await page.getByLabel('Ask a question').fill('How many cases fit in the van?')
    await page.getByRole('button', { name: 'Ask', exact: true }).click()
    await expect(page.locator('.panel').first()).toContainText(/All six wrapped|Only four wrapped/)
  }
  await ask()
  const six = await page.getByText(/All six wrapped/).isVisible()
  const miss = six ? 'You spend an extra' : 'Two wrapped cases stay behind'
  const success = six ? 'One trip delivers all six' : 'Paying ₹900 avoids'
  await page.getByLabel(six ? 'Choose Book the larger truck' : 'Choose Send the van').click()
  await expect(page.locator('.choiceOutcome')).toContainText(miss)
  await expect(page.locator('.choiceCompare')).toContainText(success)
  await page.getByRole('button', { name: 'Replay', exact: true }).click()
  await ask()
  await page.getByLabel(six ? 'Choose Send the van' : 'Choose Book the larger truck').click()
  await expect(page.locator('.choiceOutcome')).toContainText(success)
  await page.getByText('What if I chose the other action?').click()
  await expect(page.locator('.choiceCompare')).toContainText(miss)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await page.getByRole('link', { name: 'My journey' }).click()
  await expect(page.getByText(/2 attempts · 1 successful/)).toBeVisible()
  await page.locator('.attempt button').last().click()
  await expect(page.getByText(miss, { exact: false })).toBeVisible()
})

test('coach sees the missed outcome and a rule stays linked to that field attempt', async ({
  page,
}) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  let outcome
  await page.route('**/api/ai/coach', (r) => {
    outcome = r.request().postDataJSON().outcome
    return r.fulfill({
      json: {
        observation: 'Check the artist’s preference.',
        challenge: 'When should the name appear?',
      },
    })
  })
  await page.route('**/api/ai/apprentice', (r) => {
    const { actions, fact } = r.request().postDataJSON()
    return r.fulfill({
      json: {
        choice: actions.indexOf(
          fact.includes('anonymously') ? 'Leave the artist unnamed' : 'Print the chosen name',
        ),
      },
    })
  })
  await page.goto('/#practice/exhibit')
  await expect(page.getByLabel('Your response')).toBeVisible()
  await page.getByRole('button', { name: 'Reveal a hint', exact: true }).click()
  await page.getByText('Ask this question').click()
  const unnamed = await page.getByText(/displayed anonymously/).isVisible()
  await page.getByText(/Reveal actions/).click()
  await page.getByLabel('Why this decision?').fill('I guessed the artist’s preference.')
  await page.getByText('Sure', { exact: true }).click()
  await page
    .getByLabel(unnamed ? 'Choose Print the chosen name' : 'Choose Leave the artist unnamed')
    .click()
  await page.getByText('Challenge my reasoning').click()
  await page.getByRole('link', { name: 'Answer with a rule' }).click()
  expect(outcome).toContain(unnamed ? 'reveals the identity' : 'leaves out the credit')
  await expect(page.getByText('When should the name appear?')).toBeVisible()
  const rule = 'Print the chosen name only if requested, otherwise keep it anonymous.'
  await page.getByLabel('Your rule').fill(rule)
  await page.getByRole('button', { name: 'Test my rule' }).click()
  await expect(page.getByText('2 of 2 matched', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'My journey' }).click()
  await page.reload()
  await expect(page.getByText(/1 attempt · 0 successful/)).toBeVisible()
  await page.locator('.attempt button').first().click()
  await page.getByText('Review your rule').click()
  await expect(page.getByLabel('Your rule')).toHaveValue(rule)
})

test('local recognition cannot unlock a fact on a single noun or award independent credit', async ({
  page,
}) => {
  await page.goto('/#practice/delivery')
  await page.getByLabel('Ask a question').fill('What colour is the van?')
  await page.getByRole('button', { name: 'Ask', exact: true }).click()
  await expect(page.getByText(/more specific question/)).toBeVisible()
  await expect(page.getByText(/All six wrapped|Only four wrapped/)).toHaveCount(0)
  await page.getByLabel('Ask a question').fill('How many cases fit in the van?')
  await page.getByRole('button', { name: 'Ask', exact: true }).click()
  const six = await page.getByText(/All six wrapped/).isVisible()
  await page.getByLabel(six ? 'Choose Send the van' : 'Choose Book the larger truck').click()
  await expect(page.getByText('Guided attempt')).toBeVisible()
  await page.getByRole('link', { name: 'My journey' }).click()
  await expect(page.getByText(/0 distinct cases solved/)).toBeVisible()
})
for (const code of ['hi', 'kn', 'ta', 'ml', 'mr', 'te', 'pa', 'od', 'gu', 'bn']) {
  test('offline regional interface · ' + code, async ({ page }) => {
    const d = labels(code)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.addInitScript((l) => localStorage.setItem('az:lang', JSON.stringify(l)), code)
    await page.goto('/')
    await expect(
      page.getByRole('heading', { name: d['Make the mistake here first.'], exact: true }),
    ).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
    await page.getByRole('link', { name: d['Workshops'], exact: true }).click()
    await expect(page.locator('.grid .card')).toHaveCount(14)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
    const arrowsAligned = await page
      .locator('.cardCopy h3')
      .evaluateAll((titles) =>
        titles.every(
          (title) =>
            title.nextElementSibling.getBoundingClientRect().left >=
            title.getBoundingClientRect().right,
        ),
      )
    expect(arrowsAligned).toBe(true)
    await page.getByRole('link', { name: d['Skill paths'] }).click()
    await expect(page.locator('.pathGrid article')).toHaveCount(4)
    await page.getByText(d['Practise now'], { exact: true }).click()
    await expect(page.getByLabel(d['Ask a question'], { exact: true })).toBeVisible()
    await page.getByRole('button', { name: d['Reveal a hint'], exact: true }).click()
    await page.getByText(d['Ask this question']).click()
    await expect(page.locator('.bubble.mine')).toBeVisible()
    await page.locator('.decision button.btn').first().click()
    await expect(page.locator('.choiceOutcome')).toBeVisible()
    await page.getByRole('link', { name: d['Creator studio'] }).click()
    await expect(page.getByText(d['What happened?'], { exact: true })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  })
}

test('live customer accepts an interruption, waits for confirmation and releases capture', async ({
  page,
}) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  await page.route('**/api/ai/match', (r) =>
    r.fulfill({
      json:
        r.request().postDataJSON().text === 'Please repeat the order.'
          ? { request: true }
          : { matches: true },
    }),
  )
  await page.route('**/api/ai/decision', (r) => r.fulfill({ json: { choice: 1 } }))
  const voices = []
  await page.route('**/api/ai/stream', (r) => {
    voices.push(r.request().postDataJSON())
    return r.fulfill({ body: Buffer.alloc(64000), contentType: 'audio/pcm' })
  })
  await page.addInitScript(() => {
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      value: async () => {
        const ctx = new AudioContext()
        const stream = ctx.createMediaStreamDestination().stream
        window.demoStream = stream
        return stream
      },
    })
  })
  let socket
  await page.routeWebSocket('**/api/voice/listen*', (w) => {
    socket = w
    w.send('{"type":"ready"}')
  })
  await page.goto('/#practice/delivery')
  await page.getByLabel('Customer voice').selectOption('shubh')
  await page.getByRole('button', { name: 'Talk live' }).click()
  await expect(page.getByText('Speaking', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Mute', exact: true }).click()
  expect(await page.evaluate(() => window.demoStream.getTracks()[0].enabled)).toBe(false)
  await page.getByRole('button', { name: 'Unmute', exact: true }).click()
  socket.send('{"type":"interrupt"}')
  socket.send(JSON.stringify({ type: 'text', text: 'Please repeat the order.' }))
  await expect.poll(() => voices.length).toBe(2)
  expect(voices[1].text).toBe(voices[0].text)
  await expect(page.locator('.bubble.mine')).toHaveCount(0)
  socket.send('{"type":"interrupt"}')
  socket.send(JSON.stringify({ type: 'text', text: 'Do all the wrapped boxes fit?' }))
  await expect(page.locator('.voiceLines')).toContainText(/Only four wrapped|All six wrapped/)
  await expect.poll(() => voices.length).toBe(3)
  socket.send('{"type":"interrupt"}')
  socket.send(JSON.stringify({ type: 'text', text: 'Book a larger truck.' }))
  await expect(page.getByText('Confirm response')).toBeVisible()
  await expect(page.locator('.choiceOutcome')).toHaveCount(0)
  expect(voices[0].persona).toBe('shubh')
  await page.getByRole('button', { name: 'End call' }).click()
  expect(await page.evaluate(() => window.demoStream.getTracks()[0].readyState)).toBe('ended')
  await page.getByText('Confirm response').click()
  await expect(page.locator('.choiceOutcome')).toContainText('Book the larger truck')
})

test('a stalled microphone prompt times out and releases a late permission grant', async ({ page }) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  await page.clock.install()
  await page.addInitScript(() => {
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      value: () =>
        new Promise((resolve) => {
          const stream = new AudioContext().createMediaStreamDestination().stream
          window.demoStream = stream
          window.grantMic = () => resolve(stream)
        }),
    })
  })
  await page.goto('/#practice/delivery')
  const talk = page.getByRole('button', { name: 'Talk live' })
  await talk.click()
  await expect(page.locator('.voiceCall')).toContainText('Allow microphone access')
  await expect.poll(() => page.evaluate(() => !!window.grantMic)).toBe(true)
  await page.clock.fastForward(21000)
  await expect(page.locator('.voiceCall [role=alert]')).toContainText('Voice connection timed out.')
  await expect(talk).toBeEnabled()
  await page.evaluate(() => window.grantMic())
  await expect
    .poll(() => page.evaluate(() => window.demoStream.getTracks()[0].readyState))
    .toBe('ended')
})

test('a stalled voice-note permission releases late audio and lets the learner retry', async ({
  page,
}) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  await page.clock.install()
  await page.addInitScript(() => {
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      value: () =>
        new Promise((resolve) => {
          const stream = new AudioContext().createMediaStreamDestination().stream
          window.demoStream = stream
          window.grantMic = () => resolve(stream)
        }),
    })
  })
  await page.goto('/#practice/delivery')
  const record = page.getByRole('button', { name: 'Speak', exact: true }).first()
  await record.click()
  await expect.poll(() => page.evaluate(() => !!window.grantMic)).toBe(true)
  await expect(record).toBeDisabled()
  await page.clock.fastForward(21000)
  await expect(page.locator('.toast')).toContainText('Voice connection timed out.')
  await expect(record).toBeEnabled()
  await page.evaluate(() => window.grantMic())
  await expect
    .poll(() => page.evaluate(() => window.demoStream.getTracks()[0].readyState))
    .toBe('ended')
})

test('a failed route download leaves a recovery link and keeps navigation usable', async ({ page }) => {
  await page.route(
    /\/(?:src\/features\/studio\/Studio\.jsx|assets\/Studio-[^/]+\.js)(?:\?.*)?$/,
    (route) => route.abort(),
  )
  await page.goto('/')
  await page.getByRole('link', { name: 'Creator studio' }).click()
  const error = page.getByRole('alert').filter({ hasText: 'This page could not load' })
  await expect(error).toBeVisible()
  await expect(error.getByRole('button', { name: 'Try again' })).toBeVisible()
  await error.getByRole('link', { name: 'All workshops' }).click()
  await expect(page.getByText('Choose a workshop')).toBeVisible()
})

for (const voice of ['simran', 'samvaad']) {
  test('blocked microphone leaves a visible retry message for ' + voice, async ({ page }) => {
    await page.route('**/api/status', (r) =>
      r.fulfill({
        json: { live: true, agent: { org_id: 'demo', workspace_id: 'one', app_id: 'case' } },
      }),
    )
    await page.route('**/api/samvaad/**', (r) =>
      r.fulfill({ json: { url: 'wss://agent.invalid/call', reference_id: 'demo' } }),
    )
    await page.routeWebSocket('wss://agent.invalid/**', () => {})
    await page.addInitScript(() => {
      Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
        value: async () => {
          throw new DOMException('Blocked', 'NotAllowedError')
        },
      })
    })
    await page.goto('/#practice/delivery')
    await page.getByLabel('Customer voice').selectOption(voice)
    const talk = page.getByRole('button', { name: 'Talk live' })
    await talk.click()
    const error = page.locator('.voiceCall [role=alert]')
    await expect(error).toContainText('Allow microphone access')
    await expect(talk).toBeEnabled()
    await expect(page.getByLabel('Ask a question')).toBeEnabled()
    await page.getByLabel('Customer voice').selectOption('shubh')
    await expect(error).toHaveCount(0)
  })
}

test('managed voice SDK signs via the local proxy and can recover from an offline agent', async ({
  page,
}) => {
  await page.route('**/api/status', (r) =>
    r.fulfill({ json: { live: true, agent: { org_id: 'demo', workspace_id: 'one', app_id: 'case' } } }),
  )
  let signed
  await page.route('**/api/samvaad/**', (r) => {
    signed = r.request()
    return r.fulfill({ status: 503, json: { error: 'Unavailable' } })
  })
  await page.goto('/#practice/delivery')
  await page.getByLabel('Customer voice').selectOption('samvaad')
  await page.getByRole('button', { name: 'Talk live' }).click()
  await expect.poll(() => signed?.method()).toBe('GET')
  expect(signed.url()).toContain('/api/samvaad/orgs/demo/workspaces/one/apps/case/url')
  expect(signed.headers()['x-aazmaa-call']).toBe('start')
  expect(signed.headers()['x-api-key'] || '').toBe('')
  await expect(page.locator('.voiceCall [role=alert]')).toContainText('You can reconnect')
  await expect(page.getByRole('button', { name: 'Talk live' })).toBeEnabled()
  await page.getByLabel('Customer voice').selectOption('simran')
})

test('offline language changes preserve the revealed fact, decision and score', async ({
  page,
  context,
}) => {
  const d = labels('ml')
  await page.setViewportSize({ width: 360, height: 800 })
  await page.addInitScript(() => localStorage.setItem('az:lang', '"ml"'))
  await page.goto('/#practice/delivery')
  const downloading = page.waitForEvent('download')
  await page.getByText(d['Download offline case']).click()
  const html = readFileSync(await (await downloading).path(), 'utf8')
  const offline = await context.newPage()
  await offline.setViewportSize({ width: 360, height: 800 })
  await context.setOffline(true)
  await offline.setContent(html)
  await expect(offline.locator('#language')).toHaveValue('ml')
  await expect(offline.locator('#title')).toHaveText(d['The last van'])
  await offline.getByText(d['Ask the key question']).click()
  const before = await offline.locator('.fact p').textContent()
  await offline.selectOption('#language', 'en')
  const fact = await offline.locator('.fact p').textContent()
  expect(d[fact]).toBe(before)
  const fits = fact.startsWith('All six')
  await offline.getByText(fits ? 'Send the van' : 'Book the larger truck', { exact: true }).click()
  await offline.selectOption('#language', 'ml')
  await offline.getByText(d['Change one fact'], { exact: false }).click()
  await offline.getByText(d['Ask the key question']).click()
  await offline.getByText(d[fits ? 'Book the larger truck' : 'Send the van'], { exact: true }).click()
  await offline.selectOption('#language', 'en')
  await expect(offline.getByText('2 of 2 checked and solved')).toBeVisible()

  await offline.goto('about:blank')
  await offline.setContent(readFileSync('docs/Aazmaa.html', 'utf8'))
  await expect(offline.locator('#language option')).toHaveCount(11)
  for (const code of ['hi', 'kn', 'ta', 'ml', 'mr', 'te', 'pa', 'od', 'gu', 'bn']) {
    await offline.selectOption('#language', code)
    await expect(offline.locator('#title')).toHaveText(labels(code)['The last van'])
    await expect(offline.locator('#catalogue option')).toHaveCount(11)
    expect(await offline.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  }
})

test('managed SDK passes only the approved brief and leaves scoring to the learner', async ({
  page,
}) => {
  await page.route('**/api/status', (r) =>
    r.fulfill({ json: { live: true, agent: { org_id: 'demo', workspace_id: 'one', app_id: 'case' } } }),
  )
  await page.route('**/api/samvaad/**', (r) =>
    r.fulfill({ json: { url: 'wss://agent.invalid/call', reference_id: 'demo' } }),
  )
  const questions = []
  await page.route('**/api/ai/match', (r) => {
    const { text } = r.request().postDataJSON()
    questions.push(text)
    return r.fulfill({ json: { matches: text.endsWith('fit?') } })
  })
  await page.route('**/api/ai/decision', (r) => r.fulfill({ json: { choice: 1 } }))
  await page.addInitScript(() => {
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      value: async () => {
        const ctx = new AudioContext()
        window.demoStream = ctx.createMediaStreamDestination().stream
        return window.demoStream
      },
    })
  })
  let socket, start
  await page.routeWebSocket('wss://agent.invalid/**', (w) => {
    socket = w
    w.onMessage((raw) => {
      const msg = JSON.parse(raw)
      if (msg.type === 'client.action.interaction_start') {
        start = msg
      }
    })
  })
  await page.goto('/#practice/delivery')
  await page.getByLabel('Customer voice').selectOption('samvaad')
  await page.getByRole('button', { name: 'Talk live' }).click()
  await expect.poll(() => !!start).toBe(true)
  await expect(page.getByText('Connecting…', { exact: true })).toBeVisible()
  socket.send(JSON.stringify({ type: 'server.action.interaction_connected', interaction_id: 'demo' }))
  await expect(page.getByText('Listening', { exact: true })).toBeVisible()
  // Real greetings can end in silence without a completed frame.
  socket.send(
    JSON.stringify({
      type: 'server.media.audio_chunk',
      status: 'pending',
      sample_rate: 16000,
      audio_base64: Buffer.alloc(38400, 25).toString('base64'),
    }),
  )
  await expect(page.getByText('Speaking', { exact: true })).toBeVisible()
  const playing = Date.now()
  await expect(page.getByText('Listening', { exact: true })).toBeVisible()
  expect(Date.now() - playing).toBeGreaterThan(1200)
  const brief = JSON.parse(start.agent_variables.brief)
  expect(Object.keys(brief[0]).sort()).toEqual(['answer', 'question'])
  expect(start.initial_bot_message).toContain('A museum')
  const speak = (role, content) =>
    socket.send(JSON.stringify({ type: 'server.event.transcription', role, content }))
  speak('user', 'After wrapping.')
  await expect(
    page.getByText('I need a more specific question. Could you ask that another way?'),
  ).toBeVisible()
  await expect(page.getByLabel('Ask a question')).toHaveValue('After wrapping.')
  speak('user', 'Do all the wrapped')
  speak('user', 'Do all the wrapped cases fit?')
  speak('bot', brief[0].answer)
  await expect(page.locator('.bubble.mine')).toHaveText('Do all the wrapped cases fit?')
  expect(questions).toEqual(['After wrapping.', 'Do all the wrapped cases fit?'])
  await expect(page.locator('.voiceLines p').filter({ hasText: 'You ·' })).toHaveCount(2)
  await expect(page.locator('.voiceLines p').last()).toContainText(brief[0].answer)
  speak('user', 'Book a larger truck.')
  await expect(page.getByText('Confirm response')).toBeVisible()
  await expect(page.locator('.choiceOutcome')).toHaveCount(0)
  await page.getByRole('button', { name: 'End call' }).click()
  await expect
    .poll(() => page.evaluate(() => window.demoStream.getTracks()[0].readyState))
    .toBe('ended')
})

test('lab keeps the orders for revisions, separates the two scores and preserves privacy', async ({
  page,
}) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  const seen = []
  await page.route('**/api/ai/apprentice', (r) => {
    const data = r.request().postDataJSON()
    seen.push(data)
    const nums = data.fact.match(/\d+/g).map(Number)
    const action =
      data.rule.startsWith('Always') || nums[2] >= nums[3]
        ? 'Accept the order'
        : 'Request more capacity'
    return r.fulfill({ json: { choice: data.actions.indexOf(action) } })
  })
  await page.goto('/#lab')
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await click('Try a flawed rule')
  await click('Reveal four orders')
  await expect(page.locator('.labResult')).toHaveCount(0)
  const cards = page.locator('.labGrid article')
  for (let i = 0; i < 4; i++) {
    const d = (await cards.nth(i).locator('.labMetrics b').allTextContents()).map((n) => parseInt(n))
    await cards
      .nth(i)
      .locator('.labPick button')
      .nth(Number(d[1] + d[2] > d[0]))
      .click()
  }
  await click('Compare with my apprentice')
  await expect(page.locator('.labScore b')).toHaveText(['4 / 4', '2 / 4'])
  await expect(page.getByText(/Exact fit/)).toHaveCount(1)
  await click('Revise my rule')
  await page.getByLabel('Your rule').fill('private revision')
  await click('Retry these jobs')
  await click('Compare with my apprentice')
  await expect(page.locator('.labScore b')).toHaveText(['4 / 4', '4 / 4'])
  expect(
    seen
      .slice(4)
      .map((s) => s.fact)
      .sort(),
  ).toEqual(
    seen
      .slice(0, 4)
      .map((s) => s.fact)
      .sort(),
  )
  expect(await page.evaluate(() => localStorage.getItem('az:pressure'))).not.toContain(
    'private revision',
  )
  await click('New orders')
  await click('Reveal four orders')
  await expect(page.getByRole('button', { name: 'Compare with my apprentice' })).toBeDisabled()
})
test('lab can finish locally when Prism is unavailable, without scoring an apprentice', async ({
  page,
}) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#lab')
  await page.getByRole('button', { name: 'Try a flawed rule' }).click()
  await page.getByRole('button', { name: 'Reveal four orders' }).click()
  for (const b of await page.getByRole('button', { name: 'Accept the order' }).all()) await b.click()
  await page.getByRole('button', { name: 'Compare with my apprentice' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByRole('button', { name: 'Check my decisions' }).click()
  await expect(page.locator('.labScore b')).toHaveText(['2 / 4'])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})

test('every built-in workshop keeps its own illustration after filtering', async ({ page }) => {
  await page.goto('/#workshops')
  const images = page.locator('.grid .cover img')
  await expect(images).toHaveCount(14)
  const artwork = await images.evaluateAll(async (imgs) =>
    Promise.all(
      imgs.map(async (img) => {
        img.loading = 'eager'
        await img.decode()
        return img.getAttribute('src')
      }),
    ),
  )
  expect(new Set(artwork).size).toBe(14)
  const filter = page.getByLabel('Filter workshops')
  await filter.selectOption({ label: 'Logistics' })
  await expect(images).toHaveCount(1)
  await expect(images).toHaveAttribute('src', '/art/delivery.webp')
  await filter.selectOption({ label: 'Negotiation' })
  await expect(images).toHaveCount(2)
  await expect(images.first()).toHaveAttribute('src', '/art/bakery.webp')
  await expect(images.last()).toHaveAttribute('src', '/art/negotiation.webp')
})

test('review filter reflects the last solo result and keeps studio work separate', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.addInitScript(() => {
    localStorage.setItem(
      'az:history',
      JSON.stringify([
        { job: 0, variant: 'wedding', ok: false },
        { job: 0, ok: true },
        { practice: 'delivery', ok: false },
        { practice: 'delivery', ok: true, independent: true },
        { practice: 'family', ok: true, independent: false },
        { practice: 'stage', ok: true, independent: true },
      ]),
    )
    localStorage.setItem(
      'az:practices',
      JSON.stringify([
        { id: 'private', field: 'Retail', title: 'Stock check', opening: 'Count the books.' },
      ]),
    )
    localStorage.setItem(
      'az:cases',
      JSON.stringify([{ id: '123', title: 'Practice cut', opening: 'Save the trim.' }]),
    )
  })
  await page.goto('/#workshops')
  await expect(page.locator('.card[href="#work/0"]')).toContainText('Completed')
  await expect(page.locator('.card[href="#practice/family"]')).toContainText('Solved with guidance')
  await expect(page.locator('.card[href="#practice/stage"]')).toContainText('Solved unaided')
  const filter = page.getByLabel('Filter workshops')
  await filter.selectOption({ label: 'Review needed (1)' })
  await expect(page.locator('.grid .card')).toHaveCount(1)
  await expect(page.locator('.grid .card')).toHaveAttribute('href', '#practice/delivery')
  await filter.selectOption({ label: 'From your studio' })
  await expect(page.locator('.grid .card')).toHaveCount(2)
  await expect(page.locator('.card[href="#practice/private"] img')).toHaveAttribute('src', '/mark.svg')
  await expect(page.locator('.card[href="#work/0/123"]')).toContainText('Practice cut')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})

test('keyless learners progress from delivery through radio to another skill without unaided credit', async ({
  page,
}) => {
  await page.goto('/#practice/delivery')
  await page.getByLabel('Ask a question').fill('How many cases fit in the van?')
  await page.getByRole('button', { name: 'Ask', exact: true }).click()
  await expect(page.locator('.panel').first()).toContainText(/All six wrapped|Only four wrapped/)
  const six = await page.getByText(/All six wrapped/).isVisible()
  await page.getByLabel(six ? 'Choose Send the van' : 'Choose Book the larger truck').click()
  await expect(page.locator('.tryField')).toHaveAttribute('href', '#practice/radio')
  await page.goto('/#paths')
  await expect(page.locator('.studyBanner a')).toHaveAttribute('href', '#practice/radio')
  await page.locator('.studyBanner a').click()
  await page.getByRole('button', { name: 'Reveal a hint' }).click()
  await page.getByText('Ask this question').click()
  await page.getByText(/Reveal actions/).click()
  await page.getByLabel('Why this decision?').fill('I checked the spoken timing including the pauses.')
  await page.getByText('Sure', { exact: true }).click()
  const fits = await page.getByText(/take 54 seconds/).isVisible()
  await page
    .getByLabel(
      fits ? 'Choose Broadcast all three now' : 'Choose Hold the last item for the next break',
    )
    .click()
  await page.getByRole('link', { name: 'Review skill paths' }).click()
  await expect(page.locator('.studyBanner a')).toHaveAttribute('href', '#practice/classroom')
  await expect(page.locator('.studyBanner')).toContainText('0 of 4 field tests solved unaided')
  await expect(page.locator('.skillSummary b').first()).toHaveText('0 / 1')
})
