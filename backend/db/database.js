// ═══════════════════════════════════════════════════════════════
//   DATABASE - JSON File Storage
//   Simple, no-compilation-required storage solution
// ═══════════════════════════════════════════════════════════════

const fs = require('fs');
const path = require('path');

// Database file paths
const DB_DIR = path.join(__dirname, 'data');
const HABITS_FILE = path.join(DB_DIR, 'habits.json');
const COMPLETIONS_FILE = path.join(DB_DIR, 'completions.json');
const NOTES_FILE = path.join(DB_DIR, 'notes.json');
const SETTINGS_FILE = path.join(DB_DIR, 'settings.json');

// Default habits
const DEFAULT_HABITS = [
  { id: 1, name: '7-8 hrs sleep', icon: '😴', category: 'health', createdAt: new Date().toISOString() },
  { id: 2, name: 'Eat healthy meals', icon: '🥗', category: 'health', createdAt: new Date().toISOString() },
  { id: 3, name: 'Gym', icon: '💪', category: 'fitness', createdAt: new Date().toISOString() },
  { id: 4, name: 'Drink 2L water', icon: '💧', category: 'health', createdAt: new Date().toISOString() },
  { id: 5, name: 'Study', icon: '📚', category: 'learning', createdAt: new Date().toISOString() },
  { id: 6, name: 'No alcohol', icon: '🚫', category: 'avoid', createdAt: new Date().toISOString() },
  { id: 7, name: 'Social media ≤90min', icon: '📱', category: 'avoid', createdAt: new Date().toISOString() },
  { id: 8, name: 'No porn', icon: '🧠', category: 'avoid', createdAt: new Date().toISOString() },
  { id: 9, name: "Plan tomorrow's tasks", icon: '📝', category: 'productivity', createdAt: new Date().toISOString() }
];

// Default settings
const DEFAULT_SETTINGS = {
  darkMode: false,
  soundEnabled: true,
  weekStartsOn: 'monday'
};

// Initialize database
function initDatabase() {
  // Create data directory if it doesn't exist
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
    console.log('📁 Created data directory');
  }

  // Initialize habits file
  if (!fs.existsSync(HABITS_FILE)) {
    writeFile(HABITS_FILE, { habits: DEFAULT_HABITS, lastId: 9 });
    console.log('✅ Initialized habits database with defaults');
  }

  // Initialize completions file
  if (!fs.existsSync(COMPLETIONS_FILE)) {
    writeFile(COMPLETIONS_FILE, { completions: {} });
    console.log('✅ Initialized completions database');
  }

  // Initialize notes file
  if (!fs.existsSync(NOTES_FILE)) {
    writeFile(NOTES_FILE, { notes: {} });
    console.log('✅ Initialized notes database');
  }

  // Initialize settings file
  if (!fs.existsSync(SETTINGS_FILE)) {
    writeFile(SETTINGS_FILE, DEFAULT_SETTINGS);
    console.log('✅ Initialized settings database');
  }

  console.log('🗄️  Database ready!\n');
}

// Read from JSON file
function readFile(filePath) {
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error.message);
    return null;
  }
}

// Write to JSON file
function writeFile(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error(`Error writing ${filePath}:`, error.message);
    return false;
  }
}

// Database access functions
const db = {
  // ===== HABITS =====
  getHabits: () => {
    const data = readFile(HABITS_FILE);
    return data ? data.habits : [];
  },

  getHabitById: (id) => {
    const data = readFile(HABITS_FILE);
    return data ? data.habits.find(h => h.id === parseInt(id)) : null;
  },

  createHabit: (habit) => {
    const data = readFile(HABITS_FILE);
    if (!data) return null;

    const newHabit = {
      id: ++data.lastId,
      name: habit.name,
      icon: habit.icon || '🎯',
      category: habit.category || 'general',
      createdAt: new Date().toISOString()
    };

    data.habits.push(newHabit);
    writeFile(HABITS_FILE, data);
    return newHabit;
  },

  updateHabit: (id, updates) => {
    const data = readFile(HABITS_FILE);
    if (!data) return null;

    const index = data.habits.findIndex(h => h.id === parseInt(id));
    if (index === -1) return null;

    data.habits[index] = {
      ...data.habits[index],
      ...updates,
      id: parseInt(id), // Ensure ID doesn't change
      updatedAt: new Date().toISOString()
    };

    writeFile(HABITS_FILE, data);
    return data.habits[index];
  },

  deleteHabit: (id) => {
    const data = readFile(HABITS_FILE);
    if (!data) return null;

    const index = data.habits.findIndex(h => h.id === parseInt(id));
    if (index === -1) return null;

    const deleted = data.habits.splice(index, 1)[0];
    writeFile(HABITS_FILE, data);

    // Also clean up completions for this habit
    const completionsData = readFile(COMPLETIONS_FILE);
    if (completionsData) {
      Object.keys(completionsData.completions).forEach(date => {
        delete completionsData.completions[date][id];
      });
      writeFile(COMPLETIONS_FILE, completionsData);
    }

    return deleted;
  },

  reorderHabits: (orderedIds) => {
    const data = readFile(HABITS_FILE);
    if (!data) return null;

    const reordered = orderedIds.map(id => 
      data.habits.find(h => h.id === parseInt(id))
    ).filter(Boolean);

    // Add any habits not in the ordered list at the end
    data.habits.forEach(habit => {
      if (!orderedIds.includes(habit.id)) {
        reordered.push(habit);
      }
    });

    data.habits = reordered;
    writeFile(HABITS_FILE, data);
    return data.habits;
  },

  // ===== COMPLETIONS =====
  getCompletions: () => {
    const data = readFile(COMPLETIONS_FILE);
    return data ? data.completions : {};
  },

  getCompletionsForDate: (date) => {
    const data = readFile(COMPLETIONS_FILE);
    return data ? data.completions[date] || {} : {};
  },

  getCompletionsForRange: (startDate, endDate) => {
    const data = readFile(COMPLETIONS_FILE);
    if (!data) return {};

    const result = {};
    const start = new Date(startDate);
    const end = new Date(endDate);

    Object.keys(data.completions).forEach(date => {
      const d = new Date(date);
      if (d >= start && d <= end) {
        result[date] = data.completions[date];
      }
    });

    return result;
  },

  toggleCompletion: (date, habitId) => {
    const data = readFile(COMPLETIONS_FILE);
    if (!data) return null;

    if (!data.completions[date]) {
      data.completions[date] = {};
    }

    data.completions[date][habitId] = !data.completions[date][habitId];
    writeFile(COMPLETIONS_FILE, data);

    return {
      date,
      habitId,
      completed: data.completions[date][habitId]
    };
  },

  setCompletion: (date, habitId, completed) => {
    const data = readFile(COMPLETIONS_FILE);
    if (!data) return null;

    if (!data.completions[date]) {
      data.completions[date] = {};
    }

    data.completions[date][habitId] = completed;
    writeFile(COMPLETIONS_FILE, data);

    return {
      date,
      habitId,
      completed
    };
  },

  bulkSetCompletions: (date, completions) => {
    const data = readFile(COMPLETIONS_FILE);
    if (!data) return null;

    data.completions[date] = completions;
    writeFile(COMPLETIONS_FILE, data);

    return data.completions[date];
  },

  // ===== NOTES =====
  getNotes: () => {
    const data = readFile(NOTES_FILE);
    return data ? data.notes : {};
  },

  getNoteForDate: (date) => {
    const data = readFile(NOTES_FILE);
    return data ? data.notes[date] || '' : '';
  },

  saveNote: (date, content) => {
    const data = readFile(NOTES_FILE);
    if (!data) return null;

    data.notes[date] = content;
    writeFile(NOTES_FILE, data);

    return { date, content };
  },

  deleteNote: (date) => {
    const data = readFile(NOTES_FILE);
    if (!data) return null;

    const deleted = data.notes[date];
    delete data.notes[date];
    writeFile(NOTES_FILE, data);

    return { date, content: deleted };
  },

  // ===== SETTINGS =====
  getSettings: () => {
    return readFile(SETTINGS_FILE) || DEFAULT_SETTINGS;
  },

  updateSettings: (updates) => {
    const data = readFile(SETTINGS_FILE) || DEFAULT_SETTINGS;
    const updated = { ...data, ...updates };
    writeFile(SETTINGS_FILE, updated);
    return updated;
  },

  // ===== STATISTICS =====
  getStats: () => {
    const habits = db.getHabits();
    const completions = db.getCompletions();

    // Calculate statistics
    let totalCompleted = 0;
    let bestDayProgress = 0;
    let currentStreak = 0;
    const dailyProgress = {};

    // Sort dates in descending order
    const dates = Object.keys(completions).sort((a, b) => 
      new Date(b) - new Date(a)
    );

    dates.forEach(date => {
      const dayCompletions = completions[date];
      const completed = habits.filter(h => dayCompletions[h.id]).length;
      const progress = habits.length > 0 ? (completed / habits.length) * 100 : 0;

      totalCompleted += completed;
      dailyProgress[date] = Math.round(progress);

      if (progress > bestDayProgress) {
        bestDayProgress = progress;
      }
    });

    // Calculate streak (consecutive days with >= 70% completion)
    const today = new Date();
    let checkDate = new Date(today);

    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0];
      const dayCompletions = completions[dateStr] || {};
      const completed = habits.filter(h => dayCompletions[h.id]).length;
      const progress = habits.length > 0 ? (completed / habits.length) * 100 : 0;

      if (progress >= 70) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }

      if (currentStreak > 365) break; // Safety limit
    }

    // Weekly average
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay() + 1);
    let weeklyTotal = 0;

    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      weeklyTotal += dailyProgress[dateStr] || 0;
    }

    return {
      totalHabits: habits.length,
      totalCompleted,
      currentStreak,
      bestDayProgress: Math.round(bestDayProgress),
      weeklyAverage: Math.round(weeklyTotal / 7),
      daysTracked: dates.length
    };
  },

  // ===== RESET =====
  resetToDefaults: () => {
    writeFile(HABITS_FILE, { habits: DEFAULT_HABITS, lastId: 9 });
    writeFile(COMPLETIONS_FILE, { completions: {} });
    writeFile(NOTES_FILE, { notes: {} });
    writeFile(SETTINGS_FILE, DEFAULT_SETTINGS);
    return { message: 'Database reset to defaults' };
  },

  // ===== EXPORT/IMPORT =====
  exportAll: () => {
    return {
      habits: db.getHabits(),
      completions: db.getCompletions(),
      notes: db.getNotes(),
      settings: db.getSettings(),
      exportedAt: new Date().toISOString()
    };
  },

  importAll: (data) => {
    if (data.habits) {
      const maxId = Math.max(...data.habits.map(h => h.id), 0);
      writeFile(HABITS_FILE, { habits: data.habits, lastId: maxId });
    }
    if (data.completions) {
      writeFile(COMPLETIONS_FILE, { completions: data.completions });
    }
    if (data.notes) {
      writeFile(NOTES_FILE, { notes: data.notes });
    }
    if (data.settings) {
      writeFile(SETTINGS_FILE, data.settings);
    }
    return { message: 'Data imported successfully' };
  }
};

module.exports = { initDatabase, db };