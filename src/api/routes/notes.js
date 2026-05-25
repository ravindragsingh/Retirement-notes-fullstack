const express = require('express');
const router = express.Router();

// In-memory store initialised from notes.json
const notes = [...require('../data/notes.json')];

// Auto-incrementing ID counter — start above the highest seeded ID
let nextId = notes.reduce((max, n) => (n.id > max ? n.id : max), 0) + 1;

// ─────────────────────────────────────────────
// GET /health
// ─────────────────────────────────────────────
router.get('/health', (req, res) => {
  res.json({ status: 'ok', count: notes.length });
});

// ─────────────────────────────────────────────
// GET /topics
// Returns sorted array of unique topic strings
// ─────────────────────────────────────────────
router.get('/topics', (req, res) => {
  const topics = [...new Set(notes.map((n) => n.topic))].sort();
  res.json(topics);
});

// ─────────────────────────────────────────────
// GET /topics/:topic
// Returns all notes for a specific topic
// ─────────────────────────────────────────────
router.get('/topics/:topic', (req, res) => {
  const decodedTopic = decodeURIComponent(req.params.topic);
  const matched = notes.filter((n) => n.topic === decodedTopic);
  if (matched.length === 0) {
    return res.status(404).json({ error: `Topic not found: ${decodedTopic}` });
  }
  res.json({ topic: decodedTopic, count: matched.length, notes: matched });
});

// ─────────────────────────────────────────────
// GET /notes
// Optional query params:
//   ?topic=  — exact match on topic
//   ?search= — case-insensitive match against title, content, or tags
// ─────────────────────────────────────────────
router.get('/notes', (req, res) => {
  const { topic, search } = req.query;
  let result = notes;

  if (topic) {
    result = result.filter((n) => n.topic === topic);
  }

  if (search) {
    const term = search.toLowerCase();
    result = result.filter((n) => {
      const inTitle   = n.title.toLowerCase().includes(term);
      const inContent = n.content.toLowerCase().includes(term);
      const inTags    = n.tags.some((t) => t.toLowerCase().includes(term));
      return inTitle || inContent || inTags;
    });
  }

  res.json(result);
});

// ─────────────────────────────────────────────
// GET /notes/:id
// ─────────────────────────────────────────────
router.get('/notes/:id', (req, res) => {
  const note = notes.find((n) => n.id === parseInt(req.params.id, 10));
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json(note);
});

// ─────────────────────────────────────────────
// POST /notes
// Required body fields: topic, title, content
// Auto-assigns: id, createdAt
// ─────────────────────────────────────────────
router.post('/notes', (req, res) => {
  const { topic, title, content, tags } = req.body;

  if (!topic || !title || !content) {
    return res.status(400).json({ error: 'topic, title, and content are required' });
  }

  const newNote = {
    id: nextId++,
    topic,
    title,
    content,
    tags: Array.isArray(tags) ? tags : [],
    createdAt: new Date().toISOString(),
  };

  notes.push(newNote);
  res.status(201).json(newNote);
});

// ─────────────────────────────────────────────
// PUT /notes/:id
// Merge-patch: only supplied fields are updated
// ─────────────────────────────────────────────
router.put('/notes/:id', (req, res) => {
  const idx = notes.findIndex((n) => n.id === parseInt(req.params.id, 10));
  if (idx === -1) return res.status(404).json({ error: 'Note not found' });

  // Merge supplied fields; id and createdAt are immutable
  const { id, createdAt, ...allowed } = req.body; // strip protected fields if sent
  notes[idx] = { ...notes[idx], ...allowed };

  res.json(notes[idx]);
});

// ─────────────────────────────────────────────
// DELETE /notes/:id
// Removes and returns the deleted note
// ─────────────────────────────────────────────
router.delete('/notes/:id', (req, res) => {
  const idx = notes.findIndex((n) => n.id === parseInt(req.params.id, 10));
  if (idx === -1) return res.status(404).json({ error: 'Note not found' });

  const [deleted] = notes.splice(idx, 1);
  res.json(deleted);
});

module.exports = router;
