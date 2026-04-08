// ═══════════════════════════════════════════════════════════════
//   HABITS ROUTES
//   REST API endpoints for habit management
// ═══════════════════════════════════════════════════════════════

const express = require('express');
const router = express.Router();
const Habit = require('../models/Habit');
const { db } = require('../db/database');

// ===== GET ALL HABITS =====
// GET /api/habits
router.get('/', (req, res) => {
  try {
    const { category, search } = req.query;
    const habits = Habit.getAll({ category, search });

    res.json({
      success: true,
      count: habits.length,
      data: habits
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching habits',
      error: error.message
    });
  }
});

// ===== GET CATEGORIES =====
// GET /api/habits/categories
router.get('/categories', (req, res) => {
  try {
    const categories = Habit.getCategories();
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching categories',
      error: error.message
    });
  }
});

// ===== GET STATISTICS =====
// GET /api/habits/stats
router.get('/stats', (req, res) => {
  try {
    const stats = Habit.getStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
});

// ===== GET DAILY PROGRESS =====
// GET /api/habits/daily/:date
router.get('/daily/:date', (req, res) => {
  try {
    const { date } = req.params;
    const progress = Habit.getDailyProgress(date);

    res.json({
      success: true,
      data: progress
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// ===== GET WEEKLY PROGRESS =====
// GET /api/habits/weekly/:weekStart
router.get('/weekly/:weekStart', (req, res) => {
  try {
    const { weekStart } = req.params;
    const progress = Habit.getWeeklyProgress(weekStart);

    res.json({
      success: true,
      data: progress
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// ===== GET ALL COMPLETIONS =====
// GET /api/habits/completions
router.get('/completions', (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let completions;
    if (startDate && endDate) {
      completions = Habit.getCompletionsForRange(startDate, endDate);
    } else {
      completions = Habit.getAllCompletions();
    }

    res.json({
      success: true,
      data: completions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching completions',
      error: error.message
    });
  }
});

// ===== GET COMPLETIONS FOR DATE =====
// GET /api/habits/completions/:date
router.get('/completions/:date', (req, res) => {
  try {
    const { date } = req.params;
    const completions = Habit.getCompletionsForDate(date);

    res.json({
      success: true,
      date,
      data: completions
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// ===== GET SINGLE HABIT =====
// GET /api/habits/:id
router.get('/:id', (req, res) => {
  try {
    const habit = Habit.getById(req.params.id);

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: 'Habit not found'
      });
    }

    res.json({
      success: true,
      data: habit
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching habit',
      error: error.message
    });
  }
});

// ===== CREATE HABIT =====
// POST /api/habits
router.post('/', (req, res) => {
  try {
    const { name, icon, category } = req.body;
    const habit = Habit.create({ name, icon, category });

    res.status(201).json({
      success: true,
      message: 'Habit created successfully',
      data: habit
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// ===== UPDATE HABIT =====
// PUT /api/habits/:id
router.put('/:id', (req, res) => {
  try {
    const { name, icon, category } = req.body;
    const habit = Habit.update(req.params.id, { name, icon, category });

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: 'Habit not found'
      });
    }

    res.json({
      success: true,
      message: 'Habit updated successfully',
      data: habit
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// ===== DELETE HABIT =====
// DELETE /api/habits/:id
router.delete('/:id', (req, res) => {
  try {
    const habit = Habit.delete(req.params.id);

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: 'Habit not found'
      });
    }

    res.json({
      success: true,
      message: 'Habit deleted successfully',
      data: habit
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting habit',
      error: error.message
    });
  }
});

// ===== REORDER HABITS =====
// PUT /api/habits/reorder
router.put('/reorder', (req, res) => {
  try {
    const { orderedIds } = req.body;
    const habits = Habit.reorder(orderedIds);

    res.json({
      success: true,
      message: 'Habits reordered successfully',
      data: habits
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// ===== TOGGLE HABIT COMPLETION =====
// PATCH /api/habits/:id/toggle/:date
router.patch('/:id/toggle/:date', (req, res) => {
  try {
    const { id, date } = req.params;
    const result = Habit.toggleCompletion(parseInt(id), date);

    res.json({
      success: true,
      message: `Habit marked as ${result.completed ? 'completed' : 'incomplete'}`,
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// ===== SET HABIT COMPLETION =====
// PUT /api/habits/:id/complete/:date
router.put('/:id/complete/:date', (req, res) => {
  try {
    const { id, date } = req.params;
    const { completed } = req.body;
    const result = Habit.setCompletion(parseInt(id), date, completed);

    res.json({
      success: true,
      message: `Habit completion set`,
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// ===== BULK SET COMPLETIONS =====
// PUT /api/habits/completions/:date
router.put('/completions/:date', (req, res) => {
  try {
    const { date } = req.params;
    const { completions } = req.body;

    const result = db.bulkSetCompletions(date, completions);

    res.json({
      success: true,
      message: 'Completions updated',
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// ===== NOTES ROUTES =====

// GET /api/habits/notes/:date
router.get('/notes/:date', (req, res) => {
  try {
    const { date } = req.params;
    const note = db.getNoteForDate(date);

    res.json({
      success: true,
      data: { date, content: note }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching note',
      error: error.message
    });
  }
});

// PUT /api/habits/notes/:date
router.put('/notes/:date', (req, res) => {
  try {
    const { date } = req.params;
    const { content } = req.body;

    const result = db.saveNote(date, content || '');

    res.json({
      success: true,
      message: 'Note saved',
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// DELETE /api/habits/notes/:date
router.delete('/notes/:date', (req, res) => {
  try {
    const { date } = req.params;
    const result = db.deleteNote(date);

    res.json({
      success: true,
      message: 'Note deleted',
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// ===== SETTINGS ROUTES =====

// GET /api/habits/settings
router.get('/settings', (req, res) => {
  try {
    const settings = db.getSettings();
    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching settings',
      error: error.message
    });
  }
});

// PUT /api/habits/settings
router.put('/settings', (req, res) => {
  try {
    const settings = db.updateSettings(req.body);
    res.json({
      success: true,
      message: 'Settings updated',
      data: settings
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// ===== EXPORT/IMPORT =====

// GET /api/habits/export
router.get('/export', (req, res) => {
  try {
    const data = db.exportAll();
    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error exporting data',
      error: error.message
    });
  }
});

// POST /api/habits/import
router.post('/import', (req, res) => {
  try {
    const result = db.importAll(req.body);
    res.json({
      success: true,
      message: result.message
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error importing data',
      error: error.message
    });
  }
});

// ===== RESET =====
// POST /api/habits/reset
router.post('/reset', (req, res) => {
  try {
    const { confirm } = req.body;

    if (confirm !== 'RESET') {
      return res.status(400).json({
        success: false,
        message: 'Please send { "confirm": "RESET" } to confirm reset'
      });
    }

    const result = db.resetToDefaults();
    res.json({
      success: true,
      message: result.message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error resetting database',
      error: error.message
    });
  }
});

module.exports = router;