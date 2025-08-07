# 📦 csv-export.md

## Purpose

Converts the final list of enriched CTM ad objects into a well-structured CSV file and serves it to the user for download.

## Input

Each ad object should include:

* `page_name`
* `page_category`
* `website`
* `country`
* `platform`
* `call_to_action_type`
* `destination_link`
* `ad_text`
* `ad_snapshot_url`
* `screenshot_url` (optional)

## Output Fields (CSV Columns)

| Field                  | Description                       |
| ---------------------- | --------------------------------- |
| page\_name             | Business name on Facebook         |
| page\_category         | Meta’s category for the Page      |
| website                | Business website if available     |
| country                | Country targeted in the ad        |
| platform               | facebook / instagram              |
| call\_to\_action\_type | CTA type field from Meta          |
| destination\_link      | WhatsApp / Messenger / IG DM link |
| ad\_text               | Main ad copy body                 |
| ad\_snapshot\_url      | Meta-hosted ad preview URL        |
| screenshot\_url        | Hosted screenshot (optional)      |

## Flow

1. Collect all enriched ad objects
2. Convert to CSV format using a CSV parser
3. Write to `exports/ctm_ads.csv`
4. Respond with file download or link

## Cursor Instructions

* Write function: `exportAdsToCsv(adList)`
* Store file under `/exports` directory
* Ensure proper escaping of quotes and line breaks in ad text
* Support UTF-8 encoding
* Set appropriate headers if responding via HTTP:

  ```
  Content-Disposition: attachment; filename=ctm_ads.csv
  Content-Type: text/csv
  ```
