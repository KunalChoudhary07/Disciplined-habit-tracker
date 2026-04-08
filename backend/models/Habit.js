// ═══════════════════════════════════════════════════════════════
//   HABIT MODEL
//   Business logic for habit operations
// ═══════════════════════════════════════════════════════════════

const { db } = require('../db/database');

class Habit {
  // ===== GET ALL HABITS =====
  static getAll(filter = {}) {
    let habits = db.getHabits();

    // Filter by category
    if (filter.category) {
      habits = habits.filter(h => h.category === filter.category);
    }

    // Search by name
    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      habits = habits.filter(h => 
        h.name.toLowerCase().includes(searchLower)
      );
    }

    return habits;
  }

  // ===== GET SINGLE HABIT =====
  static getById(id) {
    return db.getHabitById(id);
  }

  // ===== CREATE HABIT =====
  static create({ name, icon, category }) {
    // Validation
    if (!name || name.trim() === '') {
      throw new Error('Habit name is required');
    }

    if (name.length > 100) {
      throw new Error('Habit name must be less than 100 characters');
    }

    const validCategories = ['health', 'fitness', 'productivity', 'mindfulness', 'learning', 'social', 'avoid', 'general'];
    if (category && !validCategories.includes(category)) {
      throw new Error(`Invalid category. Must be one of: ${validCategories.join(', ')}`);
    }

    return db.createHabit({
      name: name.trim(),
      icon: icon || '🎯',
      category: category || 'general'
    });
  }

  // ===== UPDATE HABIT =====
  static update(id, updates) {
    const habit = db.getHabitById(id);
    if (!habit) {
      return null;
    }

    // Validation
    if (updates.name !== undefined) {
      if (updates.name.trim() === '') {
        throw new Error('Habit name cannot be empty');
      }
      if (updates.name.length > 100) {
        throw new Error('Habit name must be less than 100 characters');
      }
      updates.name = updates.name.trim();
    }

    const validCategories = ['health', 'fitness', 'productivity', 'mindfulness', 'learning', 'social', 'avoid', 'general'];
    if (updates.category && !validCategories.includes(updates.category)) {
      throw new Error(`Invalid category. Must be one of: ${validCategories.join(', ')}`);
    }

    return db.updateHabit(id, updates);
  }

  // ===== DELETE HABIT =====
  static delete(id) {
    const habit = db.getHabitById(id);
    if (!habit) {
      return null;
    }

    return db.deleteHabit(id);
  }

  // ===== REORDER HABITS =====
  static reorder(orderedIds) {
    if (!Array.isArray(orderedIds)) {
      throw new Error('orderedIds must be an array');
    }

    return db.reorderHabits(orderedIds);
  }

  // ===== TOGGLE COMPLETION =====
  static toggleCompletion(habitId, date) {
    const habit = db.getHabitById(habitId);
    if (!habit) {
      throw new Error('Habit not found');
    }

    // Validate date format (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new Error('Invalid date format. Use YYYY-MM-DD');
    }

    return db.toggleCompletion(date, habitId);
  }

  // ===== SET COMPLETION =====
  static setCompletion(habitId, date, completed) {
    const habit = db.getHabitById(habitId);
    if (!habit) {
      throw new Error('Habit not found');
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new Error('Invalid date format. Use YYYY-MM-DD');
    }

    return db.setCompletion(date, habitId, Boolean(completed));
  }

  // ===== GET COMPLETIONS FOR DATE =====
  static getCompletionsForDate(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new Error('Invalid date format. Use YYYY-MM-DD');
    }

    return db.getCompletionsForDate(date);
  }

  // ===== GET COMPLETIONS FOR DATE RANGE =====
  static getCompletionsForRange(startDate, endDate) {
    return db.getCompletionsForRange(startDate, endDate);
  }

  // ===== GET ALL COMPLETIONS =====
  static getAllCompletions() {
    return db.getCompletions();
  }

  // ===== GET DAILY PROGRESS =====
  static getDailyProgress(date) {
    const habits = db.getHabits();
    const completions = db.getCompletionsForDate(date);

    const completed = habits.filter(h => completions[h.id]).length;
    const total = habits.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      date,
      completed,
      total,
      percentage,
      habits: habits.map(h => ({
        id: h.id,
        name: h.name,
        icon: h.icon,
        completed: Boolean(completions[h.id])
      }))
    };
  }

  // ===== GET WEEKLY PROGRESS =====
  static getWeeklyProgress(weekStartDate) {
    const habits = db.getHabits();
    const weekStart = new Date(weekStartDate);
    const days = [];

    for (let i = 0; i < 7; i++) {
      const day = new Date(weekStart);
      day.setDate(weekStart.getDate() + i);
      const dateStr = day.toISOString().split('T')[0];
      
      const completions = db.getCompletionsForDate(dateStr);
      const completed = habits.filter(h => completions[h.id]).length;
      const percentage = habits.length > 0 ? Math.round((completed / habits.length) * 100) : 0;

      days.push({
        date: dateStr,
        dayName: day.toLocaleDateString('en-US', { weekday: 'short' }),
        completed,
        total: habits.length,
        percentage,
        completions
      });
    }

    // Calculate weekly average
    const totalPercentage = days.reduce((sum, d) => sum + d.percentage, 0);
    const weeklyAverage = Math.round(totalPercentage / 7);

    return {
      weekStart: weekStartDate,
      days,
      weeklyAverage,
      habits: habits.map(h => ({
        id: h.id,
        name: h.name,
        icon: h.icon
      }))
    };
  }

  // ===== GET STATISTICS =====
  static getStats() {
    return db.getStats();
  }

  // ===== GET CATEGORIES =====
  static getCategories() {
    return [
      { id: 'health', name: 'Health', icon: '🏥' },
      { id: 'fitness', name: 'Fitness', icon: '💪' },
      { id: 'productivity', name: 'Productivity', icon: '📈' },
      { id: 'mindfulness', name: 'Mindfulness', icon: '🧘' },
      { id: 'learning', name: 'Learning', icon: '📚' },
      { id: 'social', name: 'Social', icon: '👥' },
      { id: 'avoid', name: 'Avoid', icon: '🚫' },
      { id: 'general', name: 'General', icon: '🎯' }
    ];
  }
}

module.exports = Habit;