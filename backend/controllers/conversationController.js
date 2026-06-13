const { Conversations, Intents } = require('../config/db');

/**
 * Get complete conversation history for a session
 * GET /api/conversation/:sessionId
 */
exports.getConversationHistory = (req, res) => {
  try {
    const { sessionId } = req.params;
    const conversation = Conversations.findOne({ sessionId });

    if (!conversation) {
      return res.status(404).json({ error: "Session not found" });
    }

    res.status(200).json(conversation);
  } catch (error) {
    console.error("Error in getConversationHistory:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Submit user feedback for a conversation session
 * POST /api/feedback
 * Body: { sessionId, rating, comment }
 */
exports.submitFeedback = (req, res) => {
  try {
    const { sessionId, rating, comment } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: "Missing sessionId" });
    }

    // Map numeric rating (e.g. 1 for thumbs up, -1 for thumbs down) or 1-5 scale to satisfaction string
    let satisfaction = "neutral";
    if (rating > 0) {
      satisfaction = "positive";
    } else if (rating < 0) {
      satisfaction = "negative";
    }

    const conversation = Conversations.findOne({ sessionId });
    if (!conversation) {
      return res.status(404).json({ error: "Session not found" });
    }

    // Update satisfaction metadata and store comments in metadata if provided
    Conversations.findByIdAndUpdate(sessionId, {
      "metadata.userSatisfaction": satisfaction,
      "metadata.feedbackComment": comment || "",
      "metadata.feedbackRating": rating,
      "metadata.endReason": rating < 0 ? "escalation" : "completed" // Thumbs down could trigger an escalation flag
    });

    res.status(200).json({ success: true, message: "Feedback stored successfully" });
  } catch (error) {
    console.error("Error in submitFeedback:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get all available intents/capabilities
 * GET /api/intents
 */
exports.getIntents = (req, res) => {
  try {
    const intents = Intents.find();
    res.status(200).json(intents);
  } catch (error) {
    console.error("Error in getIntents:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get list of all conversation sessions for dashboard admin logs
 * GET /api/conversations
 */
exports.getAllConversations = (req, res) => {
  try {
    const conversations = Conversations.find();
    // Return newest conversations first
    const sorted = [...conversations].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.status(200).json(sorted);
  } catch (error) {
    console.error("Error in getAllConversations:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
