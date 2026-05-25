import React from 'react';
import { Link } from 'react-router-dom';
import { NoteCard } from './NoteCard.jsx';

export function TopicGroup({ topic, notes }) {
  const sectionStyle = {
    marginBottom: '32px',
    paddingBottom: '24px',
    borderBottom: '2px solid #e5e7eb',
  };

  const headingStyle = {
    fontSize: '1.3rem',
    fontWeight: '700',
    color: '#1e3a5f',
    margin: '0 0 14px 0',
    paddingBottom: '6px',
    borderLeft: '4px solid #3b82f6',
    paddingLeft: '12px',
  };

  return (
    <section style={sectionStyle}>
      <h2 style={headingStyle}>
        <Link
          to={`/topics/${encodeURIComponent(topic)}`}
          style={{ color: 'inherit', textDecoration: 'none' }}
          onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
          onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
        >
          {topic} →
        </Link>
      </h2>
      {notes.map((note) => (
        <NoteCard key={note.id} note={note} />
      ))}
    </section>
  );
}
