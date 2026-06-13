# PROJECT SUBMISSION REPORT

---

## 1. Project Title
**Aura: A Context-Aware, Glassmorphic Campus Assistant Chatbot**

---

## 2. Project Objective & Description
The main objective of **Aura** is to provide an interactive, smart, and context-aware chat assistant for college students and prospective candidates. The bot acts as a single point of contact to answer campus-related FAQs, including:
* **Academic Programs**: Undergrad (B.Tech, BCA) and Postgrad (MBA, MCA) courses.
* **Tuition Fee Structure**: Pricing details for specific courses, handled in Indian Rupees (₹).
* **Admissions Info**: Deadlines, eligibility criteria, and portal registrations using JEE Main or State CET ranking scores.
* **Campus Facilities**: Hostel rentals, mess charges, library hours, sports complexes, and locations.
* **Placements & Careers**: Historical hiring statistics, average placement packages (LPA), and top recruiters.
* **Campus Activities**: Events calendar, fests (AuraFest, Technika), and student hackathons.

To deliver a premium experience, Aura includes **multi-turn context awareness** (resolving pronouns like "they" or "it" based on the previous message's intent) and a fully integrated **Admin & Analytics Dashboard** to track, filter, and inspect conversation transcripts and NLU classifications.

---

## 3. Technologies Used
The application is built using a lightweight, modular, and modern web stack:

* **Frontend Layout**: 
  * **HTML5 & Vanilla CSS3**: Constructed a custom glassmorphic layout using modern CSS variables, blurring backdrops, glowing layout gradients, animated message bubbles, custom scrollbars, and a responsive flex/grid structure.
  * **JavaScript (ES6)**: Manages tab-switching, session state caching, typing delays, suggestion chip interactions, user ratings, and dashboard rendering.
  * **Web Speech API**: Integrates native browser Speech Recognition for hands-free dictation commands.
* **Backend Engine**:
  * **Node.js & Express.js**: Handles HTTP routing, middleware (CORS, body parsing), and serves the static frontend workspace on a single port.
* **Natural Language Processing (NLU)**:
  * **Custom Pattern Matcher**: Implements Jaccard token overlap coefficients, pattern regex matching, and context boosters to identify user intents.
* **Database Layer**:
  * **Simulated MongoDB (JSON Store)**: Mimics Mongoose CRUD operations (`findOne`, `findByIdAndUpdate`, `$push` operators) writing to local JSON document files. This ensures the app is highly portable and runs out-of-the-box on any Windows machine without requiring database server configurations.

---

## 4. Screenshots with Explanation

### Welcome Landing Interface
![Aura Bot Welcome Screen](frontend/assets/initial_view_1781355333685.png)
* **Explanation**: The home screen features an interactive chat panel styled with a deep emerald green and gold glassmorphic theme. Upon loading, Aura greets the user (*"Namaste! 🎓..."*) and offers suggestion chips (such as Courses Info, Admission Deadlines, etc.) to prompt conversation choices.

### Intent matching & Response
![Academic Program Details](frontend/assets/courses_info_response_1781355352856.png)
* **Explanation**: When the user clicks the "Courses Info" chip, the custom NLU classifier matches the intent category (`course_info`) and selects a randomized response listing degrees (`B.Tech, BCA, MCA, MBA`) before displaying user feedback thumbs.

### Multi-turn Context Caching
![Context-Aware Fee Query](frontend/assets/fee_response_1781355383222.png)
* **Explanation**: Demonstrating multi-turn context tracking. The user types a relative follow-up question (*"how much do they cost?"*). The NLU matcher identifies the pronoun *"they"*, pulls the context from the previous turn (`course_info`), maps the input to `course_fees`, and returns tuition fees in Indian Rupees (₹) instead of showing a fallback.

### Admin Dashboard & Transcript logs
![Admin Analytics Dashboard](frontend/assets/admin_dashboard_transcript_1781355413561.png)
* **Explanation**: The dashboard parses overall session KPIs (Total sessions, Avg. duration, Satisfaction %) and displays a list of logs. Selecting a row opens the **Transcript Inspector**, which prints user and bot dialog bubbles alongside matched NLU intents, classifier confidence metrics (100%), and recorded thumbs-up feedback.

---

## 5. Project Links
* **Local Codebase Workspace**: [campus-assistant-bot](file:///C:/Users/psalv/.gemini/antigravity-ide/scratch/campus-assistant-bot)
* **API Route Definitions**: [chatRoutes.js](file:///C:/Users/psalv/.gemini/antigravity-ide/scratch/campus-assistant-bot/backend/routes/chatRoutes.js) | [conversationRoutes.js](file:///C:/Users/psalv/.gemini/antigravity-ide/scratch/campus-assistant-bot/backend/routes/conversationRoutes.js)
* **NLU Core Module**: [intentMatcher.js](file:///C:/Users/psalv/.gemini/antigravity-ide/scratch/campus-assistant-bot/backend/utils/intentMatcher.js)
* **Video Walkthrough File**: [aura_indian_version_demo_1781355312429.webp](file:///C:/Users/psalv/.gemini/antigravity-ide/brain/0166ed73-015b-419a-b676-bd7f9e271fb9/aura_indian_version_demo_1781355312429.webp)
* **GitHub Repository (Placeholder)**: `https://github.com/PrakashSalvi/Aura-Campus-Chatbot`
* **Live Demo URL (Placeholder)**: `https://aura-campus-bot.vercel.app`

---

## 6. Conclusion & Summary
This project successfully demonstrates the implementation of a functional, user-centric, and context-aware chatbot for a campus support setting.

### Key Outcomes:
1. **Interactive Simplicity**: Combining modern CSS variables with glassmorphism results in a UI that is highly engaging and responsive across both desktop and mobile platforms.
2. **Context Resolution**: Rule-based NLU parsers can successfully resolve ambiguous pronouns like *"they"* or *"it"* by caching previous dialogue states, mimicking advanced engines.
3. **Data Integrity**: Simulating Mongoose schemas using a local JSON file controller allowed for CRUD storage operations (chat transcripts, session durations, satisfaction feedback logs) without introducing database installation bottlenecks.
4. **Actionable Insights**: The Admin Dashboard provides administrators with statistical overviews of bot performance, highlighting common queries and user satisfaction feedback.
