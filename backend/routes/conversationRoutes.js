const express = require('express');
const router = express.Router();
const conversationController = require('../controllers/conversationController');

// GET /api/conversation/:sessionId - Fetch history of single conversation
router.get('/conversation/:sessionId', conversationController.getConversationHistory);

// POST /api/feedback - Store user thumbs-up/down satisfaction feedback
router.post('/feedback', conversationController.submitFeedback);

// GET /api/intents - List all categories and capabilities
router.get('/intents', conversationController.getIntents);

// GET /api/conversations - List all sessions for admin analytics dashboard
router.get('/conversations', conversationController.getAllConversations);

module.exports = router;
