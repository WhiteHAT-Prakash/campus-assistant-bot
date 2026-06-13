const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

// POST /api/chat - Interacts with the chatbot
router.post('/chat', chatController.handleChatMessage);

module.exports = router;
