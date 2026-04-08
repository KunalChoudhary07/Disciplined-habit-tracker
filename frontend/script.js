// ═══════════════════════════════════════════════════════════════
//   DISCIPLINE OS - Main Application Script
// ═══════════════════════════════════════════════════════════════

// ===== Configuration =====
const API_BASE = '/api/habits';

// ===== Default Habits =====
const DEFAULT_HABITS = [
  { id: 1, name: '7-8 hrs sleep', icon: '😴', category: 'health' },
  { id: 2, name: 'Eat healthy meals', icon: '🥗', category: 'health' },
  { id: 3, name: 'Gym', icon: '💪', category: 'fitness' },
  { id: 4, name: 'Drink 2L water', icon: '💧', category: 'health' },
  { id: 5, name: 'Study', icon: '📚', category: 'learning' },
  { id: 6, name: 'No alcohol', icon: '🚫', category: 'avoid' },
  { id: 7, name: 'Social media ≤90min', icon: '📱', category: 'avoid' },
  { id: 8, name: 'No porn', icon: '🧠', category: 'avoid' },
  { id: 9, name: "Plan tomorrow's tasks", icon: '📝', category: 'productivity' }
];

// ===== Motivational Quotes =====
const QUOTES = [
  { text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" },
  { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { text: "We are what we repeatedly do. Excellence is not an act, but a habit.", author: "Aristotle" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "It's not about having time, it's about making time.", author: "Unknown" },
  { text: "Small daily improvements are the key to staggering long-term results.", author: "Unknown" },
  { text: "Motivation gets you started. Habit keeps you going.", author: "Jim Ryun" },
  { text: "Your habits will determine your future.", author: "Jack Canfield" }
];

// ===== State =====
let habits = [];
let completions = {}; // { 'YYYY-MM-DD': { habitId: true/false } }
let currentWeekStart = getWeekStart(new Date());
let selectedIcon = '🎯';

// ===== DOM Elements =====
const elements = {
  // Daily Habits
  dailyHabits: document.getElementById('daily-habits'),
  dailyProgressFill: document.getElementById('daily-progress-fill'),
  dailyProgressText: document.getElementById('daily-progress-text'),
  currentDate: document.getElementById('current-date'),
  
  // Weekly Table
  weeklyBody: document.getElementById('weekly-body'),
  weekLabel: document.getElementById('week-label'),
  prevWeek: document.getElementById('prev-week'),
  nextWeek: document.getElementById('next-week'),
  weeklyAvgFill: document.getElementById('weekly-avg-fill'),
  weeklyAvgText: document.getElementById('weekly-avg-text'),
  
  // Stats
  statStreak: document.getElementById('stat-streak'),
  statWeekAvg: document.getElementById('stat-week-avg'),
  statBest: document.getElementById('stat-best'),
  statTotal: document.getElementById('stat-total'),
  
  // Quote
  quoteText: document.getElementById('quote-text'),
  
  // Legend
  legendGrid: document.getElementById('legend-grid'),
  
  // Notes
  dailyNotes: document.getElementById('daily-notes'),
  saveNotes: document.getElementById('save-notes'),
  
  // Modal
  habitModal: document.getElementById('habit-modal'),
  habitForm: document.getElementById('habit-form'),
  habitName: document.getElementById('habit-name'),
  habitCategory: document.getElementById('habit-category'),
  iconPicker: document.getElementById('icon-picker'),
  modalClose: document.getElementById('modal-close'),
  modalCancel: document.getElementById('modal-cancel'),
  addHabitBtn: document.getElementById('add-habit-btn'),
  
  // Search
  searchToggle: document.getElementById('search-toggle'),
  searchBar: document.getElementById('search-bar'),
  searchInput: document.getElementById('search-input'),
  searchClose: document.getElementById('search-close'),
  
  // Theme
  themeToggle: document.getElementById('theme-toggle'),
  themeIcon: document.getElementById('theme-icon'),
  
  // Toast
  toast: document.getElementById('toast'),
  
  // FAB
  fab: document.getElementById('fab')
};

// ===== Utility Functions =====
function formatDate(date) {
  return date.toISOString().split('T')[0];
}

function getWeekStart(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}

function getDaysOfWeek(weekStart) {
  const days = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(weekStart);
    day.setDate(weekStart.getDate() + i);
    days.push(day);
  }
  return days;
}

function isToday(date) {
  const today = new Date();
  return formatDate(date) === formatDate(today);
}

function getDayName(date) {
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

function getFullDate(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ===== Storage Functions =====
function loadData() {
  // Load habits
  const storedHabits = localStorage.getItem('discipline_habits');
  habits = storedHabits ? JSON.parse(storedHabits) : [...DEFAULT_HABITS];
  
  // Load completions
  const storedCompletions = localStorage.getItem('discipline_completions');
  completions = storedCompletions ? JSON.parse(storedCompletions) : {};
  
  // Load notes
  const today = formatDate(new Date());
  const storedNotes = localStorage.getItem(`discipline_notes_${today}`);
  if (storedNotes) {
    elements.dailyNotes.value = storedNotes;
  }
  
  // Load theme
  const darkMode = localStorage.getItem('discipline_dark_mode') === 'true';
  if (darkMode) {
    document.body.classList.add('dark-mode');
    elements.themeIcon.className = 'fas fa-sun';
  }
}

function saveHabits() {
  localStorage.setItem('discipline_habits', JSON.stringify(habits));
}

function saveCompletions() {
  localStorage.setItem('discipline_completions', JSON.stringify(completions));
}

function saveNotes() {
  const today = formatDate(new Date());
  localStorage.setItem(`discipline_notes_${today}`, elements.dailyNotes.value);
  showToast('Notes saved!', 'success');
}

// ===== Render Functions =====
function renderDailyHabits() {
  const today = formatDate(new Date());
  const todayCompletions = completions[today] || {};
  
  elements.dailyHabits.innerHTML = habits.map(habit => {
    const isCompleted = todayCompletions[habit.id] || false;
    return `
      <div class="habit-item ${isCompleted ? 'completed' : ''}" data-habit-id="${habit.id}">
        <label class="habit-checkbox">
          <input type="checkbox" ${isCompleted ? 'checked' : ''} 
                 onchange="toggleHabit(${habit.id})">
          <span class="checkbox-custom"></span>
        </label>
        <span class="habit-icon">${habit.icon}</span>
        <span class="habit-name">${escapeHtml(habit.name)}</span>
        <div class="habit-actions">
          <button class="habit-action-btn" onclick="editHabit(${habit.id})" title="Edit">
            <i class="fas fa-pen"></i>
          </button>
          <button class="habit-action-btn delete" onclick="deleteHabit(${habit.id})" title="Delete">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
  
  updateDailyProgress();
}

function renderWeeklyTable() {
  const days = getDaysOfWeek(currentWeekStart);
  
  elements.weeklyBody.innerHTML = days.map(day => {
    const dateStr = formatDate(day);
    const dayCompletions = completions[dateStr] || {};
    const completedCount = habits.filter(h => dayCompletions[h.id]).length;
    const progress = habits.length > 0 ? Math.round((completedCount / habits.length) * 100) : 0;
    
    return `
      <tr class="${isToday(day) ? 'today' : ''}">
        <td class="date-col">
          <div class="date-info">
            <span class="date-day">${getDayName(day)}</span>
            <span class="date-full">${getFullDate(day)}</span>
          </div>
        </td>
        ${habits.slice(0, 9).map(habit => `
          <td>
            <label class="table-checkbox">
              <input type="checkbox" 
                     ${dayCompletions[habit.id] ? 'checked' : ''}
                     onchange="toggleHabitForDate(${habit.id}, '${dateStr}')">
              <span class="checkbox-visual"></span>
            </label>
          </td>
        `).join('')}
        ${habits.length < 9 ? `<td colspan="${9 - habits.length}"></td>` : ''}
        <td>
          <div class="row-progress">
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${progress}%"></div>
            </div>
            <span class="row-progress-text">${progress}%</span>
          </div>
        </td>
      </tr>
    `;
  }).join('');
  
  updateWeekLabel();
  updateWeeklyAverage();
}

function renderLegend() {
  elements.legendGrid.innerHTML = habits.map(habit => `
    <div class="legend-item">
      <span class="legend-icon">${habit.icon}</span>
      <span class="legend-text">${escapeHtml(habit.name)}</span>
    </div>
  `).join('');
}

function updateDailyProgress() {
  const today = formatDate(new Date());
  const todayCompletions = completions[today] || {};
  const completedCount = habits.filter(h => todayCompletions[h.id]).length;
  const progress = habits.length > 0 ? Math.round((completedCount / habits.length) * 100) : 0;
  
  elements.dailyProgressFill.style.width = `${progress}%`;
  elements.dailyProgressText.textContent = `${progress}%`;
  
  // Update color based on progress
  if (progress === 100) {
    elements.dailyProgressFill.style.background = 'linear-gradient(90deg, #00b894, #55efc4)';
    elements.dailyProgressText.textContent = '🎉 100%';
  } else if (progress >= 70) {
    elements.dailyProgressFill.style.background = 'linear-gradient(90deg, #0f7b6c, #7b9e6b)';
  } else {
    elements.dailyProgressFill.style.background = 'linear-gradient(90deg, var(--success), var(--matcha))';
  }
}

function updateWeekLabel() {
  const today = new Date();
  const thisWeekStart = getWeekStart(today);
  
  if (formatDate(currentWeekStart) === formatDate(thisWeekStart)) {
    elements.weekLabel.textContent = 'This Week';
  } else if (formatDate(currentWeekStart) === formatDate(new Date(thisWeekStart.getTime() - 7 * 24 * 60 * 60 * 1000))) {
    elements.weekLabel.textContent = 'Last Week';
  } else {
    elements.weekLabel.textContent = `${getFullDate(currentWeekStart)} - ${getFullDate(new Date(currentWeekStart.getTime() + 6 * 24 * 60 * 60 * 1000))}`;
  }
}

function updateWeeklyAverage() {
  const days = getDaysOfWeek(currentWeekStart);
  let totalProgress = 0;
  
  days.forEach(day => {
    const dateStr = formatDate(day);
    const dayCompletions = completions[dateStr] || {};
    const completedCount = habits.filter(h => dayCompletions[h.id]).length;
    const progress = habits.length > 0 ? (completedCount / habits.length) * 100 : 0;
    totalProgress += progress;
  });
  
  const avgProgress = Math.round(totalProgress / 7);
  elements.weeklyAvgFill.style.width = `${avgProgress}%`;
  elements.weeklyAvgText.textContent = `${avgProgress}%`;
}

function updateStats() {
  // Calculate streak
  let streak = 0;
  let checkDate = new Date();
  
  while (true) {
    const dateStr = formatDate(checkDate);
    const dayCompletions = completions[dateStr] || {};
    const completedCount = habits.filter(h => dayCompletions[h.id]).length;
    const progress = habits.length > 0 ? (completedCount / habits.length) * 100 : 0;
    
    if (progress >= 70) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
    
    if (streak > 365) break;
  }
  
  elements.statStreak.textContent = streak;
  
  // Weekly average
  const days = getDaysOfWeek(currentWeekStart);
  let totalProgress = 0;
  days.forEach(day => {
    const dateStr = formatDate(day);
    const dayCompletions = completions[dateStr] || {};
    const completedCount = habits.filter(h => dayCompletions[h.id]).length;
    totalProgress += habits.length > 0 ? (completedCount / habits.length) * 100 : 0;
  });
  elements.statWeekAvg.textContent = `${Math.round(totalProgress / 7)}%`;
  
  // Best day
  let bestProgress = 0;
  Object.keys(completions).forEach(dateStr => {
    const dayCompletions = completions[dateStr];
    const completedCount = habits.filter(h => dayCompletions[h.id]).length;
    const progress = habits.length > 0 ? (completedCount / habits.length) * 100 : 0;
    if (progress > bestProgress) bestProgress = progress;
  });
  elements.statBest.textContent = `${Math.round(bestProgress)}%`;
  
  // Total completed
  let totalCompleted = 0;
  Object.keys(completions).forEach(dateStr => {
    const dayCompletions = completions[dateStr];
    totalCompleted += habits.filter(h => dayCompletions[h.id]).length;
  });
  elements.statTotal.textContent = totalCompleted;
}

function updateCurrentDate() {
  const today = new Date();
  const options = { weekday: 'long', month: 'short', day: 'numeric' };
  elements.currentDate.textContent = today.toLocaleDateString('en-US', options);
}

function displayRandomQuote() {
  const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  elements.quoteText.textContent = `"${quote.text}"`;
  document.querySelector('.quote-author').textContent = `— ${quote.author}`;
}

// ===== Habit Actions =====
function toggleHabit(habitId) {
  const today = formatDate(new Date());
  if (!completions[today]) {
    completions[today] = {};
  }
  
  completions[today][habitId] = !completions[today][habitId];
  saveCompletions();
  
  // Add completing animation
  const habitItem = document.querySelector(`[data-habit-id="${habitId}"]`);
  if (habitItem) {
    habitItem.classList.add('completing');
    setTimeout(() => habitItem.classList.remove('completing'), 500);
  }
  
  // Play sound
  playSound(completions[today][habitId] ? 'complete' : 'uncomplete');
  
  renderDailyHabits();
  renderWeeklyTable();
  updateStats();
  
  // Check for completion celebration
  const todayCompletions = completions[today];
  const completedCount = habits.filter(h => todayCompletions[h.id]).length;
  if (completedCount === habits.length && habits.length > 0) {
    showToast('🎉 All habits completed! Amazing!', 'success');
    celebrate();
  }
}

function toggleHabitForDate(habitId, dateStr) {
  if (!completions[dateStr]) {
    completions[dateStr] = {};
  }
  
  completions[dateStr][habitId] = !completions[dateStr][habitId];
  saveCompletions();
  
  playSound(completions[dateStr][habitId] ? 'complete' : 'uncomplete');
  
  renderWeeklyTable();
  renderDailyHabits();
  updateStats();
}

function addHabit(name, icon, category) {
  const newHabit = {
    id: Date.now(),
    name: name.trim(),
    icon,
    category
  };
  
  habits.push(newHabit);
  saveHabits();
  
  renderDailyHabits();
  renderWeeklyTable();
  renderLegend();
  
  showToast('Habit added successfully!', 'success');
}

function editHabit(habitId) {
  const habit = habits.find(h => h.id === habitId);
  if (!habit) return;
  
  const newName = prompt('Edit habit name:', habit.name);
  if (newName && newName.trim()) {
    habit.name = newName.trim();
    saveHabits();
    renderDailyHabits();
    renderLegend();
    showToast('Habit updated!', 'success');
  }
}

function deleteHabit(habitId) {
  if (!confirm('Delete this habit? This cannot be undone.')) return;
  
  habits = habits.filter(h => h.id !== habitId);
  saveHabits();
  
  // Clean up completions
  Object.keys(completions).forEach(dateStr => {
    delete completions[dateStr][habitId];
  });
  saveCompletions();
  
  renderDailyHabits();
  renderWeeklyTable();
  renderLegend();
  updateStats();
  
  showToast('Habit deleted', 'info');
}

// ===== Modal Functions =====
function openModal() {
  elements.habitModal.classList.add('active');
  elements.habitName.focus();
  selectedIcon = '🎯';
  document.querySelectorAll('.icon-option').forEach(opt => {
    opt.classList.toggle('active', opt.dataset.icon === selectedIcon);
  });
}

function closeModal() {
  elements.habitModal.classList.remove('active');
  elements.habitForm.reset();
}

// ===== Toast Function =====
function showToast(message, type = 'success') {
  const toast = elements.toast;
  toast.className = `toast ${type} show`;
  toast.querySelector('.toast-message').textContent = message;
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// ===== Sound Effects =====
function playSound(type) {
  if (localStorage.getItem('discipline_sound') === 'false') return;
  
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    if (type === 'complete') {
      oscillator.frequency.setValueAtTime(523, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(659, audioContext.currentTime + 0.1);
      oscillator.frequency.setValueAtTime(784, audioContext.currentTime + 0.2);
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.4);
    } else {
      oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.05, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    }
  } catch (e) {
    // Audio not supported
  }
}

// ===== Celebration Animation =====
function celebrate() {
  const colors = ['#ff6b6b', '#feca57', '#48dbfb', '#ff9ff3', '#54a0ff', '#5f27cd'];
  
  for (let i = 0; i < 50; i++) {
    const confetti = document.createElement('div');
    confetti.style.cssText = `
      position: fixed;
      width: 10px;
      height: 10px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      left: ${Math.random() * 100}vw;
      top: -10px;
      border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
      pointer-events: none;
      z-index: 9999;
      animation: confetti-fall ${2 + Math.random() * 2}s linear forwards;
    `;
    document.body.appendChild(confetti);
    
    setTimeout(() => confetti.remove(), 4000);
  }
  
  // Add animation keyframes if not exists
  if (!document.querySelector('#confetti-style')) {
    const style = document.createElement('style');
    style.id = 'confetti-style';
    style.textContent = `
      @keyframes confetti-fall {
        to {
          transform: translateY(100vh) rotate(${Math.random() * 360}deg);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
  }
}

// ===== Theme Toggle =====
function toggleTheme() {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  localStorage.setItem('discipline_dark_mode', isDark);
  elements.themeIcon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
}

// ===== Event Listeners =====
function setupEventListeners() {
  // Add habit button
  elements.addHabitBtn.addEventListener('click', openModal);
  elements.fab.addEventListener('click', openModal);
  
  // Modal controls
  elements.modalClose.addEventListener('click', closeModal);
  elements.modalCancel.addEventListener('click', closeModal);
  elements.habitModal.addEventListener('click', (e) => {
    if (e.target === elements.habitModal) closeModal();
  });
  
  // Form submission
  elements.habitForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = elements.habitName.value.trim();
    const category = elements.habitCategory.value;
    
    if (name) {
      addHabit(name, selectedIcon, category);
      closeModal();
    }
  });
  
  // Icon picker
  elements.iconPicker.addEventListener('click', (e) => {
    const option = e.target.closest('.icon-option');
    if (option) {
      selectedIcon = option.dataset.icon;
      document.querySelectorAll('.icon-option').forEach(opt => {
        opt.classList.toggle('active', opt === option);
      });
    }
  });
  
  // Week navigation
  elements.prevWeek.addEventListener('click', () => {
    currentWeekStart = new Date(currentWeekStart.getTime() - 7 * 24 * 60 * 60 * 1000);
    renderWeeklyTable();
    updateStats();
  });
  
  elements.nextWeek.addEventListener('click', () => {
    currentWeekStart = new Date(currentWeekStart.getTime() + 7 * 24 * 60 * 60 * 1000);
    renderWeeklyTable();
    updateStats();
  });
  
  // Search toggle
  elements.searchToggle.addEventListener('click', () => {
    elements.searchBar.classList.toggle('active');
    if (elements.searchBar.classList.contains('active')) {
      elements.searchInput.focus();
    }
  });
  
  elements.searchClose.addEventListener('click', () => {
    elements.searchBar.classList.remove('active');
    elements.searchInput.value = '';
    renderDailyHabits();
  });
  
  // Search input
  elements.searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    const habitItems = document.querySelectorAll('.habit-item');
    habitItems.forEach(item => {
      const name = item.querySelector('.habit-name').textContent.toLowerCase();
      item.style.display = name.includes(query) ? 'flex' : 'none';
    });
  });
  
  // Theme toggle
  elements.themeToggle.addEventListener('click', toggleTheme);
  
  // Save notes
  elements.saveNotes.addEventListener('click', saveNotes);
  
  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    // Escape to close modal
    if (e.key === 'Escape' && elements.habitModal.classList.contains('active')) {
      closeModal();
    }
    
    // Ctrl/Cmd + K for search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      elements.searchBar.classList.add('active');
      elements.searchInput.focus();
    }
    
    // Ctrl/Cmd + N for new habit
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
      e.preventDefault();
      openModal();
    }
  });
  
  // Auto-save notes on blur
  elements.dailyNotes.addEventListener('blur', () => {
    const today = formatDate(new Date());
    localStorage.setItem(`discipline_notes_${today}`, elements.dailyNotes.value);
  });
}

// ===== Initialize Application =====
function init() {
  console.log('🎯 Discipline OS initialized');
  
  // Load saved data
  loadData();
  
  // Setup event listeners
  setupEventListeners();
  
  // Initial renders
  updateCurrentDate();
  displayRandomQuote();
  renderDailyHabits();
  renderWeeklyTable();
  renderLegend();
  updateStats();
  
  // Refresh every minute for date updates
  setInterval(() => {
    updateCurrentDate();
  }, 60000);
}

// Start the application
document.addEventListener('DOMContentLoaded', init);