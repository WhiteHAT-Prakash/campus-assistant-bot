const { Intents } = require('../config/db');

const fallbackResponses = [
  "I'm sorry, I didn't quite understand that. You can ask about campus courses, admissions, fees, hostel rooms, placements, or events.",
  "I'm not sure how to answer that. Could you try rephrasing? For example: 'What courses are available?' or 'How to apply?'",
  "Hmm, my circuits are a bit confused! 🤖 Try asking about campus locations, admission deadlines, or the library location."
];

/**
 * Generates a response for a matched intent.
 * @param {string} intentName - The matched intent category name.
 * @returns {string} The reply string.
 */
function generateResponse(intentName) {
  if (intentName === "fallback") {
    const randomIdx = Math.floor(Math.random() * fallbackResponses.length);
    return fallbackResponses[randomIdx];
  }

  const intentObj = Intents.findOne({ intent: intentName });
  if (intentObj && intentObj.responses && intentObj.responses.length > 0) {
    const randomIdx = Math.floor(Math.random() * intentObj.responses.length);
    return intentObj.responses[randomIdx];
  }

  // Double fallback in case intent config gets corrupted
  return "I'm not sure, let me check that with the administrator.";
}

module.exports = {
  generateResponse
};
