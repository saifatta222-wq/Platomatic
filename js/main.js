/* =============================================
   PLATOMATIC — Main JavaScript
   ============================================= */

'use strict';

// =============================================
// NAVIGATION SYSTEM
// =============================================

const PAGES = ['home', 'about', 'effects', 'quiz', 'solutions', 'connect'];

/**
 * Navigate to a named page.
 * @param {string} pageName - One of the PAGES values.
 */
function navigate(pageName) {
  if (!PAGES.includes(pageName)) return;

  // Hide all pages
  PAGES.forEach(name => {
    const el = document.getElementById('page-' + name);
    if (el) el.classList.remove('active');
  });

  // Show the target page
  const target = document.getElementById('page-' + pageName);
  if (target) target.classList.add('active');

  // Update nav link active states
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    if (link.dataset.page === pageName) {
      link.classList.add('active');
    }
  });

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Re-initialize the quiz if navigating to it
  if (pageName === 'quiz') {
    initQuiz();
  }

  // Update browser URL hash (for bookmarking)
  history.pushState({ page: pageName }, '', '#' + pageName);
}

/**
 * Toggle the mobile hamburger menu.
 */
function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  if (!menu) return;
  menu.classList.toggle('open');
}

/**
 * Close the mobile menu (called after a link tap).
 */
function closeMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  if (menu) menu.classList.remove('open');
}

// Handle browser back/forward navigation
window.addEventListener('popstate', (event) => {
  const page = event.state?.page || 'home';
  navigate(page);
});

// Handle initial page load via hash
function handleInitialRoute() {
  const hash = window.location.hash.replace('#', '');
  const page = PAGES.includes(hash) ? hash : 'home';
  navigate(page);
}

// =============================================
// QUIZ SYSTEM
// =============================================

const QUIZ_QUESTIONS = [
  {
    question: "How many hours of short-form vertical video did you consume in the last 24 hours?",
    options: [
      "None. I am focused on long-term goals.",
      "Less than 30 minutes during breaks.",
      "1 to 3 hours. It helps me \"unwind\".",
      "I've lost count. Everything is a blur."
    ],
    scores: [0, 1, 2, 3]
  },
  {
    question: "How often do you check your phone without a specific reason?",
    options: [
      "Rarely — I use it with intention.",
      "A few times a day.",
      "Every 15 to 30 minutes.",
      "Constantly. I feel anxious without it."
    ],
    scores: [0, 1, 2, 3]
  },
  {
    question: "Can you read a full article or book chapter without switching to another app?",
    options: [
      "Yes, easily and regularly.",
      "Sometimes, if I really focus.",
      "Rarely — I lose focus quickly.",
      "No. My attention won't hold."
    ],
    scores: [0, 1, 2, 3]
  },
  {
    question: "How often do you feel bored and immediately reach for your phone?",
    options: [
      "Almost never — I enjoy quiet.",
      "Occasionally.",
      "Most of the time.",
      "Every single time."
    ],
    scores: [0, 1, 2, 3]
  },
  {
    question: "When was the last time you spent an hour with zero digital interaction?",
    options: [
      "Yesterday or today.",
      "Within the past week.",
      "I can't remember clearly.",
      "That has never happened."
    ],
    scores: [0, 1, 2, 3]
  }
];

const QUIZ_RESULTS = [
  {
    range: [0, 20],
    label: "Cognitively Sovereign",
    desc: "Your relationship with technology is intentional and healthy. You maintain strong focus and avoid compulsive digital behaviors. Keep protecting your attention.",
    icon: "verified"
  },
  {
    range: [21, 45],
    label: "Mild Digital Dependency",
    desc: "You show some early signs of digital over-reliance. Your focus is still largely intact, but developing stronger boundaries now will prevent deeper erosion.",
    icon: "warning"
  },
  {
    range: [46, 70],
    label: "Moderate Brain Rot",
    desc: "Your attention architecture is showing significant strain. Short-form content has begun rewiring your reward loops. Structured detox protocols are recommended.",
    icon: "priority_high"
  },
  {
    range: [71, 100],
    label: "Severe Cognitive Fragility",
    desc: "Your dopamine receptors are heavily conditioned by digital stimuli. Immediate and consistent intervention is necessary to restore baseline cognitive function.",
    icon: "dangerous"
  }
];

// Quiz state
let quizState = {
  currentQuestion: 0,
  totalScore: 0,
  answered: false
};

/**
 * Initialize (or reset) the quiz to question 1.
 */
function initQuiz() {
  quizState = { currentQuestion: 0, totalScore: 0, answered: false };

  const container  = document.getElementById('quiz-container');
  const results    = document.getElementById('quiz-results');

  if (container) container.classList.remove('quiz-hidden');
  if (results)   results.classList.add('quiz-hidden');

  renderQuestion();
}

/**
 * Render the current question and its options.
 */
function renderQuestion() {
  const q     = QUIZ_QUESTIONS[quizState.currentQuestion];
  const total = QUIZ_QUESTIONS.length;
  const idx   = quizState.currentQuestion;
  const pct   = Math.round((idx / total) * 100);

  // Update progress
  const labelEl = document.getElementById('quiz-label');
  const pctEl   = document.getElementById('quiz-pct');
  const barEl   = document.getElementById('quiz-bar');

  if (labelEl) labelEl.textContent = `Question ${String(idx + 1).padStart(2, '0')} / ${total}`;
  if (pctEl)   pctEl.textContent   = `${pct}% Complete`;
  if (barEl)   barEl.style.width   = `${pct}%`;

  // Update question text
  const questionEl = document.getElementById('quiz-question');
  if (questionEl) questionEl.textContent = q.question;

  // Render options
  const optionsEl = document.getElementById('quiz-options');
  if (!optionsEl) return;

  optionsEl.innerHTML = '';

  q.options.forEach((text, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option';
    btn.setAttribute('data-index', i);
    btn.innerHTML = `
      <div class="quiz-option-inner">
        <span class="quiz-opt-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="quiz-opt-text">${text}</span>
      </div>
      <span class="material-symbols-outlined quiz-opt-arrow">arrow_forward</span>
    `;
    btn.addEventListener('click', () => selectAnswer(i, q.scores[i]));
    optionsEl.appendChild(btn);
  });
}

/**
 * Handle an answer selection.
 * @param {number} optionIndex - 0-based index of chosen option.
 * @param {number} score - Score value for this answer.
 */
function selectAnswer(optionIndex, score) {
  if (quizState.answered) return;
  quizState.answered = true;
  quizState.totalScore += score;

  // Highlight selected option, disable all
  const options = document.querySelectorAll('.quiz-option');
  options.forEach((btn, i) => {
    if (i === optionIndex) btn.classList.add('selected');
    btn.style.pointerEvents = 'none';
  });

  // Advance after a short delay for visual feedback
  setTimeout(() => {
    quizState.currentQuestion++;
    if (quizState.currentQuestion < QUIZ_QUESTIONS.length) {
      quizState.answered = false;
      renderQuestion();
    } else {
      showQuizResults();
    }
  }, 650);
}

/**
 * Calculate and display the quiz result.
 */
function showQuizResults() {
  const container = document.getElementById('quiz-container');
  const results   = document.getElementById('quiz-results');

  if (container) container.classList.add('quiz-hidden');
  if (results)   results.classList.remove('quiz-hidden');

  // Update progress to 100%
  const labelEl = document.getElementById('quiz-label');
  const pctEl   = document.getElementById('quiz-pct');
  const barEl   = document.getElementById('quiz-bar');

  if (labelEl) labelEl.textContent = 'Complete';
  if (pctEl)   pctEl.textContent   = '100% Complete';
  if (barEl)   barEl.style.width   = '100%';

  // Calculate percentage
  const maxScore = QUIZ_QUESTIONS.length * 3;
  const pct      = Math.round((quizState.totalScore / maxScore) * 100);

  // Find the matching result tier
  const tier = QUIZ_RESULTS.find(r => pct >= r.range[0] && pct <= r.range[1])
    || QUIZ_RESULTS[QUIZ_RESULTS.length - 1];

  // Populate result elements
  const scoreEl = document.getElementById('result-score');
  const labelR  = document.getElementById('result-label');
  const descEl  = document.getElementById('result-desc');
  const iconEl  = document.getElementById('result-icon');

  if (scoreEl) scoreEl.textContent = `${pct}%`;
  if (labelR)  labelR.textContent  = tier.label;
  if (descEl)  descEl.textContent  = tier.desc;
  if (iconEl)  iconEl.textContent  = tier.icon;
}

/**
 * Reset the quiz (called from the Retake button).
 */
function resetQuiz() {
  initQuiz();
}

// =============================================
// CONNECT PAGE — EMAIL SUBSCRIBE
// =============================================

/**
 * Handle newsletter email subscription.
 */
function subscribeEmail() {
  const input = document.getElementById('email-input');
  if (!input) return;

  const email = input.value.trim();
  const isValid = email.length > 0 && email.includes('@') && email.includes('.');

  if (isValid) {
    input.value = '';
    input.placeholder = 'Subscribed ✓';
    input.disabled = true;
    setTimeout(() => {
      input.placeholder = 'Email';
      input.disabled = false;
    }, 4000);
  } else {
    // Brief shake animation for invalid input
    input.style.outline = '1px solid rgba(255, 180, 171, 0.6)';
    setTimeout(() => {
      input.style.outline = '';
    }, 2000);
  }
}

// Allow pressing Enter in the email field
document.addEventListener('DOMContentLoaded', () => {
  const emailInput = document.getElementById('email-input');
  if (emailInput) {
    emailInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') subscribeEmail();
    });
  }
});

// =============================================
// SCROLL — NAV SHADOW
// =============================================

/**
 * Slightly darken the navbar on scroll to improve contrast.
 */
function handleNavScroll() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  if (window.scrollY > 20) {
    nav.style.borderBottom = '1px solid rgba(78, 67, 85, 0.1)';
  } else {
    nav.style.borderBottom = 'none';
  }
}

window.addEventListener('scroll', handleNavScroll, { passive: true });

// =============================================
// INITIALISATION
// =============================================

document.addEventListener('DOMContentLoaded', () => {
  handleInitialRoute();
  initQuiz();
});
