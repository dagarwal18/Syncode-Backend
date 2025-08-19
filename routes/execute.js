const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
    executeCode,
    testCode,
    getSupportedLanguages
} = require('../controllers/codeExecutionController');

// Execute single code
router.post('/run', authenticateToken, executeCode);

// Test with multiple cases  
router.post('/test', authenticateToken, testCode);

// Get supported languages (public)
router.get('/languages', getSupportedLanguages);

module.exports = router;
