# 🧯 rate-limit-handling.md

## Purpose

Meta APIs have request limits. This layer ensures the app doesn't break or get blocked during heavy usage.

## Meta Rate Limits (Typical)

* Ads Library: \~200 requests/hour/token (not officially published)
* Page Info API: limited per token
* Bursts of concurrent calls can get throttled or blocked temporarily

## Protection Strategies

### 1. Token Rotation (Manual for now)

* Use `.env` to switch between multiple tokens
* Example: `META_TOKEN_1`, `META_TOKEN_2`, etc.
* Rotate on each batch or when quota hits

### 2. Throttling API Calls

* Use batch logic (e.g. 5 parallel requests at a time)
* Implement delay between each batch
* Cursor should default to sequential fallback if batch fails

### 3. Retry Failed Requests

* Wrap API calls in a retry function
* Retry on 429 or 5xx errors with exponential backoff (e.g. 1s, 2s, 4s)

### 4. Error Visibility

* Log any failed calls with ad ID or page ID context
* Mark ad objects with `error: true` if enrichment failed

### 5. Emergency Exit

* Set a max cap (e.g. 300 ads) to avoid long loops during `paging.next`
* Fail gracefully with message: "Quota hit. Try again in 30 mins."

## Cursor Instructions

* Add retry wrapper utility: `withRetry(fn)`
* Build queue-based processor for enrichment and screenshot capture
* Expose a `.env` flag to disable screenshot step if quota is tight

## Future Enhancement

* Add Redis or in-memory cache to avoid reprocessing same `page_id`
* Alert when nearing rate limit threshold
