# Static site scraper starter

This project generates static files in `dist/`.

1. Push these files to a GitHub repository.
2. Add the repository secret `SCRAPE_SOURCE_URL` with a public HTTP(S) URL you are authorized to retrieve.
3. Run **Actions → Update static site → Run workflow**, or wait for the daily schedule.

Without that secret, the script safely creates a local placeholder page. Review the target site's terms, robots.txt, and applicable law before configuring a source. Import the repository into Vercel to serve `dist/`.
