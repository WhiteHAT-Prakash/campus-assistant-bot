require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// =====================================================================
// MIDDLEWARE CONFIGURATION
// =====================================================================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =====================================================================
// DATABASE CONFIGURATION (Simulated MongoDB/Mongoose Store using JSON)
// =====================================================================
const DATA_DIR = path.join(__dirname, 'data');
const CONVERSATIONS_FILE = path.join(DATA_DIR, 'conversations.json');
const INTENTS_FILE = path.join(DATA_DIR, 'intents.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Seed data for campus chatbot FAQs
const defaultIntents = [
  {
    _id: "int_1",
    intent: "greeting",
    patterns: [
      "hello", "hi", "hey", "greetings", "what's up",
      "good morning", "good afternoon", "good evening", "help", "anybody there"
    ],
    responses: [
      "Namaste! Welcome to Aura Campus Support. How can I assist you today?",
      "Hi there! Aura here, ready to help with your college queries. What can I do for you?",
      "Greetings! I'm Aura, your campus assistant. How can I help you excel today?"
    ],
    context: "",
    category: "general"
  },
  {
    _id: "int_2",
    intent: "campus_info",
    patterns: [
      "where is the library", "campus location", "facilities available",
      "what buildings are there", "address", "map", "sports complex", "labs", "canteen"
    ],
    responses: [
      "Our campus features a state-of-the-art central library, advanced computer laboratories, a spacious canteen serving delicious Indian meals, and a multi-sport outdoor stadium.",
      "The campus is located at Sector 62, Noida. Key facilities include the Academic Blocks, Innovation Lab, and the Central Library (open 8 AM to 10 PM)."
    ],
    context: "",
    category: "campus"
  },
  {
    _id: "int_3",
    intent: "admission",
    patterns: [
      "how to apply", "admission process", "entrance requirements",
      "when is admission", "apply online", "eligibility criteria", "jee main", "cet"
    ],
    responses: [
      "Admissions for the upcoming academic year are open from May to August. You can apply online at admissions.university.edu.in based on your JEE Main or State CET scores.",
      "The admission process involves online registration, followed by merit counseling based on 12th board marks or entrance exam rankings (JEE/CET). Visit admissions.university.edu.in for details."
    ],
    context: "",
    category: "admission"
  },
  {
    _id: "int_4",
    intent: "course_info",
    patterns: [
      "what courses are available", "what can i study", "available programs",
      "degrees offered", "btech", "bca", "mca", "mba", "certificate programs"
    ],
    responses: [
      "We offer top-tier programs including B.Tech (CSE, ECE, AI), BCA, MCA, MBA, and various professional certificate programs.",
      "You can choose from our undergraduate programs (B.Tech, BCA), post-graduate programs (MBA, MCA), and short-term tech certificate courses. Would you like to know about the fee structure?"
    ],
    context: "",
    category: "academics"
  },
  {
    _id: "int_5",
    intent: "course_fees",
    patterns: [
      "how much do they cost", "what is the fee structure", "fees for BTech",
      "tuition fees", "course price", "cost of courses", "how much is it", "fee info",
      "btech fees", "bca fees", "mca fees", "mba fees"
    ],
    responses: [
      "The tuition fee for B.Tech is ₹1,25,000/year, BCA is ₹60,000/year, MCA is ₹90,000/year, and MBA is ₹1,80,000/year. Installment choices are available.",
      "Fees vary by program: B.Tech is ₹1.25 Lakhs annually, BCA is ₹60,000 annually, and MBA is ₹1.8 Lakhs annually. Hostel fees are charged separately."
    ],
    context: "course_info", // Requires previous context about courses
    category: "academics"
  },
  {
    _id: "int_6",
    intent: "hostel_facilities",
    patterns: [
      "hostel facilities", "where do students live", "dorms", "accommodation",
      "residential campus", "room rent", "hostel mess", "hostel fees"
    ],
    responses: [
      "We offer separate hostels for boys and girls with 24/7 Wi-Fi, laundry facilities, a gym, and a neat dining mess serving wholesome vegetarian and non-vegetarian Indian food.",
      "On-campus housing starts at ₹75,000 per year (double sharing), which includes food (breakfast, lunch, evening snacks, and dinner) and laundry."
    ],
    context: "",
    category: "campus"
  },
  {
    _id: "int_7",
    intent: "placements",
    patterns: [
      "placement records", "jobs after graduation", "companies recruiting",
      "career cell", "average salary package", "hiring partners", "highest package"
    ],
    responses: [
      "Our training and placement cell boasts a 94% placement rate. Top recruiters include Amazon, TCS, Infosys, and Wipro, with an average package of 6.5 LPA and highest package of 44 LPA.",
      "We partner with leading global firms for annual campus drives. The average placement package is around 6.5 Lakhs Per Annum (LPA), with our CSE students getting up to 44 LPA."
    ],
    context: "",
    category: "careers"
  },
  {
    _id: "int_8",
    intent: "events",
    patterns: [
      "campus events", "college fest", "extracurricular activities",
      "cultural programs", "what events are happening", "sports day", "aurafest"
    ],
    responses: [
      "Our campus hosts the annual cultural fest 'AuraFest' in February, quarterly hackathons, technical symposiums, and vibrant Diwali & Holi celebrations.",
      "There's always something happening! From tech fests to inter-college sports tournaments, check our campus events calendar for details."
    ],
    context: "",
    category: "campus"
  },
  {
    _id: "int_9",
    intent: "goodbye",
    patterns: [
      "bye", "goodbye", "see you", "exit", "quit",
      "thanks for helping", "that's all", "i am done"
    ],
    responses: [
      "Alvida! Feel free to reach out anytime you need assistance. Have a great day ahead!",
      "Thanks for chatting! Aura wishes you the very best for your studies!",
      "See you later! Don't hesitate to come back if you have more questions."
    ],
    context: "",
    category: "general"
  },
  {
    _id: "int_10",
    intent: "gratitude",
    patterns: [
      "thanks", "thank you", "that helped", "appreciate it",
      "very helpful", "thanks a lot", "awesome"
    ],
    responses: [
      "You're very welcome! I'm glad I could help you today.",
      "Happy to assist! Dhanyawad for chatting. Is there anything else you'd like to ask?",
      "My pleasure! Let me know if you need any more information."
    ],
    context: "",
    category: "general"
  }
];

// Helper functions for reading/writing local database JSON files
const readJSONFile = (filePath, defaultData = []) => {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
      return defaultData;
    }
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error(`Error reading database file (${filePath}):`, err);
    return defaultData;
  }
};

const writeJSONFile = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return true;
  } catch (err) {
    console.error(`Error writing database file (${filePath}):`, err);
    return false;
  }
};

// Seed database on startup if missing
readJSONFile(CONVERSATIONS_FILE, []);
readJSONFile(INTENTS_FILE, defaultIntents);

// MongoDB Simulation APIs
const Conversations = {
  find: (query = {}) => {
    const data = readJSONFile(CONVERSATIONS_FILE, []);
    return data.filter(item => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
  },

  findOne: (query = {}) => {
    const data = readJSONFile(CONVERSATIONS_FILE, []);
    return data.find(item => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
  },

  create: (doc) => {
    const data = readJSONFile(CONVERSATIONS_FILE, []);
    const newDoc = {
      _id: `conv_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      timestamp: new Date(),
      messages: [],
      metadata: {
        duration: 0,
        userSatisfaction: "neutral",
        endReason: "completed"
      },
      ...doc
    };
    data.push(newDoc);
    writeJSONFile(CONVERSATIONS_FILE, data);
    return newDoc;
  },

  findByIdAndUpdate: (id, updateDoc) => {
    const data = readJSONFile(CONVERSATIONS_FILE, []);
    const idx = data.findIndex(item => item._id === id || item.sessionId === id);

    if (idx !== -1) {
      if (updateDoc.$push) {
        for (let key in updateDoc.$push) {
          if (!data[idx][key]) data[idx][key] = [];
          data[idx][key].push(updateDoc.$push[key]);
        }
        delete updateDoc.$push;
      }
      
      for (let key in updateDoc) {
        if (key.includes('.')) {
          const parts = key.split('.');
          let current = data[idx];
          for (let i = 0; i < parts.length - 1; i++) {
            if (!current[parts[i]]) current[parts[i]] = {};
            current = current[parts[i]];
          }
          current[parts[parts.length - 1]] = updateDoc[key];
        } else {
          data[idx][key] = updateDoc[key];
        }
      }
      
      writeJSONFile(CONVERSATIONS_FILE, data);
      return data[idx];
    }
    return null;
  }
};

const Intents = {
  find: (query = {}) => {
    return readJSONFile(INTENTS_FILE, defaultIntents).filter(item => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
  },

  findOne: (query = {}) => {
    return readJSONFile(INTENTS_FILE, defaultIntents).find(item => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
  }
};


// =====================================================================
// NLU & INTENT MATCHING UTILITIES
// =====================================================================

function normalizeText(text) {
  return text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function calculateJaccardSimilarity(str1, str2) {
  const words1 = new Set(str1.split(/\s+/));
  const words2 = new Set(str2.split(/\s+/));
  
  const intersection = new Set([...words1].filter(x => words2.has(x)));
  const union = new Set([...words1, ...words2]);
  
  if (union.size === 0) return 0;
  return intersection.size / union.size;
}

function matchIntent(userMessage, lastIntent = null) {
  const normalizedMsg = normalizeText(userMessage);
  
  if (!normalizedMsg) {
    return { intent: "fallback", confidence: 0 };
  }

  const allIntents = Intents.find();
  let bestMatch = null;
  let highestConfidence = 0.0;

  for (const intentObj of allIntents) {
    const contextMatches = !intentObj.context || intentObj.context === lastIntent;

    for (const pattern of intentObj.patterns) {
      const normalizedPattern = normalizeText(pattern);
      let score = 0;

      // 1. Exact match / substring match
      if (normalizedMsg === normalizedPattern) {
        score = 1.0;
      } else if (normalizedMsg.includes(normalizedPattern) || normalizedPattern.includes(normalizedMsg)) {
        const minLen = Math.min(normalizedMsg.length, normalizedPattern.length);
        const maxLen = Math.max(normalizedMsg.length, normalizedPattern.length);
        score = 0.8 * (minLen / maxLen);
      } else {
        // 2. Token overlap similarity
        score = calculateJaccardSimilarity(normalizedMsg, normalizedPattern);
      }

      // Context Boosters
      if (intentObj.context) {
        if (contextMatches) {
          score = score * 1.3; // Boost context-appropriate followups
        } else {
          score = score * 0.1; // Penalize context-specific followups if context isn't matched
        }
      }

      score = Math.min(1.0, Math.max(0.0, score));

      if (score > highestConfidence) {
        highestConfidence = score;
        bestMatch = intentObj;
      }
    }
  }

  const confidenceThreshold = 0.35;
  if (highestConfidence >= confidenceThreshold && bestMatch) {
    return {
      intent: bestMatch.intent,
      confidence: parseFloat(highestConfidence.toFixed(2))
    };
  }

  return { intent: "fallback", confidence: 0.0 };
}


// =====================================================================
// RESPONSE GENERATOR UTILITY
// =====================================================================
const fallbackResponses = [
  "I'm sorry, I didn't quite catch that. Try asking about campus courses, admission dates, fees, hostels, placements, or fest events.",
  "I'm not sure how to answer that. Could you try rephrasing? For example: 'What courses are available?' or 'How much is B.Tech fees?'",
  "Hmm, my circuits are slightly confused! 🤖 Feel free to ask about campus locations, admission procedures, or placement records."
];

function generateResponse(intentName) {
  if (intentName === "fallback") {
    const idx = Math.floor(Math.random() * fallbackResponses.length);
    return fallbackResponses[idx];
  }

  const intentObj = Intents.findOne({ intent: intentName });
  if (intentObj && intentObj.responses && intentObj.responses.length > 0) {
    const idx = Math.floor(Math.random() * intentObj.responses.length);
    return intentObj.responses[idx];
  }

  return "I'm not sure about that. Let me look it up with the coordinator.";
}


// =====================================================================
// ENDPOINTS / ROUTING CONTROLLERS
// =====================================================================

// POST /api/chat - Handle chat conversation turn
app.post('/api/chat', (req, res) => {
  try {
    const { message, sessionId, userId } = req.body;

    if (!message || !sessionId) {
      return res.status(400).json({ error: "Missing message or sessionId" });
    }

    let conversation = Conversations.findOne({ sessionId });
    if (!conversation) {
      conversation = Conversations.create({
        sessionId,
        userId: userId || "anonymous",
        messages: []
      });
    }

    // Resolve context from previous message
    let lastIntent = null;
    if (conversation.messages && conversation.messages.length > 0) {
      for (let i = conversation.messages.length - 1; i >= 0; i--) {
        if (conversation.messages[i].type === "user" && conversation.messages[i].intent) {
          lastIntent = conversation.messages[i].intent;
          break;
        }
      }
    }

    // Run custom NLU matching
    const { intent, confidence } = matchIntent(message, lastIntent);
    const botResponseText = generateResponse(intent);

    const userMessageObj = {
      id: `msg_${Date.now()}_u`,
      type: "user",
      text: message,
      intent,
      confidence,
      timestamp: new Date()
    };

    const botMessageObj = {
      id: `msg_${Date.now()}_b`,
      type: "bot",
      text: botResponseText,
      intent,
      confidence,
      timestamp: new Date()
    };

    // Calculate session duration in seconds
    const startMs = new Date(conversation.timestamp).getTime();
    const currentMs = Date.now();
    const durationSeconds = Math.round((currentMs - startMs) / 1000);

    // Update conversation record
    Conversations.findByIdAndUpdate(sessionId, {
      $push: { messages: userMessageObj }
    });
    
    Conversations.findByIdAndUpdate(sessionId, {
      $push: { messages: botMessageObj },
      "metadata.duration": durationSeconds
    });

    res.status(200).json({
      response: botResponseText,
      intent,
      confidence,
      sessionId
    });

  } catch (error) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/conversation/:sessionId - Fetch session transcript
app.get('/api/conversation/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const conversation = Conversations.findOne({ sessionId });

    if (!conversation) {
      return res.status(404).json({ error: "Conversation session not found" });
    }

    res.status(200).json(conversation);
  } catch (error) {
    console.error("Error in /api/conversation:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/feedback - Register ratings and suggestions
app.post('/api/feedback', (req, res) => {
  try {
    const { sessionId, rating, comment } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: "Missing sessionId" });
    }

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

    Conversations.findByIdAndUpdate(sessionId, {
      "metadata.userSatisfaction": satisfaction,
      "metadata.feedbackComment": comment || "",
      "metadata.feedbackRating": rating,
      "metadata.endReason": rating < 0 ? "escalation" : "completed"
    });

    res.status(200).json({ success: true, message: "Feedback stored successfully" });
  } catch (error) {
    console.error("Error in /api/feedback:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/intents - List bot intents
app.get('/api/intents', (req, res) => {
  try {
    const intents = Intents.find();
    res.status(200).json(intents);
  } catch (error) {
    console.error("Error in /api/intents:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/conversations - List all sessions
app.get('/api/conversations', (req, res) => {
  try {
    const list = Conversations.find();
    // Sort with newest conversations first
    list.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.status(200).json(list);
  } catch (error) {
    console.error("Error in /api/conversations:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});


// =====================================================================
// FRONTEND STATIC SHIELDS & SINGLE PORT GATEWAY
// =====================================================================
app.use(express.static(path.join(__dirname, 'frontend')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Critical server error occurred' });
});

// =====================================================================
// BOOTSTRAP EXPRESS APP
// =====================================================================
app.listen(PORT, () => {
  console.log(`\n========================================================`);
  console.log(` 🎓 Aura Campus Assistant Chatbot Server Online`);
  console.log(` Running at: http://localhost:${PORT}`);
  console.log(` Environment: Development`);
  console.log(` Database: Simulated MongoDB (Writing to data/*.json)`);
  console.log(`========================================================\n`);
});
