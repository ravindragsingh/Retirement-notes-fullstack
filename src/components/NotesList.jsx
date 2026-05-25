import React from 'react';
import { TopicGroup } from './TopicGroup.jsx';

export function NotesList({ notes }) {
  if (!notes || notes.length === 0) {
    return (
      <p style={{ color: '#6b7280', fontSize: '1rem', textAlign: 'center', marginTop: '40px' }}>
        No notes found.
      </p>
    );
  }

  // Group notes by topic
  const grouped = notes.reduce((acc, note) => {
    const topic = note.topic || 'Uncategorized';
    if (!acc[topic]) {
      acc[topic] = [];
    }
    acc[topic].push(note);
    return acc;
  }, {});

  // Sort topics alphabetically
  const sortedTopics = Object.keys(grouped).sort((a, b) => a.localeCompare(b));

  return (
    <div>
      {sortedTopics.map((topic) => (
        <TopicGroup key={topic} topic={topic} notes={grouped[topic]} />
      ))}
    </div>
  );
}
