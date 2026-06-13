// ==========================================================================
// AURA CLIENT CONTROLLER
// ==========================================================================

const API_BASE = '/api';
let sessionId = null;
let userId = null;
let activeTab = 'chat';
let conversationsList = [];
let voiceActive = false;
let recognition = null;

// On Initialization
document.addEventListener('DOMContentLoaded', () => {
  initSession();
  initVoiceRecognition();
  loadInitialGreeting();
});

// 1. Session Manager
function initSession() {
  // Try to load existing session
  sessionId = localStorage.getItem('aura_session_id');
  userId = localStorage.getItem('aura_user_id');

  if (!sessionId) {
    sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    userId = 'user_' + Math.random().toString(36).substr(2, 6);
    localStorage.setItem('aura_session_id', sessionId);
    localStorage.setItem('aura_user_id', userId);
  }
}

function restartSession() {
  sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
  localStorage.setItem('aura_session_id', sessionId);
  
  // Clear chat box UI
  const messagesBox = document.getElementById('chat-messages');
  messagesBox.innerHTML = '';
  
  loadInitialGreeting();
}

// 2. Navigation & Tabs
function switchTab(tab) {
  activeTab = tab;
  
  // Update nav buttons UI
  document.getElementById('nav-chat').classList.toggle('active', tab === 'chat');
  document.getElementById('nav-admin').classList.toggle('active', tab === 'admin');
  
  // Update content sections UI
  document.getElementById('chat-section').classList.toggle('active-content', tab === 'chat');
  document.getElementById('admin-section').classList.toggle('active-content', tab === 'admin');
  
  if (tab === 'admin') {
    loadAdminDashboardData();
  }
}

// 3. Welcome Message Loader
function loadInitialGreeting() {
  const messagesBox = document.getElementById('chat-messages');
  const greetingText = "Namaste! 🎓 I am Aura, your campus assistant bot. I can answer questions about course structures, admission deadlines, tuition fees (in ₹), hostels, placement packages, and campus fests. How can I assist you today?";
  
  const botMessageHTML = `
    <div class="message-row msg-bot">
      <div class="msg-bubble">
        ${greetingText}
        <span class="msg-time">${formatTime(new Date())}</span>
      </div>
    </div>
  `;
  messagesBox.insertAdjacentHTML('beforeend', botMessageHTML);
  scrollChatToBottom();
}

// 4. Send Message Flow
function handleInputKeydown(event) {
  if (event.key === 'Enter') {
    submitMessage();
  }
}

function sendSuggestion(text) {
  submitMessage(text);
}

async function submitMessage(customText = '') {
  const chatInput = document.getElementById('chat-input');
  const messageText = customText.trim() || chatInput.value.trim();
  
  if (!messageText) return;
  
  // Clear input box
  if (!customText) {
    chatInput.value = '';
  }

  // Append User message to screen
  appendMessage({
    type: 'user',
    text: messageText,
    timestamp: new Date()
  });

  // Display typing indicator
  showTypingIndicator();

  try {
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: messageText,
        sessionId: sessionId,
        userId: userId
      })
    });

    const data = await response.json();
    
    // Simulate typing delay of 750ms for humanlike cadence
    setTimeout(() => {
      hideTypingIndicator();
      
      if (data.error) {
        appendMessage({
          type: 'bot',
          text: "I'm sorry, I've run into an issue processing your request. Please try again.",
          timestamp: new Date()
        });
      } else {
        appendMessage({
          type: 'bot',
          text: data.response,
          timestamp: new Date(),
          intent: data.intent,
          confidence: data.confidence
        });
      }
    }, 750);

  } catch (err) {
    console.error("Fetch error:", err);
    setTimeout(() => {
      hideTypingIndicator();
      appendMessage({
        type: 'bot',
        text: "It seems the server is offline. Please check your network connection.",
        timestamp: new Date()
      });
    }, 750);
  }
}

// 5. Append message bubble to UI
function appendMessage(msg) {
  const messagesBox = document.getElementById('chat-messages');
  const isBot = msg.type === 'bot';
  const timestampStr = formatTime(msg.timestamp);
  
  let feedbackHTML = '';
  // Provide rating buttons only on Bot messages that are not generic greetings
  if (isBot && msg.intent) {
    const feedbackId = `fb_${Date.now()}`;
    feedbackHTML = `
      <div class="bot-feedback-container" id="${feedbackId}">
        <button class="feedback-btn" onclick="submitUserFeedback('${feedbackId}', 1)" title="Helpful">
          <i class="fa-regular fa-thumbs-up"></i>
        </button>
        <button class="feedback-btn" onclick="submitUserFeedback('${feedbackId}', -1)" title="Not helpful">
          <i class="fa-regular fa-thumbs-down"></i>
        </button>
      </div>
    `;
  }

  const messageHTML = `
    <div class="message-row msg-${msg.type}">
      <div>
        <div class="msg-bubble">
          ${msg.text}
          <span class="msg-time">${timestampStr}</span>
        </div>
        ${feedbackHTML}
      </div>
    </div>
  `;
  
  messagesBox.insertAdjacentHTML('beforeend', messageHTML);
  scrollChatToBottom();
}

// 6. Typing Indicator controls
function showTypingIndicator() {
  const messagesBox = document.getElementById('chat-messages');
  if (document.getElementById('typing-indicator')) return;

  const typingHTML = `
    <div class="typing-row" id="typing-indicator">
      <div class="typing-bubble">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>
  `;
  messagesBox.insertAdjacentHTML('beforeend', typingHTML);
  scrollChatToBottom();
}

function hideTypingIndicator() {
  const indicator = document.getElementById('typing-indicator');
  if (indicator) {
    indicator.remove();
  }
}

function scrollChatToBottom() {
  const messagesBox = document.getElementById('chat-messages');
  messagesBox.scrollTop = messagesBox.scrollHeight;
}

// 7. Submit Feedback API
async function submitUserFeedback(containerId, rating) {
  const container = document.getElementById(containerId);
  const btns = container.querySelectorAll('.feedback-btn');
  
  // Style toggles
  if (rating === 1) {
    btns[0].classList.add('active-up');
    btns[0].innerHTML = '<i class="fa-solid fa-thumbs-up"></i> Helpful';
    btns[1].style.display = 'none';
  } else {
    btns[1].classList.add('active-down');
    btns[1].innerHTML = '<i class="fa-solid fa-thumbs-down"></i> Incorrect';
    btns[0].style.display = 'none';
  }
  
  // Call feedback API
  try {
    let comment = rating === -1 ? prompt("Please let us know how we can improve Aura (optional):") : "Helpful response";
    await fetch(`${API_BASE}/feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        sessionId: sessionId,
        rating: rating,
        comment: comment || ""
      })
    });
  } catch (error) {
    console.error("Feedback submit error:", error);
  }
}

// 8. Voice Recognition (Mock and Web API support)
function initVoiceRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    
    recognition.onstart = () => {
      voiceActive = true;
      document.getElementById('voice-btn').classList.add('active-mic');
    };
    
    recognition.onend = () => {
      voiceActive = false;
      document.getElementById('voice-btn').classList.remove('active-mic');
    };
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      document.getElementById('chat-input').value = transcript;
      submitMessage();
    };
    
    recognition.onerror = (err) => {
      console.warn("Speech API Error:", err.error);
      toggleVoiceMock(); // fallback to simulator
    };
  }
}

function toggleVoiceMock() {
  if (recognition && !voiceActive) {
    try {
      recognition.start();
      return;
    } catch (e) {
      console.warn("Failed starting native speech recognition, falling back to demo.");
    }
  }

  // Voice simulator for environments without mic permissions / compatibility
  const voiceBtn = document.getElementById('voice-btn');
  const inputEl = document.getElementById('chat-input');
  
  if (voiceActive) {
    voiceActive = false;
    voiceBtn.classList.remove('active-mic');
    return;
  }
  
  voiceActive = true;
  voiceBtn.classList.add('active-mic');
  inputEl.placeholder = "Listening to voice input...";
  
  const voicePrompts = [
    "What courses are available here?",
    "When are the admissions deadlines?",
    "Where is the central library?",
    "What is the average placement rate?",
    "Tell me about hostel rooms"
  ];
  
  setTimeout(() => {
    if (!voiceActive) return;
    const randPrompt = voicePrompts[Math.floor(Math.random() * voicePrompts.length)];
    
    // Type prompt out
    let i = 0;
    inputEl.value = "";
    const timer = setInterval(() => {
      if (i < randPrompt.length) {
        inputEl.value += randPrompt.charAt(i);
        i++;
      } else {
        clearInterval(timer);
        setTimeout(() => {
          if (voiceActive) {
            submitMessage();
            voiceActive = false;
            voiceBtn.classList.remove('active-mic');
            inputEl.placeholder = "Type a message or click suggestion chips...";
          }
        }, 500);
      }
    }, 40);
  }, 1000);
}

// ==========================================================================
// ADMIN DASHBOARD & ANALYTICS LOGIC
// ==========================================================================

async function loadAdminDashboardData() {
  try {
    const res = await fetch(`${API_BASE}/conversations`);
    conversationsList = await res.json();
    
    calculateDashboardKPIs(conversationsList);
    renderSessionTable(conversationsList);
  } catch (error) {
    console.error("Dashboard fetch error:", error);
  }
}

function calculateDashboardKPIs(conversations) {
  const total = conversations.length;
  document.getElementById('stat-sessions').innerText = total;

  if (total === 0) {
    document.getElementById('stat-satisfaction').innerText = '0%';
    document.getElementById('stat-duration').innerText = '0s';
    return;
  }

  let positives = 0;
  let ratedCount = 0;
  let totalDuration = 0;

  conversations.forEach(c => {
    totalDuration += c.metadata?.duration || 0;
    if (c.metadata?.userSatisfaction === 'positive') {
      positives++;
      ratedCount++;
    } else if (c.metadata?.userSatisfaction === 'negative') {
      ratedCount++;
    }
  });

  const satPct = ratedCount > 0 ? Math.round((positives / ratedCount) * 100) : 100;
  const avgDuration = Math.round(totalDuration / total);

  document.getElementById('stat-satisfaction').innerText = `${satPct}%`;
  document.getElementById('stat-duration').innerText = `${avgDuration}s`;
}

function renderSessionTable(conversations) {
  const tbody = document.getElementById('session-table-body');
  tbody.innerHTML = '';

  if (conversations.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No records found in database.</td></tr>`;
    return;
  }

  conversations.forEach(c => {
    const date = new Date(c.timestamp).toLocaleString();
    const count = c.messages ? c.messages.length : 0;
    const duration = `${c.metadata?.duration || 0}s`;
    
    let satisfactionBadge = '';
    const satisfaction = c.metadata?.userSatisfaction || 'neutral';
    if (satisfaction === 'positive') {
      satisfactionBadge = '<span class="badge badge-positive">Positive</span>';
    } else if (satisfaction === 'negative') {
      satisfactionBadge = '<span class="badge badge-negative">Negative</span>';
    } else {
      satisfactionBadge = '<span class="badge badge-neutral">Neutral</span>';
    }

    const tr = document.createElement('tr');
    tr.id = `row_${c.sessionId}`;
    tr.innerHTML = `
      <td><span style="font-family: monospace; font-size: 0.8rem;">${c.sessionId.substr(0,12)}...</span></td>
      <td>${date}</td>
      <td>${count} messages</td>
      <td>${duration}</td>
      <td>${satisfactionBadge}</td>
    `;
    tr.onclick = () => viewSessionTranscript(c.sessionId);
    tbody.appendChild(tr);
  });
}

async function viewSessionTranscript(sId) {
  // Highlight active row in table
  const rows = document.querySelectorAll('.session-table tbody tr');
  rows.forEach(r => r.classList.remove('active-row'));
  
  const targetRow = document.getElementById(`row_${sId}`);
  if (targetRow) {
    targetRow.classList.add('active-row');
  }

  // Update UI Panels
  document.getElementById('transcript-placeholder').classList.add('hidden');
  const container = document.getElementById('transcript-chat-container');
  container.classList.remove('hidden');

  document.getElementById('active-session-id').innerText = sId;

  try {
    const res = await fetch(`${API_BASE}/conversation/${sId}`);
    const data = await res.json();

    // Render Transcript bubbles
    const wrapper = document.getElementById('transcript-messages');
    wrapper.innerHTML = '';

    if (data.messages && data.messages.length > 0) {
      data.messages.forEach(msg => {
        const isBot = msg.type === 'bot';
        const infoBadge = isBot && msg.intent
          ? `<div style="font-size: 0.65rem; color: var(--secondary); margin-top: 0.2rem;">Intent: ${msg.intent} | Confidence: ${(msg.confidence * 100).toFixed(0)}%</div>` 
          : '';

        const bubbleHTML = `
          <div class="message-row msg-${msg.type}" style="margin-bottom: 0.8rem;">
            <div class="msg-bubble" style="max-width: 85%; padding: 0.7rem 1rem;">
              ${msg.text}
              ${infoBadge}
              <span class="msg-time" style="font-size: 0.62rem;">${formatTime(new Date(msg.timestamp))}</span>
            </div>
          </div>
        `;
        wrapper.insertAdjacentHTML('beforeend', bubbleHTML);
      });
      
      // Auto scroll transcript box
      wrapper.scrollTop = wrapper.scrollHeight;
    } else {
      wrapper.innerHTML = `<p style="color:var(--text-muted); text-align:center; padding: 1rem;">No conversation logs recorded.</p>`;
    }

    // Render Transcript Info Metadata
    const metadataPanel = document.getElementById('transcript-metadata');
    metadataPanel.innerHTML = `
      <div style="display: grid; grid-template-columns: 1fr 1.2fr; gap: 0.5rem;">
        <div><strong>User ID:</strong> ${data.userId || 'anonymous'}</div>
        <div><strong>Duration:</strong> ${data.metadata?.duration || 0} seconds</div>
        <div><strong>User Satisfaction:</strong> ${data.metadata?.userSatisfaction?.toUpperCase() || 'NEUTRAL'}</div>
        <div><strong>Rating details:</strong> ${data.metadata?.feedbackRating || 'Unrated'}</div>
        <div style="grid-column: span 2; border-top: 1px solid var(--border-light); padding-top: 0.4rem; margin-top: 0.2rem;">
          <strong>Feedback comments:</strong> "${data.metadata?.feedbackComment || 'None provided'}"
        </div>
      </div>
    `;

  } catch (error) {
    console.error("Transcript loading error:", error);
  }
}

function filterConversations() {
  const query = document.getElementById('dashboard-search').value.toLowerCase();
  
  if (!query) {
    renderSessionTable(conversationsList);
    return;
  }

  const filtered = conversationsList.filter(c => {
    const sIdMatch = c.sessionId.toLowerCase().includes(query);
    let msgMatch = false;
    
    if (c.messages) {
      msgMatch = c.messages.some(m => m.text.toLowerCase().includes(query));
    }
    
    return sIdMatch || msgMatch;
  });

  renderSessionTable(filtered);
}

// Helper: Format Time string HH:MM
function formatTime(dateVal) {
  const d = new Date(dateVal);
  let hours = d.getHours();
  let minutes = d.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // 12 instead of 0
  minutes = minutes < 10 ? '0' + minutes : minutes;
  return `${hours}:${minutes} ${ampm}`;
}
