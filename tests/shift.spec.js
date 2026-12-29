import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const click = (page, name) => page.getByRole('button', { name, exact: true }).click()
const slide = (page, name) => page.getByRole('slider', { name }).press('ArrowRight')
test.beforeEach(async ({ page }) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: false } }))
  await page.route('**/api/ai/**', (r) => r.abort())
})
test('Cowork sample requires a click, keeps the brief available on failure and sends only the topic', async ({
  page,
}) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true, mentor: true } }))
  const requests = []
  await page.route('**/api/ai/mentor', (r) => {
    requests.push(r.request().postDataJSON())
    return requests.length === 1
      ? r.abort()
      : r.fulfill({
          json: {
            ask: 'Can I collect the order?',
            mistake: 'A rush booking will fit.',
            probe: 'How much budget remains?',
          },
        })
  })
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/#shift/printing')
  await page.getByText('Classroom review').click()
  await click(page, 'Try a sample lesson')
  await expect(page.getByText('Class discussion with Sarvam Cowork')).toBeVisible()
  expect(requests).toHaveLength(0)
  await click(page, 'Start class discussion')
  await expect(page.locator('.shiftClass [role=alert]')).toContainText('Discussion unavailable')
  await expect(page.getByText('Download teaching brief')).toBeVisible()
  await click(page, 'Start class discussion')
  await expect(page.locator('.shiftClass')).toContainText('How much budget remains?')
  expect(requests).toHaveLength(2)
  expect(requests[1]).toEqual({
    focus: 'budget',
    trade: expect.stringMatching(/^(bakery|delivery|tailoring)$/),
    lang: 'en',
  })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})
test('a print shop survives a reload and can replay an impossible rush order', async ({ page }) => {
  await page.goto('/#shift/printing')
  await click(page, 'Check earlier bookings')
  await expect(page.getByRole('button', { name: 'Commit plan' })).toBeDisabled()
  await slide(page, 'Partner batches')
  await click(page, 'Commit plan')
  await page.reload()
  await expect(page.getByText('Save the order')).toBeVisible()
  await slide(page, 'Partner batches')
  await expect(page.locator('.shiftChecks')).toContainText('₹200')
  await expect(page.locator('.shiftDesk .shiftBudgetTrack .overBudget')).toBeVisible()
  await click(page, 'Request new terms')
  await expect(page.getByText('Right to renegotiate')).toBeVisible()
  await expect(page.locator('.shiftWarning')).toContainText('advance · 2')
  await slide(page, 'Slots lost')
  await expect(page.getByText('Right to renegotiate')).toBeVisible()
  await click(page, 'Replay')
  await click(page, 'Check earlier bookings')
  await slide(page, 'Partner batches')
  await slide(page, 'Partner batches')
  await click(page, 'Commit plan')
  await click(page, 'Submit recovery')
  await expect(page.getByText('Promise kept', { exact: true })).toBeVisible()
  await expect(page.getByText('Previous attempt', { exact: false })).toBeVisible()
  await expect(page.locator('.shiftBudgetComparison .shiftBudgetTrack span').first()).toHaveCSS(
    'width',
    /px$/,
  )
  expect(
    await page
      .locator('.shiftBudgetComparison .shiftBudgetTrack span')
      .evaluateAll((bars) => bars.map((bar) => bar.style.width)),
  ).toEqual(['50%', '100%'])
  await page.goto('/#progress')
  await page.getByText(/Shift receipts/).click()
  await expect(page.locator('a[href^="#shift/report/"]')).toHaveCount(2)
  await page.locator('a[href^="#shift/report/"]').last().click()
  await expect(page.getByText('Right to renegotiate')).toBeVisible()
})
test('creator corrects an incomplete interview and only approved data can leave the studio', async ({
  page,
}) => {
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true } }))
  await page.route('**/api/ai/shift', (r) =>
    r.fulfill({ json: { evidence: { quantity: { value: 200, quote: '200 buns' } } } }),
  )
  await page.goto('/#shift/create')
  await click(page, 'Use sample story')
  await click(page, 'Extract with Sarvam')
  await expect(page.getByText('How many items fit in one batch or trip?')).toBeVisible()
  await expect(page.getByLabel('Units per batch')).toHaveValue('')
  await expect(page.getByRole('checkbox')).toBeDisabled()
  const fields = page.locator('input[type="number"]')
  for (const [i, n] of [200, 40, 6, 1, 1, 300, 500].entries()) await fields.nth(i).fill(String(n))
  await page.getByRole('checkbox').check()
  await fields.last().fill('600')
  await expect(page.getByRole('button', { name: 'Save and play' })).toBeDisabled()
  await page.getByRole('checkbox').check()
  await click(page, 'Save and play')
  await expect(page.locator('.shiftDesk')).toBeVisible()
  const saved = await page.evaluate(() => localStorage.getItem('az:shifts'))
  expect(saved).toContain('"budget":600')
  expect(saved).not.toContain('200 buns')
})
test('a custom shift runs without network, changes language and returns reviewable decisions', async ({
  page,
  browser,
}, info) => {
  await page.goto('/#shift/create')
  await click(page, 'Bakery')
  const title = 'अभ्यास </script> & 42'
  await page.getByLabel('Case title').fill(title)
  await page.getByRole('checkbox').check()
  await click(page, 'Save and play')
  await page.getByText('Classroom review').click()
  const download = page.waitForEvent('download')
  await click(page, 'Download offline case')
  const file = info.outputPath('exercise.html')
  await (await download).saveAs(file)
  const offline = await browser.newPage({ viewport: { width: 360, height: 800 } })
  const errors = []
  offline.on('pageerror', (e) => errors.push(e.message))
  offline.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  await offline.context().setOffline(true)
  await offline.goto(pathToFileURL(file).href)
  await expect(offline.locator('h1')).toHaveText(title)
  await click(offline, 'Check earlier bookings')
  await click(offline, 'Commit plan')
  await offline.locator('select').selectOption('hi')
  await expect(offline.locator('h2')).not.toHaveText('Save the order')
  await offline.locator('select').selectOption('en')
  await slide(offline, 'Later batches')
  await click(offline, 'Submit recovery')
  await expect(offline.getByText('Promise kept', { exact: true })).toBeVisible()
  expect(await offline.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  const result = offline.waitForEvent('download')
  await click(offline, 'Download decisions')
  const path = info.outputPath('decisions.json')
  await (await result).saveAs(path)
  const data = JSON.parse(readFileSync(path))
  expect(Object.keys(data).sort()).toEqual(['checked', 'decline', 'first', 'id', 'job', 'plan'])
  await click(offline, 'Try two new orders')
  const cards = offline.locator('.transferCard')
  for (const i of [0, 1]) {
    const values = await cards.nth(i).locator('dd').allTextContents()
    const [quantity, size, slots, booked, later, fee, budget] = values.map(Number)
    const need = Math.ceil(quantity / size) - (slots - booked - 1) - later
    await cards
      .nth(i)
      .locator('select')
      .selectOption(String(need * fee > budget ? -1 : need))
  }
  await offline.locator('.shiftNav select').selectOption('hi')
  expect(await offline.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  await offline.locator('.shiftNav select').selectOption('en')
  await click(offline, 'Check both orders')
  await expect(offline.locator('.shiftTransfer [role=status]')).toContainText('2 / 2')
  const paired = offline.waitForEvent('download')
  await click(offline, 'Save both results')
  const pairedPath = info.outputPath('both.json')
  await (await paired).saveAs(pairedPath)
  await offline.close()
  expect(errors).toEqual([])
  const files = [data, data, { ...data, grade: 1 }].map((x, i) => ({
    name: i + '.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(x)),
  }))
  await page.getByLabel('Open returned decisions').setInputFiles(files)
  await expect(page.locator('.shiftClass tbody tr')).toHaveCount(1)
  await expect(page.locator('.shiftClass tbody')).toContainText('Promise kept')
  await expect(page.locator('.shiftClass [role=status]')).toContainText('· 2')
  await page.getByLabel('Open returned decisions').setInputFiles(pairedPath)
  await expect(page.locator('.shiftClass tbody')).toContainText('2/2')
  await expect(page.locator('.shiftClass tbody tr')).toHaveCount(1)
  await expect(page.locator('.shiftClass')).toContainText('Both orders correct without hints · 1 / 1')
  const review = page.locator('.shiftClass')
  await expect(review).toContainText('missed at least one new order · 0 / 1')
  await page.setViewportSize({ width: 360, height: 800 })
  const brief = page.waitForEvent('download')
  await click(page, 'Download teaching brief')
  const text = readFileSync(await (await brief).path(), 'utf8')
  expect(text).toContain('Teacher answer key')
  expect(text).not.toContain(data.id)
  expect(text).not.toContain(title)
  const report = page.waitForEvent('download')
  await click(page, 'Download classroom report')
  const csv = readFileSync(await (await report).path(), 'utf8')
  expect(csv).toContain('"Attempts",1')
  expect(csv).toContain('"Both orders correct without hints",1')
  expect(csv).not.toContain(data.id)
  expect(csv).not.toContain(title)
  await review.getByRole('button', { name: 'Try two new orders' }).click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  const choices = review.locator('select')
  await choices.nth(0).selectOption('0')
  await choices.nth(1).selectOption('0')
  await review.getByRole('button', { name: 'Check both orders' }).click()
  await expect(review).toContainText('Guided practice · 0 / 2')
  await expect(review.locator('tbody tr')).toHaveCount(1)
  await expect(review).toContainText('Both orders correct without hints · 1 / 1')
  await review.getByRole('button', { name: 'New orders', exact: true }).click()
  await expect(review.locator('.transferCard')).toHaveCount(0)
  await click(page, 'Clear review')
  await expect(review).not.toContainText('What to practise next')
})

test('offline voice notes play in three languages and use the simulator fee without changing the plan', async ({
  page,
}) => {
  const errors = []
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  await page.context().setOffline(true)
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto(pathToFileURL('docs/Shift.html').href)
  const note = page.locator('.rushNote')
  await note.locator('summary').click()
  const tracks = new Set()
  for (const lang of ['hi', 'kn', 'ta', 'en']) {
    await page.locator('select').selectOption(lang)
    const id = await note.locator('audio').evaluate(async (player) => {
      await player.play()
      player.pause()
      const data = Uint8Array.from(atob(player.src.split(',')[1]), (c) => c.charCodeAt(0))
      return { duration: player.duration, data: Array.from(data.slice(15000, 15032)) }
    })
    expect(id.duration).toBeGreaterThan(7)
    tracks.add(id.data.join())
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  }
  expect(tracks.size).toBe(3)
  await click(page, 'The customer will wait')
  await expect(note.getByRole('status')).toContainText('Listen again')
  await click(page, 'The rush price stays the same')
  await expect(note.getByRole('status')).toContainText('₹200 → Rush booking · ₹400')
  await expect(page.getByRole('slider').first()).toHaveValue('0')
  expect(errors).toEqual([])
})

test('the README exercise opens in all eleven languages and preserves the first promise offline', async ({
  page,
}) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  await page.context().setOffline(true)
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto(pathToFileURL('docs/Shift.html').href)
  await expect(page.locator('h1')).toHaveText('The concert posters')
  await click(page, 'Check earlier bookings')
  await slide(page, 'Partner batches')
  await click(page, 'Commit plan')
  for (const lang of ['hi', 'kn', 'ta', 'te', 'ml', 'mr', 'bn', 'gu', 'pa', 'od', 'en']) {
    await page.locator('select').selectOption(lang)
    const dict = lang === 'en' ? {} : JSON.parse(readFileSync('src/i18n/messages/' + lang + '.json'))
    await expect(page.locator('h2')).toHaveText(dict['Save the order'] || 'Save the order')
    await expect(page.locator('input[type=range]').first()).toHaveValue('1')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toEqual(360)
  }
  expect(errors).toEqual([])
})

test('a fresh trade keeps both answers hidden until submitted and persists a separate result', async ({
  page,
}) => {
  const topics = []
  await page.route('**/api/status', (r) => r.fulfill({ json: { live: true, mentor: true } }))
  await page.route('**/api/ai/mentor', (r) => {
    topics.push(r.request().postDataJSON())
    return r.fulfill({
      json: {
        ask: 'When can I collect it?',
        mistake: 'All slots are free.',
        probe: 'What did you already promise?',
      },
    })
  })
  await page.setViewportSize({ width: 360, height: 760 })
  await page.goto('/#shift/printing')
  await click(page, 'Check earlier bookings')
  await slide(page, 'Partner batches')
  await slide(page, 'Partner batches')
  await click(page, 'Commit plan')
  await click(page, 'Submit recovery')
  await click(page, 'Try two new orders')
  const transfer = page.locator('.shiftTransfer')
  const answers = transfer.locator('select')
  await answers.nth(0).selectOption('0')
  await expect(page.getByText('Review with Sarvam Cowork')).toHaveCount(0)
  await expect(transfer.getByText('Review needed')).toHaveCount(0)
  await expect(transfer.getByRole('button', { name: 'Check both orders' })).toBeDisabled()
  await answers.nth(1).selectOption('0')
  await click(page, 'Check both orders')
  await expect(transfer.getByRole('status')).toContainText('0 / 2')
  expect(topics).toHaveLength(0)
  await click(page, 'Coach me on this decision')
  await expect(page.locator('.shiftMentor')).toContainText('What did you already promise?')
  expect(topics).toEqual([
    {
      lang: 'en',
      trade: expect.stringMatching(/^(bakery|delivery|tailoring)$/),
      focus: expect.stringMatching(/^(capacity|budget)$/),
    },
  ])
  await expect(transfer.locator('select')).toHaveCount(0)
  await expect(page.getByText('Promise kept', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  await page.goto('/#progress')
  await page.reload()
  await page.getByText(/Shift receipts/).click()
  const receipt = page.locator('a[href^="#shift/report/"]').first()
  await expect(receipt).toContainText('0/2')
  await receipt.click()
  await expect(transfer.getByRole('status')).toContainText('0 / 2')
})
