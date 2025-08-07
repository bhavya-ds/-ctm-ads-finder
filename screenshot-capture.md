# 🖼 screenshot-capture.md

## Purpose

Captures a visual screenshot of each CTM ad using its public ad preview URL (`ad_snapshot_url`). Useful for validation, reporting, or sales enablement.

## Input

Each ad must already include:

* `ad_snapshot_url` (e.g., `https://www.facebook.com/ads/library/?id=6051234567890`)

## Tooling

Use a headless browser like:

* Playwright (preferred)
* Puppeteer (acceptable)

## Logic

1. Launch browser instance
2. Visit the `ad_snapshot_url`
3. Wait for the page to load fully (`networkidle` or specific element)
4. Take a full-page screenshot
5. Save locally or upload to CDN
6. Attach public `screenshot_url` to ad object

## File Handling

* Store as `.png`
* Filename convention: `ad_{index}.png`
* Organize under `/screenshots` directory

## Performance Tips

* Run in batches of 3–5 in parallel
* Set timeout in case of slow loads
* Headless browser must be closed after each session to avoid leaks

## Output

Each ad object will include:

```json
{
  "screenshot_url": "https://your-host.com/screenshots/ad_3.png"
}
```

## Cursor Instructions

* Write function: `captureScreenshotsForAds(adList)`
* Use `for await...of` or throttled parallel execution
* Folder structure must include a writable `/screenshots` directory
