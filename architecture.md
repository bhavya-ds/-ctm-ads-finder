# 🧱 architecture.md

## Overview

This app has a simple backend-heavy architecture built for scraping structured data from Meta's Ads Library API, filtering and enriching it, and outputting a CSV. It is meant to be run from a single-page internal tool with minimal UI.

---

## 🔌 Input Layer

**Component:** UI Form

* Accepts `country` (dropdown)
* Accepts `keyword` (optional text input)
* Has a submit button labeled "Find Ads"
* Sends data via POST to backend route `/find-ctm-ads`

---

## 🧠 Backend Logic Layer

**Component:** API Route `/find-ctm-ads`

* Entry point that receives POST body: `{ country, keyword }`
* Calls main controller function `findClickToMessageAds()`
* Responsible for orchestrating API calls, filtering, enrichment, and CSV output

---

## 🌍 External Data Layer

**Component:** Meta Ads Library API

* Used to fetch ads in real time from Facebook/Instagram/WhatsApp
* Requires access token
* Parameters:

  * `search_terms` (optional keyword)
  * `ad_reached_countries`
  * `ad_type = POLITICAL_AND_ISSUE_ADS` (required even though irrelevant)
* Response is paginated; needs loop with `paging.next`

---

## 🧼 Filtering Layer

**Component:** CTM Ad Filter

* Iterates through all ads fetched from Meta
* Keeps only ads where:

  * `call_to_action_type` matches "SEND\_WHATSAPP\_MESSAGE", "MESSAGE\_PAGE", or "MESSAGE\_INSTAGRAM"
  * OR any of the ad fields contain links like `wa.me`, `m.me`, `ig.me/messages`

---

## 🏷️ Enrichment Layer

**Component:** Page Info Lookup

* For each remaining ad, uses `page_id` to fetch:

  * Page name
  * Page category
  * Page website (if available)
* Optional: apply fallback keyword detection based on `page_category`

---

## 🖼 Screenshot Capture Layer (Optional)

**Component:** Headless browser screenshot

* Uses `ad_snapshot_url` to visually render each ad in a browser
* Takes screenshot and stores locally or on a CDN
* Attaches `screenshot_url` to each ad object

---

## 📦 Output Construction Layer

**Component:** CSV Formatter

* Final output structure includes:

  * Page name, category, website
  * Country, platform
  * CTA type, destination link, ad text
  * Meta snapshot URL
  * Screenshot URL (optional)
* Compiled into a CSV and made available for download

---

## 🔐 Token Management Layer

**Component:** .env-based Token Use

* Uses Meta API token stored in `.env`
* Token is attached to all API calls
* Does not include token rotation (assumed manual for now)

---

## 🧯 Error + Rate Limit Protection Layer

**Component:** Retry + Throttle

* Detects failed API calls or rate limits
* Can retry failed pages with delay
* Can throttle outbound requests for page enrichment or screenshots
