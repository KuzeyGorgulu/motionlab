import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { ONBOARDING_PREFERENCE_KEY } from '../src/product/preferences'

const origin = 'https://motionlab.qzeybei.com'
const locales = [
  ['en', '/', 'Turn ordinary videos', 'Language', 'Open MotionLab'],
  ['it', '/it', 'Trasforma i tuoi video', 'Lingua', 'Apri MotionLab'],
  ['tr', '/tr', 'Videolarınızla fizik', 'Dil', 'MotionLab’i aç'],
] as const

async function verifyWidths(page: Page) {
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: width === 1024 ? 720 : 900 })
    await expect.poll(() => page.evaluate(() => {
      const overflow = Array.from(document.querySelectorAll<HTMLElement>(
        'button, .app-header, .landing-header, .workspace-bar, .analysis-controls, .inspector, dialog[open]',
      )).filter(element => element.clientWidth > 0 && element.scrollWidth > element.clientWidth + 1)
      return [
        document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ...overflow.map(element => element.className || element.tagName),
      ]
    }), { message: 'Overflow at ' + width }).toEqual([0])
  }
}

test('public documents have static localized content and reciprocal discovery links', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text()
  expect(sitemap).not.toContain('/app')
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: ' + origin + '/sitemap.xml')
  for (const [language, path, heading] of locales) {
    const html = await (await request.get(path)).text()
    expect(html).toContain('<html lang="' + language + '">')
    expect(html).toContain('<h1 id="landing-title">' + heading)
    expect(html).toContain('rel="canonical" href="' + origin + path + '"')
    expect(html).toContain('property="og:url" content="' + origin + path + '"')
    expect(html).toContain('hreflang="x-default"')
    for (const [other, url] of locales) {
      expect(html).toContain('hreflang="' + other + '" href="' + origin + url + '"')
    }
    expect(sitemap).toContain('<loc>' + origin + path + '</loc>')
  }
  expect(await (await request.get('/app/')).text()).toContain('noindex,follow')
})

for (const [language, path, heading, label, open] of locales) {
  test(language + ' public page hydrates and opens a responsive workspace', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text())
    })
    await page.goto(path)
    await expect(page.getByRole('heading', { name: new RegExp(heading) })).toBeVisible()
    await expect(page.getByRole('combobox', { name: label })).toHaveValue(language)
    await verifyWidths(page)
    await page.getByRole('link', { name: open }).first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', language)
    await verifyWidths(page)
    await page.keyboard.press('Escape')
    await page.locator('.empty-workspace__actions button').last().click()
    await expect(page.locator('.kinematics-graph__plot svg')).toBeVisible()
    await page.locator('.analysis-control-group button').nth(1).click()
    await page.locator('.analysis-control-group--model button').nth(1).click()
    await verifyWidths(page)
    await page.locator('.workspace-view-switcher button').last().click()
    await expect(page.locator('.report-document')).toBeVisible()
    await verifyWidths(page)
    expect(errors).toEqual([])
  })
}

test.describe('automatic and explicit preferences', () => {
  test.use({ locale: 'it-IT' })

  test('hydrates first, preserves URL fields and remembers a manual override', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('/?from=class#capabilities')
    await expect(page).toHaveURL(/\/it\?from=class#capabilities$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'it')
    expect(await page.evaluate(() => localStorage.length)).toBe(0)
    await page.getByLabel('Lingua', { exact: true }).selectOption('tr')
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', origin + '/tr')
    await page.goto('/app')
    await expect(page.getByRole('dialog')).toContainText('MotionLab’e hoş geldiniz')
    await page.getByRole('dialog').getByLabel('Dil').selectOption('en')
    await expect(page.getByRole('dialog')).toContainText('Welcome to MotionLab')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    expect(errors).toEqual([])
  })
})

test('unsupported languages and blocked storage allow an in-memory choice', async ({ browser }) => {
  const page = await browser.newPage({ locale: 'fr-FR' })
  try {
    await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
      get() { throw new Error('Storage blocked') },
    }))
    await page.goto('/app')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toContainText('Welcome to MotionLab')
    await dialog.getByLabel('Language').selectOption('it')
    await expect(dialog).toContainText('Benvenuto in MotionLab')
  } finally {
    await page.close()
  }
})

test('language changes preserve the active media, numerical controls, fit, and raw data', async ({ page }) => {
  await page.addInitScript(key => localStorage.setItem(key, 'true'), ONBOARDING_PREFERENCE_KEY)
  const analyticsRequests: string[] = []
  page.on('request', request => {
    if (/analytics|insights/.test(request.url()) || request.method() !== 'GET') analyticsRequests.push(request.url())
  })
  await page.goto('/app')
  await page.getByText('Try sample').click()
  const video = page.locator('.video-stage video')
  await expect(video).toBeVisible()
  const url = await video.getAttribute('src')
  await page.getByLabel('Play video', { exact: true }).click()
  await expect.poll(() => video.evaluate((node: HTMLVideoElement) => node.currentTime)).toBeGreaterThan(0.25)
  await page.getByLabel('Pause video', { exact: true }).click()
  const pausedAt = await video.evaluate((node: HTMLVideoElement) => node.currentTime)
  await page.getByRole('button', { name: 'Constant velocity', exact: true }).click()
  await page.getByRole('button', { name: 'Residuals', exact: true }).click()
  const fit = page.getByTestId('fit-max-residual').locator('dd')
  const before = await fit.innerText()
  const distance = page.locator('#calibration-panel input')
  await distance.fill('2.75')
  await page.getByLabel('New track name').fill('Speed')
  const selector = page.locator('.app-header select')
  await selector.selectOption('it')
  await expect(page.locator('.analysis-dock')).toContainText('9 campioni validi')
  await expect(page.locator('.kinematics-graph svg')).toContainText('Tempo (s)')
  await expect(page.getByLabel('Nome nuova traccia')).toHaveValue('Speed')
  await expect(distance).toHaveValue('2.75')
  await selector.selectOption('tr')
  await expect(page.locator('.analysis-dock')).toContainText('9 geçerli örnek')
  await expect(page.locator('.kinematics-graph svg')).toContainText('Zaman (s)')
  await expect(fit).toHaveText(before)
  await expect(video).toHaveAttribute('src', url!)
  expect(await video.evaluate((node: HTMLVideoElement) => node.currentTime)).toBe(pausedAt)
  await page.getByText('Uzaklığı / birimi güncelle').click()
  await expect(page.locator('.calibration-summary')).toContainText('0.0275 m/px')
  await page.getByText('Dışa aktar', { exact: true }).click()
  const download = page.waitForEvent('download')
  await page.getByText('CSV verileri').click()
  const csv = await readFile(await (await download).path(), 'utf8')
  expect(csv).toContain('position_unit')
  expect(csv).toContain('Constant-speed marker')
  expect(csv).toContain('m/s²')
  expect(analyticsRequests).toEqual([])
})

test('the assisted tracker preserves its seed and reviewed suggestions across languages', async ({ page }) => {
  await page.addInitScript(key => localStorage.setItem(key, 'true'), ONBOARDING_PREFERENCE_KEY)
  await page.goto('/app')
  await page.getByText('Try sample').click()
  // Recorder-produced WebM can report Infinity until the browser reaches the end.
  await page.getByLabel('Playback speed').selectOption('2')
  await page.getByLabel('Play video', { exact: true }).click()
  await expect(page.locator('.video-stage video')).toHaveJSProperty('ended', true)
  await page.locator('.track-samples button').first().click()
  await page.locator('.assisted-tracking summary').click()
  await page.getByText('Seed current point', { exact: true }).click()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  const assist = page.locator('.assisted-tracking')
  await expect(assist).toContainText('Ready to start')
  await page.locator('.app-header select').selectOption('it')
  await assist.getByRole('button', { name: 'Avvia', exact: true }).click()
  await expect(assist.getByRole('button', { name: /Accetta proposte/ })).toBeEnabled()
  await page.locator('.app-header select').selectOption('tr')
  const accept = assist.getByRole('button', { name: /Önerileri kabul et/ })
  const count = Number((await accept.innerText()).match(/\d+/)?.[0])
  expect(count).toBeGreaterThan(0)
  await accept.click()
  await expect(page.locator('.track-samples__heading span')).toHaveText(String(9 + count))
  await page.getByText('İz değişikliğini geri al').click()
  await expect(page.locator('.track-samples__heading span')).toHaveText('9')
})
