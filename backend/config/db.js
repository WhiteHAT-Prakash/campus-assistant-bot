const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const CONVERSATIONS_FILE = path.join(DATA_DIR, 'conversations.json');
const INTENTS_FILE = path.join(DATA_DIR, 'intents.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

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

// Helper to safely read file
const readJSONFile = (filePath, defaultData = []) => {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
      return defaultData;
    }
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
    return defaultData;
  }
};

// Helper to safely write file
const writeJSONFile = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return true;
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
    return false;
  }
};

// Seed database files if missing
readJSONFile(CONVERSATIONS_FILE, []);
readJSONFile(INTENTS_FILE, defaultIntents);

// Mimic MongoDB / Mongoose Collection Operations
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

  updateOne: (query, updateDoc) => {
    const data = readJSONFile(CONVERSATIONS_FILE, []);
    const idx = data.findIndex(item => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });

    if (idx !== -1) {
      data[idx] = { ...data[idx], ...updateDoc };
      writeJSONFile(CONVERSATIONS_FILE, data);
      return { nModified: 1, ok: 1 };
    }
    return { nModified: 0, ok: 0 };
  },

  findByIdAndUpdate: (id, updateDoc) => {
    const data = readJSONFile(CONVERSATIONS_FILE, []);
    const idx = data.findIndex(item => item._id === id || item.sessionId === id);

    if (idx !== -1) {
      // Handle MongoDB-like $push operators if used
      if (updateDoc.$push) {
        for (let key in updateDoc.$push) {
          if (!data[idx][key]) data[idx][key] = [];
          data[idx][key].push(updateDoc.$push[key]);
        }
        delete updateDoc.$push;
      }
      
      // Expand dotted paths (e.g. "metadata.userSatisfaction": "positive")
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
    const data = readJSONFile(INTENTS_FILE, defaultIntents);
    return data.filter(item => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
  },

  findOne: (query = {}) => {
    const data = readJSONFile(INTENTS_FILE, defaultIntents);
    return data.find(item => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
  },

  create: (doc) => {
    const data = readJSONFile(INTENTS_FILE, defaultIntents);
    const newDoc = {
      _id: `int_${Date.now()}`,
      ...doc
    };
    data.push(newDoc);
    writeJSONFile(INTENTS_FILE, data);
    return newDoc;
  }
};

module.exports = {
  Conversations,
  Intents
};
