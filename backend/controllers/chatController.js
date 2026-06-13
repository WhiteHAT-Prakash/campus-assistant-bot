const { Conversations } = require('../config/db');
const { matchIntent } = require('../utils/intentMatcher');
const { generateResponse } = require('../utils/responseGenerator');

/**
 * Handle incoming chat message
 * POST /api/chat
 * Body: { message, sessionId, userId }
 */
exports.handleChatMessage = (req, res) => {
  try {
    const { message, sessionId, userId } = req.body;

    if (!message || !sessionId) {
      return res.status(400).json({ error: "Missing message or sessionId" });
    }

    // 1. Retrieve or create conversation session
    let conversation = Conversations.findOne({ sessionId });
    if (!conversation) {
      conversation = Conversations.create({
        sessionId,
        userId: userId || "anonymous",
        messages: []
      });
    }

    // 2. Identify the last intent for context-aware NLU
    let lastIntent = null;
    if (conversation.messages && conversation.messages.length > 0) {
      // Find the last user intent
      for (let i = conversation.messages.length - 1; i >= 0; i--) {
        if (conversation.messages[i].type === "user" && conversation.messages[i].intent) {
          lastIntent = conversation.messages[i].intent;
          break;
        }
      }
    }

    // 3. Match user intent and generate response
    const { intent, confidence } = matchIntent(message, lastIntent);
    const botResponseText = generateResponse(intent);

    const userMessageObj = {
      id: `msg_${Date.now()}_u`,
      type: "user",
      text: message,
      intent: intent,
      confidence: confidence,
      timestamp: new Date()
    };

    const botMessageObj = {
      id: `msg_${Date.now()}_b`,
      type: "bot",
      text: botResponseText,
      intent: intent,
      confidence: confidence,
      timestamp: new Date()
    };

    // Calculate duration in seconds
    const startMs = new Date(conversation.timestamp).getTime();
    const currentMs = Date.now();
    const durationSeconds = Math.round((currentMs - startMs) / 1000);

    // 4. Update the conversation record
    // Use simulated update methods
    Conversations.findByIdAndUpdate(conversation.sessionId, {
      $push: { messages: userMessageObj }
    });
    
    Conversations.findByIdAndUpdate(conversation.sessionId, {
      $push: { messages: botMessageObj }
    });

    Conversations.findByIdAndUpdate(conversation.sessionId, {
      "metadata.duration": durationSeconds
    });

    // Send back response matching API specification
    res.status(200).json({
      response: botResponseText,
      intent: intent,
      confidence: confidence,
      sessionId: conversation.sessionId
    });

  } catch (error) {
    console.error("Error in handleChatMessage:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
