# 🌍 meta-api.md

## Purpose

Handles all interactions with the Meta Ads Library API. Responsible for fetching ads based on the user’s selected country and optional keyword.

## Endpoint Used

```
GET https://graph.facebook.com/v19.0/ads_archive
```

## Required Parameters

| Param                  | Type    | Description                            |
| ---------------------- | ------- | -------------------------------------- |
| access\_token          | string  | Meta app token                         |
| ad\_reached\_countries | array   | One or more 2-letter ISO country codes |
| ad\_type               | string  | Must be "POLITICAL\_AND\_ISSUE\_ADS"   |
| search\_terms          | string  | Optional keyword (e.g., "clinic")      |
| limit                  | integer | Number of ads per call (max 100)       |

## Pagination Logic

* Meta returns a `paging.next` URL in the response if more ads are available
* Cursor must implement a loop to keep requesting `paging.next` until either:

  * A max ad count is reached (e.g., 500)
  * There is no next page

## Response Fields of Interest

| Field                  | Purpose                        |
| ---------------------- | ------------------------------ |
| ad\_creative\_body     | Ad text                        |
| call\_to\_action\_type | CTA string (to detect CTM)     |
| ad\_snapshot\_url      | Link to Meta-hosted ad preview |
| page\_id               | ID used for enrichment         |

## Output

* Raw array of ad objects
* Each object must be passed to filtering layer next

## Cursor Instructions

* Write a reusable function like `fetchAdsFromMeta(country, keyword)`
* Use a loop to handle pagination using `paging.next`
* Return flattened array of ads to caller

## Notes

* Even if search term is blank, pass `search_terms=*`
* Handle API errors, especially expired tokens or malformed requests
* Token must come from `.env`
