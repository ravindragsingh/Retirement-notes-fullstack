import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { NoteCard } from '../components/NoteCard';

const styles = {
  page: {
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    maxWidth: 860,
    margin: '0 auto',
    padding: '32px 24px',
    background: '#f8fafc',
    minHeight: '100vh',
  },
  back: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    textDecoration: 'none',
    color: '#3b82f6',
    fontWeight: 600,
    fontSize: '0.9rem',
    marginBottom: 24,
  },
  header: {
    marginBottom: 28,
    paddingBottom: 16,
    borderBottom: '2px solid #e2e8f0',
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: 800,
    color: '#1e3a5f',
    margin: '0 0 6px 0',
  },
  meta: {
    color: '#64748b',
    fontSize: '0.92rem',
    margin: 0,
  },
  notesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  sectionLabel: {
    fontSize: '0.78rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    color: '#94a3b8',
    margin: '24px 0 10px 0',
  },
  loading: {
    textAlign: 'center',
    padding: 60,
    color: '#64748b',
    fontSize: '1.1rem',
  },
  error: {
    textAlign: 'center',
    padding: 60,
    color: '#dc2626',
  },
};

export default function TopicPage() {
  const { topic } = useParams();
  const decoded = decodeURIComponent(topic);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`/api/topics/${encodeURIComponent(decoded)}`)
      .then(r => { if (!r.ok) throw new Error(`Topic not found: ${decoded}`); return r.json(); })
      .then(d => { setData(d); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, [decoded]);

  if (loading) return <div style={styles.loading}>Loading notes…</div>;
  if (error)   return (
    <div style={styles.page}>
      <Link to="/" style={styles.back}>← Back to all topics</Link>
      <div style={styles.error}>Failed to load notes. Please check the API.</div>
    </div>
  );

  const examples = data.notes.filter(n => n.tags.includes('example'));
  const concepts = data.notes.filter(n => !n.tags.includes('example'));

  return (
    <div style={styles.page}>
      <Link to="/" style={styles.back}>← Back to all topics</Link>

      <div style={styles.header}>
        <h1 style={styles.title}>{data.topic}</h1>
        <p style={styles.meta}>{data.count} notes · {examples.length} examples · {concepts.length} concepts</p>
      </div>

      {concepts.length > 0 && (
        <>
          <div style={styles.sectionLabel}>Concepts</div>
          <div style={styles.notesList}>
            {concepts.map(note => <NoteCard key={note.id} note={note} />)}
          </div>
        </>
      )}

      {examples.length > 0 && (
        <>
          <div style={styles.sectionLabel}>Examples &amp; Scenarios</div>
          <div style={styles.notesList}>
            {examples.map(note => <NoteCard key={note.id} note={note} />)}
          </div>
        </>
      )}
    </div>
  );
}
