# 🌐 api-route.md

## Purpose

The API route `/find-ctm-ads` is the main entry point for backend processing. It receives input from the frontend and triggers the end-to-end logic: Meta API calls, filtering, enrichment, and CSV output.

## Route Type

* POST
* Path: `/find-ctm-ads`

## Expected Input Payload

```json
{
  "country": "US",
  "keyword": "clinic" // optional
}
```

## What It Does

1. Validates input: ensures `country` exists
2. Calls main controller function `findClickToMessageAds(country, keyword)`
3. Waits for response
4. Sends back either:

   * Raw JSON (if previewing results)
   * CSV file as download (if exporting)

## Error Handling

* If `country` is missing → respond with 400
* If Meta API fails → respond with 502 or custom error
* If no CTM ads found → return empty array or no-results message

## Cursor Instructions

* Use basic server framework (Express or similar)
* Keep the logic lean: all business logic should be abstracted to a controller file
* Use environment variables to store Meta token (don’t hardcode in route)

## Future Enhancements

* Add request logging
* Add basic auth middleware if public endpoint is exposed
* Add caching to reduce redundant calls for same query in short window
