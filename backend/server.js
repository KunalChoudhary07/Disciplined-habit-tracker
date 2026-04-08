// ═══════════════════════════════════════════════════════════════
//   DISCIPLINE OS - Main Server
//   Express.js API Server
// ═══════════════════════════════════════════════════════════════

const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDatabase } = require('./db/database');
const habitsRoutes = require('./routes/habits');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// ===== Middleware =====
app.use(cors());
app.use(express.json());

// Request logging (development)
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
});

// ===== Serve Frontend Static Files =====
app.use(express.static(path.join(__dirname, '../frontend')));

// ===== API Routes =====
app.use('/api/habits', habitsRoutes);

// ===== Health Check =====
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Discipline OS API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// ===== API Info =====
app.get('/api', (req, res) => {
  res.json({
    name: 'Discipline OS API',
    version: '1.0.0',
    endpoints: {
      habits: {
        'GET /api/habits': 'Get all habits',
        'POST /api/habits': 'Create a new habit',
        'GET /api/habits/:id': 'Get a single habit',
        'PUT /api/habits/:id': 'Update a habit',
        'DELETE /api/habits/:id': 'Delete a habit',
        'PATCH /api/habits/:id/toggle/:date': 'Toggle habit completion',
        'GET /api/habits/daily/:date': 'Get daily progress',
        'GET /api/habits/weekly/:weekStart': 'Get weekly progress',
        'GET /api/habits/stats': 'Get statistics',
        'GET /api/habits/categories': 'Get habit categories'
      },
      completions: {
        'GET /api/habits/completions': 'Get all completions',
        'GET /api/habits/completions/:date': 'Get completions for date',
        'PUT /api/habits/completions/:date': 'Bulk update completions'
      },
      notes: {
        'GET /api/habits/notes/:date': 'Get note for date',
        'PUT /api/habits/notes/:date': 'Save note for date',
        'DELETE /api/habits/notes/:date': 'Delete note for date'
      },
      settings: {
        'GET /api/habits/settings': 'Get settings',
        'PUT /api/habits/settings': 'Update settings'
      },
      data: {
        'GET /api/habits/export': 'Export all data',
        'POST /api/habits/import': 'Import data',
        'POST /api/habits/reset': 'Reset to defaults'
      }
    }
  });
});

// ===== Serve Frontend for All Other Routes =====
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ===== Error Handling Middleware =====
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ===== 404 Handler =====
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// ===== Initialize Database and Start Server =====
function startServer() {
  // Initialize database
  initDatabase();

  // Start listening
  app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║        🎯 DISCIPLINE OS - Server Running                      ║
║        ──────────────────────────────────                     ║
║                                                               ║
║        🌐 Frontend:  http://localhost:${PORT}                   ║
║        📡 API:       http://localhost:${PORT}/api               ║
║        💚 Health:    http://localhost:${PORT}/api/health        ║
║                                                               ║
║        📊 Habits:    http://localhost:${PORT}/api/habits        ║
║        📈 Stats:     http://localhost:${PORT}/api/habits/stats  ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
    `);
  });
}

// Start the server
startServer();

// ===== Graceful Shutdown =====
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down server...');
  process.exit(0);
});