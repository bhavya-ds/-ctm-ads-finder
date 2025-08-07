const fetch = require('node-fetch');
const { Parser } = require('json2csv');
const fs = require('fs').promises;
const path = require('path');

/**
 * Generates mock ads for testing when Meta API is not available
 * @param {string} country - Country code
 * @param {string} keyword - Optional keyword
 * @returns {Array} Array of mock ad objects
 */
function generateMockAds(country, keyword = null) {
    const mockAds = [
        {
            id: "mock_ad_1",
            page_id: "123456789",
            call_to_action_type: "SEND_WHATSAPP_MESSAGE",
            ad_creative_body: `Get your consultation today! ${keyword ? `Special ${keyword} services available.` : ''} Click to message us on WhatsApp.`,
            ad_snapshot_url: "https://www.facebook.com/ads/library/?active_status=all&ad_type=all&country=" + country + "&view_all_page_id=123456789"
        },
        {
            id: "mock_ad_2",
            page_id: "987654321", 
            call_to_action_type: "MESSAGE_PAGE",
            ad_creative_body: `Message us on Facebook for special offers! ${keyword ? `Best ${keyword} deals in ${country}.` : ''}`,
            ad_snapshot_url: "https://www.facebook.com/ads/library/?active_status=all&ad_type=all&country=" + country + "&view_all_page_id=987654321"
        },
        {
            id: "mock_ad_3",
            page_id: "555666777",
            call_to_action_type: "MESSAGE_INSTAGRAM",
            ad_creative_body: `Follow us on Instagram! ${keyword ? `Premium ${keyword} content.` : ''} DM us for exclusive offers.`,
            ad_snapshot_url: "https://www.facebook.com/ads/library/?active_status=all&ad_type=all&country=" + country + "&view_all_page_id=555666777"
        }
    ];

    // Filter by keyword if provided
    if (keyword) {
        return mockAds.filter(ad => 
            ad.ad_creative_body.toLowerCase().includes(keyword.toLowerCase())
        );
    }

    return mockAds;
}

/**
 * Fetches ads from Meta Ads Library API with pagination support
 * @param {string} country - ISO 2-letter country code
 * @param {string} keyword - Optional search term
 * @returns {Promise<Array>} Array of raw ad objects
 */
async function fetchAdsFromMeta(country, keyword = null) {
    const accessToken = process.env.META_ACCESS_TOKEN;
    if (!accessToken) {
        throw new Error('Meta API token not configured. Please set META_ACCESS_TOKEN in .env file.');
    }

    // Check if we're in test mode (no real API access)
    const testMode = process.env.TEST_MODE === 'true';
    if (testMode) {
        console.log('Running in TEST MODE - using mock data');
        return generateMockAds(country, keyword);
    }
    
    console.log('Running in PRODUCTION MODE - using real Meta API');

    const baseUrl = 'https://graph.facebook.com/v19.0/ads_archive';
    const searchTerms = keyword || '*';
    const maxAds = 500;
    let allAds = [];
    let nextPageUrl = null;

    // Build initial request URL
    const params = new URLSearchParams({
        access_token: accessToken,
        ad_reached_countries: country,
        ad_type: 'POLITICAL_AND_ISSUE_ADS',
        search_terms: searchTerms,
        limit: 100
    });

    let currentUrl = `${baseUrl}?${params.toString()}`;

    try {
        while (allAds.length < maxAds) {
            console.log(`Fetching ads from Meta API... (${allAds.length} ads collected so far)`);
            
            const response = await fetch(currentUrl);
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Meta API Error: ${response.status} - ${errorText}`);
            }

            const data = await response.json();
            
            if (!data.data || !Array.isArray(data.data)) {
                throw new Error('Invalid response format from Meta API');
            }

            // Add ads from current page
            allAds = allAds.concat(data.data);
            console.log(`Collected ${data.data.length} ads from current page. Total: ${allAds.length}`);

            // Check for next page
            if (data.paging && data.paging.next) {
                currentUrl = data.paging.next;
            } else {
                console.log('No more pages available');
                break;
            }

            // Add small delay to be respectful to the API
            await new Promise(resolve => setTimeout(resolve, 100));
        }

        console.log(`Total ads fetched from Meta API: ${allAds.length}`);
        return allAds;

    } catch (error) {
        console.error('Error fetching ads from Meta API:', error);
        throw new Error(`Meta API: ${error.message}`);
    }
}

/**
 * Filters ads to keep only Click-to-Message (CTM) ads
 * @param {Array} adList - Array of raw ad objects from Meta API
 * @returns {Array} Filtered array of CTM ads
 */
function filterClickToMessageAds(adList) {
    if (!Array.isArray(adList)) {
        return [];
    }

    const ctmCtaTypes = [
        'SEND_WHATSAPP_MESSAGE',
        'MESSAGE_PAGE', 
        'MESSAGE_INSTAGRAM'
    ];

    const ctmUrlPatterns = [
        'wa.me/',
        'm.me/',
        'ig.me/messages'
    ];

    return adList.filter(ad => {
        // Check CTA type
        if (ad.call_to_action_type && ctmCtaTypes.includes(ad.call_to_action_type)) {
            return true;
        }

        // Check for CTM URL patterns in ad text fields
        const textFields = [
            ad.ad_creative_body || '',
            ad.ad_creative_link_caption || '',
            ad.ad_creative_link_description || ''
        ].join(' ').toLowerCase();

        return ctmUrlPatterns.some(pattern => textFields.includes(pattern));
    });
}

/**
 * Enriches ads with page information from Meta API
 * @param {Array} adList - Array of filtered ad objects
 * @returns {Promise<Array>} Array of enriched ad objects
 */
async function enrichAdsWithPageInfo(adList) {
    if (!Array.isArray(adList) || adList.length === 0) {
        return adList;
    }

    const accessToken = process.env.META_ACCESS_TOKEN;
    if (!accessToken) {
        console.warn('Meta API token not available for page enrichment');
        return adList;
    }

    console.log(`Enriching ${adList.length} ads with page information...`);

    // Process ads in chunks to avoid rate limits
    const chunkSize = 3; // Max 3 concurrent requests
    const enrichedAds = [];

    for (let i = 0; i < adList.length; i += chunkSize) {
        const chunk = adList.slice(i, i + chunkSize);
        
        // Process chunk concurrently
        const chunkPromises = chunk.map(async (ad) => {
            try {
                if (!ad.page_id) {
                    console.warn(`No page_id found for ad ${ad.id}`);
                    return ad;
                }

                const pageUrl = `https://graph.facebook.com/${ad.page_id}?fields=name,category,website,location&access_token=${accessToken}`;
                
                const response = await fetch(pageUrl);
                
                if (!response.ok) {
                    console.warn(`Failed to fetch page info for page_id ${ad.page_id}: ${response.status}`);
                    return ad;
                }

                const pageData = await response.json();
                
                // Merge page data into ad object
                return {
                    ...ad,
                    page_name: pageData.name || null,
                    page_category: pageData.category || null,
                    page_website: pageData.website || null,
                    page_location: pageData.location ? pageData.location.city || null : null
                };

            } catch (error) {
                console.warn(`Error enriching ad ${ad.id} with page info:`, error.message);
                return ad; // Return original ad if enrichment fails
            }
        });

        // Wait for chunk to complete
        const chunkResults = await Promise.allSettled(chunkPromises);
        
        // Add successful results to enriched ads
        chunkResults.forEach((result, index) => {
            if (result.status === 'fulfilled') {
                enrichedAds.push(result.value);
            } else {
                console.warn(`Failed to enrich ad in chunk ${i + index}:`, result.reason);
                enrichedAds.push(chunk[index]); // Add original ad if enrichment failed
            }
        });

        // Add delay between chunks to respect rate limits
        if (i + chunkSize < adList.length) {
            await new Promise(resolve => setTimeout(resolve, 200));
        }
    }

    console.log(`Successfully enriched ${enrichedAds.length} ads with page information`);
    return enrichedAds;
}

/**
 * Exports enriched ads to CSV format
 * @param {Array} adList - Array of enriched ad objects
 * @returns {Promise<string>} Path to the generated CSV file
 */
async function exportAdsToCsv(adList) {
    if (!Array.isArray(adList) || adList.length === 0) {
        throw new Error('No ads to export');
    }

    console.log(`Exporting ${adList.length} ads to CSV...`);

    // Define CSV fields in the order specified
    const fields = [
        'page_name',
        'page_category', 
        'page_website',
        'country',
        'platform',
        'cta_type',
        'destination_link',
        'ad_text',
        'ad_snapshot_url',
        'screenshot_url'
    ];

    // Configure CSV parser with proper options
    const parser = new Parser({
        fields: fields,
        quote: '"',
        escapedQuote: '""',
        delimiter: ',',
        eol: '\n',
        flatten: false,
        flattenSeparator: '_'
    });

    try {
        // Convert ads to CSV
        const csv = parser.parse(adList);
        
        // Create exports directory if it doesn't exist
        const exportsDir = path.join(__dirname, '..', 'exports');
        await fs.mkdir(exportsDir, { recursive: true });
        
        // Generate filename with timestamp
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const filename = `ctm_ads_${timestamp}.csv`;
        const filepath = path.join(exportsDir, filename);
        
        // Write CSV file with UTF-8 encoding
        await fs.writeFile(filepath, csv, 'utf8');
        
        console.log(`CSV file created: ${filepath}`);
        return filepath;
        
    } catch (error) {
        console.error('Error exporting to CSV:', error);
        throw new Error(`CSV Export failed: ${error.message}`);
    }
}

/**
 * Main controller function for finding Click-to-Message ads
 * This function orchestrates the entire process: Meta API calls, filtering, and enrichment
 * 
 * @param {string} country - ISO 2-letter country code (e.g., "US", "GB")
 * @param {string} keyword - Optional keyword to filter results
 * @returns {Promise<Array>} Array of filtered and enriched ad objects
 */
async function findClickToMessageAds(country, keyword = null) {
    try {
        console.log(`Searching for CTM ads in ${country}${keyword ? ` with keyword: ${keyword}` : ''}`);
        
        // Step 1: Fetch ads from Meta API
        const rawAds = await fetchAdsFromMeta(country, keyword);
        
        if (rawAds.length === 0) {
            throw new Error('no results');
        }

        // Step 2: Filter for Click-to-Message ads
        const ctmAds = filterClickToMessageAds(rawAds);
        
        console.log(`Found ${ctmAds.length} Click-to-Message ads out of ${rawAds.length} total ads`);

        if (ctmAds.length === 0) {
            throw new Error('no results');
        }

        // Step 3: Transform to expected output format
        const transformedAds = ctmAds.map(ad => ({
            id: ad.id,
            page_id: ad.page_id,
            page_name: null, // Will be enriched later
            page_category: null, // Will be enriched later
            page_website: null, // Will be enriched later
            page_location: null, // Will be enriched later
            country: country,
            platform: 'Facebook', // Default, could be determined from ad data
            cta_type: ad.call_to_action_type,
            destination_link: null, // Could be extracted from ad data if available
            ad_text: ad.ad_creative_body || '',
            ad_snapshot_url: ad.ad_snapshot_url,
            screenshot_url: null // Will be added later if screenshot capture is implemented
        }));

        // Step 4: Enrich ads with page information
        const enrichedAds = await enrichAdsWithPageInfo(transformedAds);

        // Step 5: Export to CSV
        const csvFilePath = await exportAdsToCsv(enrichedAds);

        return {
            ads: enrichedAds,
            csvFilePath: csvFilePath
        };
        
    } catch (error) {
        console.error('Error in findClickToMessageAds:', error);
        throw error;
    }
}

module.exports = {
    findClickToMessageAds,
    exportAdsToCsv
}; 