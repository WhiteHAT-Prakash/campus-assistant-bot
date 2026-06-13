const { Intents } = require('../config/db');

/**
 * Normalizes input string for reliable comparison.
 * Lowercases, strips punctuation, and removes excess whitespace.
 */
function normalizeText(text) {
  return text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/**
 * Checks overlap between two token lists (intersection / length of union)
 */
function calculateJaccardSimilarity(str1, str2) {
  const words1 = new Set(str1.split(/\s+/));
  const words2 = new Set(str2.split(/\s+/));
  
  const intersection = new Set([...words1].filter(x => words2.has(x)));
  const union = new Set([...words1, ...words2]);
  
  if (union.size === 0) return 0;
  return intersection.size / union.size;
}

/**
 * Match user message text against stored intents.
 * @param {string} userMessage - User input text.
 * @param {string} lastIntent - The intent matched in the previous turn.
 * @returns {object} { intentName, confidence }
 */
function matchIntent(userMessage, lastIntent = null) {
  const normalizedMsg = normalizeText(userMessage);
  
  if (!normalizedMsg) {
    return { intent: "fallback", confidence: 0 };
  }

  const allIntents = Intents.find();
  let bestMatch = null;
  let highestConfidence = 0.0;

  for (const intentObj of allIntents) {
    // If the intent expects a specific context (e.g. course_info), and it doesn't match the last turn,
    // we heavily penalize it or skip it, unless the message explicitly contains keywords for that intent.
    const contextMatches = !intentObj.context || intentObj.context === lastIntent;

    for (const pattern of intentObj.patterns) {
      const normalizedPattern = normalizeText(pattern);
      let score = 0;

      // 1. Exact or substring match (high confidence)
      if (normalizedMsg === normalizedPattern) {
        score = 1.0;
      } else if (normalizedMsg.includes(normalizedPattern) || normalizedPattern.includes(normalizedMsg)) {
        // Calculate length ratio for substring match
        const minLen = Math.min(normalizedMsg.length, normalizedPattern.length);
        const maxLen = Math.max(normalizedMsg.length, normalizedPattern.length);
        score = 0.8 * (minLen / maxLen);
      } else {
        // 2. Word token Jaccard similarity
        score = calculateJaccardSimilarity(normalizedMsg, normalizedPattern);
      }

      // Context multiplier: if we are in the correct context, boost the match confidence.
      // If context does NOT match and this intent *requires* context, decrease the score significantly.
      if (intentObj.context) {
        if (contextMatches) {
          score = score * 1.3; // Boost context-appropriate followups
        } else {
          score = score * 0.1; // Suppress context-specific queries if context is missing
        }
      }

      // Bound score between 0 and 1
      score = Math.min(1.0, Math.max(0.0, score));

      if (score > highestConfidence) {
        highestConfidence = score;
        bestMatch = intentObj;
      }
    }
  }

  // Threshold: if highest confidence is too low, we trigger fallback
  const confidenceThreshold = 0.35;
  if (highestConfidence >= confidenceThreshold && bestMatch) {
    return {
      intent: bestMatch.intent,
      confidence: parseFloat(highestConfidence.toFixed(2))
    };
  }

  return {
    intent: "fallback",
    confidence: 0.0
  };
}

module.exports = {
  matchIntent
};
