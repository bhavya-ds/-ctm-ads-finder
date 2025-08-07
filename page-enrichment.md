# 🏷️ page-enrichment.md

## Purpose

After filtering CTM ads, this component enriches each ad with business metadata by querying the Facebook Page linked to the ad via its `page_id`.

## API Used

```
GET https://graph.facebook.com/{page_id}
```

## Required Query Parameters

| Field    | Description                 |
| -------- | --------------------------- |
| name     | Page display name           |
| category | Page business category      |
| website  | Business website (optional) |
| location | Address (if available)      |

### Sample Query

```
GET https://graph.facebook.com/1034567890?
  fields=name,category,website,location&
  access_token=YOUR_META_TOKEN
```

## Logic

1. Take the filtered list of ads
2. For each ad, extract `page_id`
3. Call the Page API
4. Merge `name`, `category`, `website` into the ad object

## Rate Limit Note

* Meta enforces rate limits on page lookups
* Implement a delay or chunked concurrency if processing large volumes

## Output

* Returns updated list of ads, each now containing page metadata
* These are passed to screenshot capture (if enabled) or directly to export logic

## Cursor Instructions

* Function name: `enrichAdsWithPageInfo(adList)`
* Use `Promise.allSettled()` or `for await...of` to avoid rate limit crashes
* Meta token must be loaded from `.env`
