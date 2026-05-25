import React from 'react';

export function NoteCard({ note }) {
  const cardStyle = {
    border: '1px solid #d0d7de',
    borderRadius: '8px',
    padding: '16px 20px',
    marginBottom: '12px',
    backgroundColor: '#f9fafb',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
  };

  const titleStyle = {
    margin: '0 0 8px 0',
    fontSize: '1.1rem',
    color: '#1a1a2e',
  };

  const topicBadgeStyle = {
    display: 'inline-block',
    backgroundColor: '#dbeafe',
    color: '#1e40af',
    fontSize: '0.72rem',
    fontWeight: '600',
    padding: '2px 10px',
    borderRadius: '12px',
    marginBottom: '10px',
    letterSpacing: '0.02em',
  };

  const contentStyle = {
    margin: '8px 0 12px 0',
    fontSize: '0.95rem',
    color: '#374151',
    lineHeight: '1.6',
  };

  const tagsContainerStyle = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    marginBottom: '10px',
  };

  const tagStyle = {
    display: 'inline-block',
    backgroundColor: '#e0f2fe',
    color: '#0369a1',
    fontSize: '0.72rem',
    padding: '2px 8px',
    borderRadius: '10px',
    border: '1px solid #bae6fd',
  };

  const dateStyle = {
    fontSize: '0.75rem',
    color: '#9ca3af',
    marginTop: '4px',
  };

  const formattedDate = note.createdAt
    ? new Date(note.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  return (
    <div style={cardStyle}>
      <h3 style={titleStyle}>{note.title}</h3>
      <span style={topicBadgeStyle}>{note.topic}</span>
      <p style={contentStyle}>{note.content}</p>
      {note.tags && note.tags.length > 0 && (
        <div style={tagsContainerStyle}>
          {note.tags.map((tag, index) => (
            <span key={index} style={tagStyle}>
              {tag}
            </span>
          ))}
        </div>
      )}
      {formattedDate && <div style={dateStyle}>{formattedDate}</div>}
    </div>
  );
}
