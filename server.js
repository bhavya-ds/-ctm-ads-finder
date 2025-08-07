require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Debug: Check if environment variables are loading
console.log('ENV CHECK - TEST_MODE:', process.env.TEST_MODE);
console.log('ENV CHECK - META_ACCESS_TOKEN:', process.env.META_ACCESS_TOKEN ? 'SET' : 'NOT SET');

// Force TEST_MODE for development
process.env.TEST_MODE = 'true';
console.log('FORCED TEST_MODE: true - Using mock data for development');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Import controller
const { findClickToMessageAds } = require('./controllers/ctmController');

// API Routes
app.post('/find-ctm-ads', async (req, res) => {
    try {
        const { country, keyword } = req.body;
        
        // Validate input: ensure country exists
        if (!country) {
            return res.status(400).json({
                error: 'Country is required',
                message: 'Please provide a country code (e.g., "US", "GB", "IN")'
            });
        }
        
        // Call main controller function
        const result = await findClickToMessageAds(country, keyword);
        
        // Check if user wants CSV download (via query parameter)
        const downloadCsv = req.query.format === 'csv';
        
        if (downloadCsv) {
            // Serve CSV file for download
            const csvFilePath = result.csvFilePath;
            const filename = path.basename(csvFilePath);
            
            res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Transfer-Encoding', 'binary');
            
            // Send the CSV file
            res.sendFile(csvFilePath);
        } else {
            // Return JSON response with filtered and enriched ad data
            res.json({
                success: true,
                data: result.ads,
                count: result.ads.length,
                country: country,
                keyword: keyword || null,
                csvDownloadUrl: `/find-ctm-ads?format=csv&country=${country}&keyword=${keyword || ''}`
            });
        }
        
    } catch (error) {
        console.error('Error in /find-ctm-ads route:', error);
        
        // Handle different types of errors
        if (error.message.includes('Meta API')) {
            return res.status(502).json({
                error: 'Meta API Error',
                message: 'Failed to fetch data from Meta Ads Library API',
                details: error.message
            });
        }
        
        if (error.message.includes('no results')) {
            return res.status(200).json({
                success: true,
                data: [],
                count: 0,
                message: 'No Click-to-Message ads found for the specified criteria'
            });
        }
        
        // Generic error response
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'An unexpected error occurred while processing your request'
        });
    }
});

// GET route for CSV downloads
app.get('/find-ctm-ads', async (req, res) => {
    try {
        const { country, keyword, format } = req.query;
        
        // Only handle CSV format requests
        if (format !== 'csv') {
            return res.status(400).json({
                error: 'Invalid format',
                message: 'Only CSV format is supported for GET requests. Use POST for JSON data.'
            });
        }
        
        // Validate required parameters
        if (!country) {
            return res.status(400).json({
                error: 'Country is required',
                message: 'Please provide a country parameter (e.g., ?country=US&format=csv)'
            });
        }
        
        // Check if we're in TEST_MODE (for logging purposes)
        const testMode = process.env.TEST_MODE === 'true';
        if (testMode) {
            console.log('CSV Download Request (TEST MODE)');
        } else {
            console.log('CSV Download Request (PRODUCTION MODE)');
        }
        
        console.log(`CSV Download Request: country=${country}, keyword=${keyword || 'none'}`);
        
        // Call the same controller function to get data
        const result = await findClickToMessageAds(country, keyword);
        
        // Serve the CSV file for download
        const csvFilePath = result.csvFilePath;
        const filename = path.basename(csvFilePath);
        
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Transfer-Encoding', 'binary');
        
        // Send the CSV file
        res.sendFile(csvFilePath);
        
    } catch (error) {
        console.error('Error in GET /find-ctm-ads route:', error);
        
        // Handle different types of errors
        if (error.message.includes('Meta API')) {
            return res.status(502).json({
                error: 'Meta API Error',
                message: 'Failed to fetch data from Meta Ads Library API',
                details: error.message
            });
        }
        
        if (error.message.includes('no results')) {
            return res.status(200).json({
                success: true,
                data: [],
                count: 0,
                message: 'No Click-to-Message ads found for the specified criteria'
            });
        }
        
        // Generic error response
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'An unexpected error occurred while processing your request'
        });
    }
});

// Serve the main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`API endpoint: http://localhost:${PORT}/find-ctm-ads`);
}); 