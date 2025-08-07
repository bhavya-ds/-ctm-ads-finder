# 🧠 logic.md

## Problem

Meta’s Ads Library does not let you filter for ads that explicitly lead to WhatsApp, Instagram DMs, or Messenger. There’s no direct flag or endpoint for “Click-to-Message ads.” You only get raw ad metadata.

This app circumvents that limitation by combining search term targeting, CTA type filtering, URL pattern recognition, and enrichment via Page metadata.

---

## Keyword Filtering Limitations

### Problem

If a user types "clinic," Meta only returns ads where the word “clinic” appears in the ad copy or page name. Many real clinic ads may not use the word “clinic” at all.

### Fix

We apply keyword matching in **two stages**:

#### Stage 1: Meta-level keyword filter

* `search_terms=clinic` used in the Meta Ads Library query
* Filters for ads whose body/headline/caption contains the word
* Pros: Cheap filtering via Meta itself
* Cons: Misses brand-led clinics like “DermaGlow” that don’t say “clinic”

#### Stage 2: Post-fetch semantic fallback

* After pulling ads using `search_terms=*`, enrich each ad with its `page_id`
* Call Meta Graph API for:

  * `page_category` (e.g., "Health/Beauty", "Medical Center")
  * `page_name` (e.g., “DermaGlow Skincare”)
* If category contains medical, wellness, clinic-relevant keywords, include it even if ad copy skipped the keyword

---

## CTM Detection Logic

### Goal

Detect any ad that leads the user to a messaging interface (WhatsApp, Messenger, or Instagram DMs).

### Filters Applied:

#### A. CTA Types

Check if `call_to_action_type` is:

* `SEND_WHATSAPP_MESSAGE`
* `MESSAGE_PAGE`
* `MESSAGE_INSTAGRAM`

#### B. Destination Links

Check if any of the following fields contain:

* `wa.me/`
* `m.me/`
* `ig.me/messages`

Fields scanned:

* `ad_creative_body`
* `ad_creative_link_caption`
* `ad_creative_link_description`

#### Output

Ads matching either condition above are kept.

---

## Use Case Matching via Page Enrichment

For keyword-insensitive use cases (e.g., find ALL clinics running CTM ads):

* Query Meta with `search_terms=*`
* Post-process ads using `page_category`

  * Match against: "Health/Beauty", "Medical Center", "Dermatologist", etc.
* Add fallback tag to ads discovered via this category-level match

---

## Screenshot Optionality

To keep system lean:

* Make screenshot step toggleable via `.env`
* If disabled, skip browser launch
* If enabled, must run with concurrency limit (e.g., 3 tabs max)

---

## Output Tiers

Allow two output modes:

1. **CSV only** (default)
2. **CSV + Screenshot URLs** (if screenshot mode active)

---

## Edge Handling

* If Meta fails to respond, return empty dataset with error flag
* If rate limit hit, retry with backoff
* If some page enrichments fail, still return ad without enrichment

---

## Final Data Confidence Levels

| Confidence | Based On                |
| ---------- | ----------------------- |
| High       | CTA + destination match |
| Medium     | destination match only  |
| Low        | page category fallback  |

Add `confidence: "high" | "medium" | "low"` field to final output object
