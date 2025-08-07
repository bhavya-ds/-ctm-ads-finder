# 🧾 input-form.md

## Purpose

The input form is the starting point of the app. It lets the user choose which country they want to analyze and optionally narrow down the results using a keyword (e.g. "clinic").

## Visual Design

* Simple, minimal layout
* Two fields and one button

## Form Fields

### 1. Country (Dropdown)

* Required
* Options should match ISO 2-letter country codes (e.g., US, IN, BR, AE)
* Display country names, pass country codes as values

### 2. Keyword (Text Input)

* Optional
* User may enter terms like "clinic", "spa", "lawyer"
* Used to refine search results within Meta Ads Library API

### 3. Submit Button

* Label: “Find Ads”
* Triggers POST request to backend route `/find-ctm-ads`

## UX Behavior

* Prevent default page reload on submit
* Validate that country is selected
* Show basic loading state after submit

## Output

On submit, the form should send:

```json
{
  "country": "US",
  "keyword": "clinic"
}
```

via POST to `/find-ctm-ads`.

## Cursor Instructions

* Cursor should auto-generate the component and wiring using basic React or HTML structure
* Code should be placed in a dedicated UI or frontend folder
* Keep logic lean, push all filtering to the backend
