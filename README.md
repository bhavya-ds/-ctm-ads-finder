# Click-to-Message Ad Finder

A data scraper and filter tool for identifying Click-to-Message (CTM) advertisers on Meta platforms (Facebook, Instagram, WhatsApp).

## Features

- Search for CTM ads by country and optional keyword
- Filter results to show only messaging-based ads
- Enrich ad data with business information
- Export results to CSV format

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp env.example .env
   ```
   Then edit `.env` and add your Meta Access Token.

3. **Start the server:**
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

4. **Access the application:**
   - Frontend: http://localhost:3000
   - API endpoint: http://localhost:3000/find-ctm-ads

## API Usage

### POST /find-ctm-ads

**Request Body:**
```json
{
  "country": "US",
  "keyword": "clinic"
}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "ad_id",
      "page_name": "Business Name",
      "page_category": "Category",
      "page_website": "https://example.com",
      "country": "US",
      "platform": "Facebook",
      "cta_type": "SEND_WHATSAPP_MESSAGE",
      "destination_link": "https://wa.me/1234567890",
      "ad_text": "Ad content...",
      "ad_snapshot_url": "https://facebook.com/ads/library/...",
      "screenshot_url": null
    }
  ],
  "count": 1,
  "country": "US",
  "keyword": "clinic",
  "csvDownloadUrl": "/find-ctm-ads?format=csv&country=US&keyword=clinic"
}
```

### CSV Download

To download results as CSV, use the `csvDownloadUrl` from the JSON response or directly call:

```
GET /find-ctm-ads?format=csv
```

**CSV Headers:**
- page_name
- page_category
- page_website
- country
- platform
- cta_type
- destination_link
- ad_text
- ad_snapshot_url
- screenshot_url

## Project Structure

```
├── index.html              # Frontend form
├── server.js               # Express server
├── controllers/
│   └── ctmController.js    # Main business logic
├── exports/                # Generated CSV files
├── package.json
└── env.example            # Environment variables template
```

## Current Status

- ✅ Input form (frontend)
- ✅ API route (/find-ctm-ads)
- ✅ Meta API integration (complete)
- ✅ Filter logic (complete)
- ✅ Page enrichment (complete)
- ✅ CSV export (complete)

**🎉 Project Status: 100% Complete!** 