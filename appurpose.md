# 📌 appurpose.md

## App Name

Click-to-Message Ad Finder

## Purpose

To identify and extract active Click-to-Message (CTM) ads running on Meta platforms (Facebook, Instagram, WhatsApp) by any business globally, filtered by country and optional keyword. This app is used internally to surface businesses that are spending on CTM ads, useful for outbound targeting, partnership prospecting, and lead qualification.

## Who it's for

* Internal growth or partnerships teams
* Performance marketing consultants
* Anyone building productized services around CTM ads (e.g. chatbot builders, CRM taggers, retargeting specialists)

## What it does

* Accepts user input: country (mandatory), keyword (optional)
* Hits Meta Ads Library API to fetch live ads matching criteria
* Filters results to retain only ads that lead to a messaging channel (WhatsApp, Instagram DMs, or Messenger)
* Enriches each ad with:

  * Business name
  * Page category
  * Website (if available)
  * Destination link
  * CTA type
  * Platform
* Optionally captures a screenshot of each ad preview
* Bundles results into a CSV download for manual inspection or uploading into a CRM

## Why it matters

Finding businesses actively using CTM ads is non-trivial. Meta Ads Library doesn't support direct filtering by CTA types or message destinations. This tool bridges that gap by running intelligent pattern-matching and enrichment logic to surface high-intent advertisers using messaging-based performance campaigns.

## What it's not

* It does not extract leads or user data from the ads
* It does not scrape Meta in violation of their TOS; it uses public APIs and compliant scraping for screenshots
* It is not a dashboard; it outputs a downloadable CSV

## How it's used (flow)

1. Internal user selects a country and optionally types a business-type keyword (e.g., "clinic")
2. Clicks "Find Ads"
3. Server fetches and filters relevant CTM ads
4. Ads are enriched with business details and optional screenshots
5. A CSV is generated and served for download
