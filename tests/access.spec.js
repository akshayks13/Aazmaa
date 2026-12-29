import { test, expect } from '@playwright/test'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'

test('public practice is open, private tools need an invite and sign-out revokes access', async ({
  page,
}) => {
  const probe = createServer()
  probe.listen(0, '127.0.0.1')
  await once(probe, 'listening')
  const port = String(probe.address().port)
  await new Promise((resolve) => probe.close(resolve))
  const invite = 'sample-invite-never-use-in-production'
  const server = spawn(process.execPath, ['--import', 'tsx', 'server/index.ts', '--production'], {
    env: {
      ...process.env,
      RENDER: '',
      HOST: '127.0.0.1',
      PORT: port,
      AAZMAA_INVITES: invite,
      SARVAM_API_KEY: 'fake',
    },
  })
  const url = 'http://127.0.0.1:' + port
  try {
    await once(server.stdout, 'data')
    await page.goto(url + '/#workshops')
    const unlock = page.locator('main').getByRole('button', { name: 'Unlock live features' })
    await expect(unlock).toBeVisible()
    const ai = () => page.request.post(url + '/api/ai/shift', { data: {} })
    const denied = 'Enter a valid invite code for live access.'
    expect((await (await ai()).json()).error).toBe(denied)
    expect(
      (
        await (
          await page.request.get(url + '/api/samvaad/test', { headers: { 'X-Aazmaa-Call': 'start' } })
        ).json()
      ).error,
    ).toBe(denied)
    await unlock.click()
    const modal = page.getByRole('dialog')
    const enter = modal.getByRole('button', { name: 'Unlock live features' })
    await modal.getByLabel('Invite code').fill('invalid')
    await enter.click()
    await expect(modal.getByRole('alert')).toContainText('Check your invite')
    await modal.getByLabel('Invite code').fill(invite)
    await enter.click()
    await expect(page.getByText('Live customer practice')).toBeVisible()
    await page.reload()
    await expect(page.getByText('Live customer practice')).toBeVisible()
    expect(await page.evaluate(() => document.cookie)).not.toContain('az_visit')
    await page.locator('footer').getByText('End live access').click()
    await modal.getByRole('button', { name: 'End live access' }).click()
    await expect(unlock).toBeVisible()
    expect((await (await ai()).json()).error).toBe(denied)
  } finally {
    server.kill()
  }
})
