import { join } from 'node:path'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { createServer } from 'vite'

const projectRoot = fileURLToPath(new URL('../', import.meta.url))
const assetsDirectory = fileURLToPath(new URL('../dist/assets/', import.meta.url))
const landingHtmlPath = fileURLToPath(new URL('../dist/index.html', import.meta.url))
const appHtmlPath = fileURLToPath(new URL('../dist/app/index.html', import.meta.url))
const rootPlaceholder = '<div id="root"></div>'
const requiredCrawlerText = [
  'MotionLab',
  'Turn ordinary videos into measurable physics experiments.',
  'MotionLab is a local-first browser tool for turning ordinary videos into measurable physics experiments.',
  'video motion analysis',
  'physics',
  'kinematics',
  'manual tracking',
  'assisted tracking',
  'spatial calibration',
  'position',
  'velocity',
  'acceleration',
  'motion model fitting',
  'residual analysis',
  'local-first',
  'no uploads',
  'no account required',
  'open source',
]

const assetFiles = await readdir(assetsDirectory)
const assistedTrackingDemo = assetFiles.find(
  (fileName) => fileName.startsWith('assisted-tracking-demo-') && fileName.endsWith('.gif'),
)

if (assistedTrackingDemo === undefined) {
  throw new Error(`Could not find the built Assisted Tracking demo in ${assetsDirectory}.`)
}

const vite = await createServer({
  root: projectRoot,
  appType: 'custom',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true },
})

const landingTemplate = await readFile(landingHtmlPath, 'utf8')
const appHtml = await readFile(appHtmlPath, 'utf8')
if (!landingTemplate.includes(rootPlaceholder) || !appHtml.includes(rootPlaceholder)) {
  throw new Error('Missing React root in built HTML')
}
if (appHtml.includes('Turn ordinary videos into measurable physics experiments.')) {
  throw new Error('The built /app entry unexpectedly contains the landing-page fallback.')
}

function escapeAttribute(text) {
  return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
}

function documentHtml(template, language, page, links) {
  const tags = [
    `<title>${escapeAttribute(page.title)}</title>`,
    `<meta name="description" content="${escapeAttribute(page.description)}" />`,
    `<link rel="canonical" href="${page.canonical}" />`,
    ...Object.entries(page.openGraph).map(([key, content]) =>
      `<meta property="og:${key}" content="${escapeAttribute(content)}" />`),
    ...links,
  ]
  return template
    .replace('<html lang="en">', `<html lang="${language}">`)
    .replace(/<meta\s+name="description"[^>]*>\s*/, '')
    .replace(/<title>.*?<\/title>/, () => tags.join('\n    '))
}

try {
  const { renderLandingPage, metadata, supportedLanguages, languages, origin } =
    await vite.ssrLoadModule('/src/entry-server.tsx')
  const urls = supportedLanguages.map(language => origin + languages[language].path)
  const links = supportedLanguages.map((language, index) =>
    `<link rel="alternate" hreflang="${language}" href="${urls[index]}" />`)
  links.push(`<link rel="alternate" hreflang="x-default" href="${origin}/" />`)

  for (const language of supportedLanguages) {
    const markup = renderLandingPage(`/assets/${assistedTrackingDemo}`, language)
    const page = metadata(language, 'landing')
    const html = documentHtml(landingTemplate, language, page, links)
      .replace(rootPlaceholder, () => `<div id="root">${markup}</div>`)
    const required = language === 'en' ? requiredCrawlerText : [page.description, '<h1 id="landing-title">']
    for (const text of required) {
      if (!html.toLowerCase().includes(text.toLowerCase())) {
        throw new Error(`Missing crawler text for ${language}: ${text}`)
      }
    }
    const directory = join(projectRoot, 'dist', languages[language].path)
    await mkdir(directory, { recursive: true })
    await writeFile(join(directory, 'index.html'), html)
  }

  await writeFile(appHtmlPath, documentHtml(appHtml, 'en', metadata('en', 'app'), [
    '<meta name="robots" content="noindex,follow" />',
  ]))
  await writeFile(join(projectRoot, 'dist', 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`)
  await writeFile(join(projectRoot, 'dist', 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`)
  console.log('Prerendered', urls, 'and verified the separate /app entry.')
} finally {
  await vite.close()
}
