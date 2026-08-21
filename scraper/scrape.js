/* Safe static-site scraper starter. */
const fs = require('node:fs/promises');
const path = require('node:path');

const outputDir = path.resolve(__dirname, '..', 'dist');
const sourceUrl = process.env.SCRAPE_SOURCE_URL;

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

async function getContent() {
  if (!sourceUrl) {
    return {
      title: 'Static scraper starter',
      body: 'Configure the SCRAPE_SOURCE_URL repository secret to fetch an authorized public source.',
      source: 'local placeholder',
    };
  }
  const url = new URL(sourceUrl);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('SCRAPE_SOURCE_URL must use http or https.');
  const response = await fetch(url, {
    headers: { 'user-agent': 'static-site-scraper-starter/1.0' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Source request failed: ${response.status} ${response.statusText}`);
  return { title: `Snapshot of ${url.hostname}`, body: (await response.text()).slice(0, 50_000), source: url.origin };
}

async function main() {
  const content = await getContent();
  const generatedAt = new Date().toISOString();
  await fs.mkdir(outputDir, { recursive: true });
  const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(content.title)}</title></head>
<body><main><h1>${escapeHtml(content.title)}</h1><p>Generated: ${escapeHtml(generatedAt)}</p><p>Source: ${escapeHtml(content.source)}</p><pre>${escapeHtml(content.body)}</pre></main></body></html>\n`;
  await fs.writeFile(path.join(outputDir, 'index.html'), page);
  await fs.writeFile(path.join(outputDir, 'data.json'), `${JSON.stringify({ ...content, generatedAt }, null, 2)}\n`);
  console.log(`Wrote static output to ${outputDir}`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
