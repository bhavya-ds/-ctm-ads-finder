# 🔍 filter-logic.md

## Purpose

Filters the raw list of ads returned by the Meta API to retain only ads that lead to a messaging destination — i.e., Click-to-Message (CTM) ads.

## Primary Detection Criteria

### 1. CTA Types (Field: `call_to_action_type`)

Keep ads where CTA type is any of:

* `SEND_WHATSAPP_MESSAGE`
* `MESSAGE_PAGE`
* `MESSAGE_INSTAGRAM`

### 2. Message Link Patterns

Also keep ads that mention known CTM destinations inside any of the following ad fields:

* `ad_creative_body`
* `ad_creative_link_caption`
* `ad_creative_link_description`

Match if these strings appear:

* `wa.me/`
* `m.me/`
* `ig.me/messages`

## Logic Flow

1. Loop through all ads
2. For each ad:

   * Check CTA field
   * OR scan text/link fields for known CTM URL patterns
3. Only return ads where one or both conditions are met

## Output

* Returns smaller array of ad objects that pass CTM filter
* These are passed to enrichment layer

## Cursor Instructions

* Create function: `filterClickToMessageAds(adList)`
* Function must not mutate original array
* Keep all CTM detection logic modular (avoid hardcoding inside route)
