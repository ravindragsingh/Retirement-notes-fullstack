const express = require('express');
const cors = require('cors');
const notesRouter = require('./routes/notes');

const app = express();
const PORT = 3001;

// ── Middleware ────────────────────────────────
app.use(cors({ origin: 'http://localhost:3001' }));
app.use(express.json());

// ── Routes ────────────────────────────────────
app.use('/api', notesRouter);

// ── Start server only when run directly ──────
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Retirement Notes API running on http://localhost:${PORT}`);
  });
}

module.exports = app;
