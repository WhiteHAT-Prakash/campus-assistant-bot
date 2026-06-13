# Aura - Context-Aware Campus Assistant Chatbot

Aura is a professional, context-aware Campus Assistant Chatbot developed as a Node.js college assignment. It features a sleek glassmorphic user interface and an interactive Admin Analytics Dashboard. 

To ensure seamless installation and execution on Windows machines, this application uses a lightweight local JSON-based document store that mirrors MongoDB's schema and API operations.

---

## 🚀 Key Features

1. **Context-Aware NLU Engine**: Remembers conversation states to resolve relative pronouns (e.g. asking "what courses are available?" followed by "how much do they cost?" correctly references "course_fees" instead of triggering a fallback).
2. **Interactive Suggestion Chips**: Offers contextual prompts to direct users through conversations.
3. **Natural Typing Cadence**: Displays a subtle "Aura is typing..." micro-animation with custom delays before responding.
4. **User Satisfaction Feedback**: Allows rating responses with Thumbs-up/Thumbs-down indicators which record satisfaction comments.
5. **Speech Recognition Mock**: Features a simulated and native web speech-to-text input pipeline.
6. **Unified Admin & Analytics Dashboard**:
   - Displays KPIs (Total Sessions, Avg. Session Duration, Active Intents, Satisfaction Pct).
   - Lists previous conversation records with sorting and search filters.
   - Includes a **Transcript Inspector** to view dynamic logs of selected chat traces, metadata fields, and intent confidence ratios.

---

## 📂 Code Structure

```
campus-assistant-bot/
├── backend/
│   ├── server.js                 # Express Application Entrypoint
│   ├── config/
│   │   └── db.js                 # Simulated JSON MongoDB Controller
│   ├── controllers/
│   │   ├── chatController.js     # /api/chat routing controller
│   │   └── conversationController.js # /api/conversation details & feedback
│   ├── routes/
│   │   ├── chatRoutes.js         # Chat route configuration
│   │   └── conversationRoutes.js # History and feedback route configurations
│   └── utils/
│       ├── intentMatcher.js      # Token matching and context-aware NLU
│       └── responseGenerator.js  # Dynamic response picker
├── frontend/
│   ├── index.html                # Unified Chat and Dashboard Interface
│   ├── styles.css                # Custom glassmorphic styling
│   └── script.js                 # Frontend network and component logic
├── package.json                  # Dependencies (Express, CORS, Dotenv)
├── .env                          # Local environment settings
├── .gitignore                    # Ignored folders (node_modules, local data)
└── README.md                     # Documentation
```

---

## 🗄️ Database Schemas (Simulated MongoDB)

### Conversations Collection (`conversations.json`)
```json
{
  "_id": "conv_1718284800000_abcde",
  "userId": "user_xyz123",
  "sessionId": "sess_1718284800000_fghij",
  "timestamp": "2026-06-13T17:56:59.000Z",
  "messages": [
    {
      "id": "msg_1718284810000_u",
      "type": "user",
      "text": "What courses do you have?",
      "intent": "course_info",
      "confidence": 0.85,
      "timestamp": "2026-06-13T17:57:10.000Z"
    },
    {
      "id": "msg_1718284811000_b",
      "type": "bot",
      "text": "We offer premium programs including B.Tech, BCA, MBA, and various certificate programs.",
      "intent": "course_info",
      "confidence": 0.85,
      "timestamp": "2026-06-13T17:57:11.000Z"
    }
  ],
  "metadata": {
    "duration": 11,
    "userSatisfaction": "positive",
    "feedbackRating": 1,
    "feedbackComment": "Helpful response",
    "endReason": "completed"
  }
}
```

### Intents Collection (`intents.json`)
```json
{
  "_id": "int_4",
  "intent": "course_info",
  "patterns": [
    "what courses are available",
    "what can i study",
    "available programs",
    "degrees offered"
  ],
  "responses": [
    "We offer premium programs including B.Tech (Computer Science, Electronics), BCA, MBA, and various professional certificate programs.",
    "You can choose from our undergraduate programs (B.Tech, BCA), post-graduate programs (MBA), and short-term tech certificate courses."
  ],
  "context": "",
  "category": "academics"
}
```

---

## 🔌 API Endpoints

### 1. Interact with Chatbot
* **URL**: `POST /api/chat`
* **Request Body**:
  ```json
  {
    "message": "Hi, I need help with admissions",
    "sessionId": "sess_1718284800000_abcde",
    "userId": "user_xyz123"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "response": "Admissions are open from June to August. You can apply online at admissions.university.edu",
    "intent": "admission",
    "confidence": 0.9,
    "sessionId": "sess_1718284800000_abcde"
  }
  ```

### 2. Fetch Session History
* **URL**: `GET /api/conversation/:sessionId`
* **Success Response (200 OK)**: Returns the matching Conversation JSON object.

### 3. Record Feedback
* **URL**: `POST /api/feedback`
* **Request Body**:
  ```json
  {
    "sessionId": "sess_1718284800000_abcde",
    "rating": 1,
    "comment": "Very detailed instructions, thank you!"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  { "success": true, "message": "Feedback stored successfully" }
  ```

### 4. Fetch Capabilities
* **URL**: `GET /api/intents`
* **Success Response (200 OK)**: Returns an array of all available intents.

### 5. Fetch Session Logs (For Admin Dashboard)
* **URL**: `GET /api/conversations`
* **Success Response (200 OK)**: Returns an array of all conversation sessions sorted by date.

---

## 🛠️ Local Setup Guide

1. **Install Node.js**: Ensure Node.js (v14 or higher) is installed.
2. **Install Dependencies**:
   Open a terminal in the project folder and run:
   ```bash
   npm install
   ```
   *(On Windows systems blocking script execution, run `npm.cmd install`)*
3. **Launch Server**:
   Run the development script:
   ```bash
   npm start
   ```
4. **Access the Chatbot**:
   Open a browser and navigate to: [http://localhost:3000](http://localhost:3000)

---

## 🧪 Testing Scenarios

1. **Greeting Flow**: Try inputs like `"hello"`, `"hi"`, or `"help"`. Aura should greet you and display suggestion chips.
2. **Contextual Tracking (Multi-turn)**:
   * Input: `"what courses can i study?"` (Matches Academics)
   * Follow-up Input: `"how much do they cost?"` (Successfully references `course_fees` using `course_info` context).
3. **Error Handling & Fallbacks**: Input random characters or nonsense like `"xyzzy"`. Aura will reply with alternative suggestions and guidance on what to ask.
4. **Dashboard Synchronization**: Submit feedback (thumbs-up/down) inside the chat, click on the **Admin Dashboard** tab, and observe session logs update instantly.
